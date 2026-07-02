// ═══════════════════════════════════════════════════════════════
// DAY 99 — Agentic RAG & Computer-Use Agents: Browsing, GUI Automation & Tool Synthesis
// Phase 9, Week 20 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 99, phase: 9, week: 20,
  weekday: "Thursday",
  type: "lesson",
  title: "Day 99: Agentic RAG & Computer-Use Agents: Browsing, GUI Automation & Tool Synthesis",
  shortTitle: "Agentic RAG & Computer-Use",
  description: "Extend agents beyond text: agentic RAG that plans its own retrieval steps, computer-use agents that browse and operate GUIs with Playwright, and agents that synthesise new tools on the fly.",
  topics: ["agentic-rag", "computer-use", "browser-automation", "playwright-agents", "dynamic-tool-synthesis", "gui-grounding"],
  estimatedTime: "4 hours",
  difficulty: "expert",
  techPills: ["python", "ai"],

  objectives: [
    "Distinguish agentic RAG (agent plans its own multi-step retrieval) from standard single-shot RAG retrieval",
    "Implement an agentic RAG loop that can decide to re-query, decompose a question, or route to different retrievers",
    "Build a Playwright-driven browser agent that can navigate, click, fill forms, and extract information from live web pages",
    "Understand GUI grounding: how vision-language models map a screenshot + instruction to specific pixel coordinates for an action",
    "Implement dynamic tool synthesis: an agent that writes and registers a new callable tool at runtime to solve a novel sub-task",
    "Evaluate the safety and sandboxing requirements specific to computer-use and code-synthesizing agents"
  ],

  theory: `<h3>From Static RAG to Agentic RAG</h3>
<p>The RAG system you built on Day 31 followed a fixed pipeline: embed the query once, retrieve top-k chunks once, generate an answer once. This works well when a single retrieval pass covers the information need. <strong>Agentic RAG</strong> treats retrieval itself as an action the agent can plan, repeat, and adapt — the agent decides <em>whether</em> to retrieve, <em>what</em> to retrieve, and <em>whether the retrieved context is sufficient</em> before generating a final answer.</p>

<pre><code class="language-python">from enum import Enum

class RetrievalDecision(str, Enum):
    RETRIEVE_MORE = "retrieve_more"
    DECOMPOSE = "decompose"
    ANSWER = "answer"

def agentic_rag_loop(llm, retriever, question: str, max_iterations=4):
    context_chunks = []
    sub_questions = [question]

    for _ in range(max_iterations):
        current_q = sub_questions.pop(0) if sub_questions else question
        results = retriever.search(current_q, k=5)
        context_chunks.extend(results)

        decision_prompt = f"""Original question: {question}
Sub-question just retrieved for: {current_q}
Context gathered so far ({len(context_chunks)} chunks): {summarize(context_chunks)}

Decide one of:
- RETRIEVE_MORE: the context is related but incomplete, retrieve again with a refined query (state the query)
- DECOMPOSE: the question has multiple parts not yet covered, split into sub-questions (list them)
- ANSWER: sufficient context exists to answer confidently

Respond as JSON: {{"decision": "...", "queries": [...]}}"""
        decision = json.loads(llm.run(decision_prompt))

        if decision["decision"] == "ANSWER":
            break
        elif decision["decision"] == "DECOMPOSE":
            sub_questions.extend(decision["queries"])
        else:
            sub_questions.insert(0, decision["queries"][0])

    return generate_answer(llm, question, context_chunks)</code></pre>

<p>This pattern — sometimes called <strong>self-RAG</strong> or <strong>corrective RAG</strong> in the literature — also typically adds a relevance-grading step (does each retrieved chunk actually address the query?) and a fallback to web search when the local knowledge base is judged insufficient.</p>

<h3>Computer-Use Agents: Operating Real GUIs</h3>
<p>Computer-use agents extend the tool-calling paradigm from structured APIs to unstructured, visual interfaces — the same interfaces humans use. Anthropic's <strong>computer use</strong> capability and OpenAI's <strong>Operator/CUA</strong> both work by giving the model a screenshot, having it reason about what it sees, and having it emit an action (click at coordinates, type text, scroll, press a key) which is then executed and re-screenshotted in a loop.</p>

<pre><code class="language-python">from playwright.sync_api import sync_playwright

class BrowserAgent:
    def __init__(self, llm):
        self.llm = llm
        self.playwright = sync_playwright().start()
        self.browser = self.playwright.chromium.launch(headless=False)
        self.page = self.browser.new_page()

    def run(self, task: str, max_steps=15):
        self.page.goto("about:blank")
        for step in range(max_steps):
            screenshot = self.page.screenshot()
            action = self.decide_action(task, screenshot)
            if action["type"] == "done":
                return action["answer"]
            self.execute_action(action)
        return "Max steps reached without completion."

    def decide_action(self, task, screenshot_bytes):
        # Vision-language model call: screenshot + task -> structured action
        response = self.llm.run_with_image(
            image=screenshot_bytes,
            prompt=f"""Task: {task}
Current page: {self.page.url}
Decide the next action. Return JSON:
{{"type": "click"|"type"|"navigate"|"scroll"|"done",
  "selector": "css selector or approximate element description",
  "text": "text to type, if applicable",
  "url": "url, if navigate",
  "answer": "final answer, if done"}}"""
        )
        return json.loads(response)

    def execute_action(self, action):
        if action["type"] == "navigate":
            self.page.goto(action["url"])
        elif action["type"] == "click":
            self.page.click(action["selector"], timeout=5000)
        elif action["type"] == "type":
            self.page.fill(action["selector"], action["text"])
        elif action["type"] == "scroll":
            self.page.mouse.wheel(0, 600)
        self.page.wait_for_load_state("networkidle", timeout=5000)</code></pre>

<h3>GUI Grounding: From Pixels to Coordinates</h3>
<p>The hardest sub-problem in computer-use agents is <strong>grounding</strong>: reliably mapping a natural-language target ("the Submit button") to a specific clickable location, without relying on a DOM/accessibility tree that may not exist (e.g. a native desktop app, or a canvas-rendered web page). Two dominant approaches:</p>
<table class="comparison-table">
  <tr><th>Approach</th><th>How It Works</th><th>Tradeoff</th></tr>
  <tr><td>DOM/Accessibility-tree grounding</td><td>Use Playwright/Selenium to enumerate real DOM elements and match by text/role/CSS selector</td><td>Precise and robust on standard web pages; fails on canvas/Flash/native apps</td></tr>
  <tr><td>Vision-based grounding</td><td>A vision-language model directly predicts pixel (x, y) coordinates from the screenshot</td><td>Works on any visual interface (native apps, games); grounding accuracy depends heavily on model and resolution</td></tr>
</table>
<p>In practice, hybrid systems prefer DOM-based grounding when a DOM is available (faster, more reliable, cheaper) and fall back to vision-based grounding only for elements that cannot be resolved via the accessibility tree.</p>

<h3>Dynamic Tool Synthesis</h3>
<p>Rather than restricting an agent to a fixed, pre-registered tool set, some agent architectures let the agent write and immediately execute new code as a one-off "synthesized tool" when no existing tool fits the sub-task — e.g., writing a small Python function to parse an unusual data format it just encountered.</p>

<pre><code class="language-python">import subprocess, tempfile, textwrap

def synthesize_and_run_tool(llm, task_description: str, input_data: str) -> str:
    prompt = f"""Write a self-contained Python function \`solve(input_data: str) -> str\`
that accomplishes: {task_description}
Only use the standard library. Return ONLY the code, no explanation."""
    code = llm.run(prompt)
    code += f"\\n\\nif __name__ == '__main__':\\n    print(solve({input_data!r}))"

    with tempfile.NamedTemporaryFile(mode="w", suffix=".py", delete=False) as f:
        f.write(code)
        script_path = f.name

    # CRITICAL: run in a sandboxed subprocess with resource/time limits, never inline exec()
    result = subprocess.run(
        ["python3", script_path],
        capture_output=True, text=True, timeout=5,
        # In production: run inside a locked-down container/gVisor sandbox, not the host process
    )
    return result.stdout.strip() if result.returncode == 0 else f"Error: {result.stderr}"</code></pre>

<p>Dynamic tool synthesis is powerful but is the highest-risk pattern in this lesson: it means the agent writes and executes arbitrary code based on its own (fallible) reasoning about what's needed.</p>

<h3>Safety and Sandboxing</h3>
<div class="info-box important">⚠️ <strong>Computer-use and code-synthesis agents require sandboxing as a hard requirement, not an optimization.</strong> Concretely: (1) run browser agents against disposable, isolated browser profiles/VMs — never an authenticated personal session; (2) run any synthesized code in a container with no network access, a CPU/memory/time limit, and no filesystem access beyond a scratch directory; (3) maintain an allowlist of domains a browsing agent may navigate to, and a denylist of destructive actions (form submissions on financial/account-deletion pages) requiring human confirmation; (4) log every action taken for audit, since these agents can take real-world effects (submitting forms, sending emails) that are not reversible the way a pure text generation is.</div>

<h3>Putting It Together: Agentic RAG + Browsing as Fallback</h3>
<p>A common production pattern combines everything above: an agentic RAG loop first tries the local knowledge base; if the relevance grader judges local retrieval insufficient, the agent falls back to a sandboxed browser-search tool to find current information, then folds the browsed content back into the same context-assembly and answer-generation pipeline used for local RAG. This gives you the low latency/cost of local retrieval for the common case, with a resilient fallback for genuinely novel or time-sensitive questions.</p>`,

  exercises: [
    {
      title: "Build an Agentic RAG Loop with a Relevance Grader",
      description: "Extend your Day 31 RAG system with a relevance-grading step: after retrieval, an LLM call scores whether each retrieved chunk actually addresses the query (relevant/irrelevant). If fewer than 2 chunks are graded relevant, have the agent reformulate the query and retrieve again (up to 2 retries) before falling back to answering with a caveat that the knowledge base may not cover the question. Test on 10 questions, 3 of which are deliberately outside your document collection's coverage.",
      hint: "Keep the relevance grader binary and cheap (a small/fast model call per chunk) rather than a single expensive call scoring everything at once — this keeps the added latency proportional to actual need."
    },
    {
      title: "Build a Sandboxed Browser Agent for a Simple Task",
      description: "Using Playwright, build a browser agent that can complete a simple, safe task end-to-end: e.g., search Wikipedia for a topic, navigate to the article, and extract the first paragraph as a summary. Screenshot each step and log the action taken. Run it on 5 different topics and report success rate and average number of steps.",
      hint: "Start with DOM-based grounding (Playwright's get_by_role/get_by_text locators) rather than jumping straight to vision-based pixel grounding — it's far more reliable for standard web pages like Wikipedia and lets you isolate whether failures come from planning or from grounding."
    },
    {
      title: "Implement Dynamic Tool Synthesis with a Sandbox",
      description: "Build the synthesize_and_run_tool() pattern from the theory section, but harden it: run the generated code inside a Docker container with --network none, a memory limit, and a hard timeout, rather than a bare subprocess. Test it on 5 small on-the-fly parsing tasks (e.g., 'extract all email addresses from this text', 'convert this CSV snippet to JSON'). Deliberately test what happens when the synthesized code has an infinite loop or tries to access the filesystem, and confirm your sandbox correctly contains it.",
      hint: "Use `docker run --rm --network none --memory 128m --cpus 0.5 --read-only -v /tmp/scratch:/scratch python:3.11-slim timeout 5 python /scratch/script.py` as your execution primitive rather than a raw subprocess.run — this is the difference between a demo and something safe to run on untrusted agent-generated code."
    }
  ],

  resources: [
    { title: "Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection", url: "https://arxiv.org/abs/2310.11511", type: "article" },
    { title: "Corrective Retrieval Augmented Generation (CRAG)", url: "https://arxiv.org/abs/2401.15884", type: "article" },
    { title: "Anthropic — Introducing Computer Use", url: "https://www.anthropic.com/news/3-5-models-and-computer-use", type: "official" },
    { title: "Anthropic Docs — Computer Use Tool Reference", url: "https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/computer-use-tool", type: "official" },
    { title: "OpenAI — Computer-Using Agent (CUA) / Operator", url: "https://openai.com/index/computer-using-agent/", type: "official" },
    { title: "Playwright for Python — Official Documentation", url: "https://playwright.dev/python/docs/intro", type: "official" },
    { title: "GAIA Benchmark Paper (multi-tool, browsing-heavy tasks)", url: "https://arxiv.org/abs/2311.12983", type: "article" },
    { title: "WebArena: A Realistic Web Environment for Building Autonomous Agents", url: "https://arxiv.org/abs/2307.13854", type: "article" },
    { title: "Gorilla: Large Language Model Connected with Massive APIs (tool synthesis/selection)", url: "https://arxiv.org/abs/2305.15334", type: "article" },
    { title: "Docker Docs — Resource Constraints for Containers", url: "https://docs.docker.com/config/containers/resource_constraints/", type: "official" }
  ],

  quiz: [
    {
      question: "In an agentic RAG system with a relevance grader, why is it important to cap the number of re-retrieval iterations (e.g., max 2 retries) rather than letting the agent retry indefinitely until it finds 'relevant enough' context?",
      options: [
        "Retrieval systems can only be called a fixed number of times per session",
        "Without a cap, a genuinely out-of-scope question (not covered by the knowledge base at all) causes the agent to loop indefinitely searching for context that doesn't exist, wasting cost and latency without ever converging — a cap forces a graceful fallback instead",
        "Vector databases become corrupted after too many queries",
        "There is no real reason, it's an arbitrary convention"
      ],
      answer: 1,
      explanation: "The relevance grader can only tell the agent 'this isn't good enough' — it cannot tell the agent the question is fundamentally unanswerable from this corpus. Without an iteration cap, that case leads to an infinite retrieval loop. Capping retries and falling back to an honest 'insufficient coverage' answer (or an external search) is what makes the system robust to unanswerable questions."
    },
    {
      question: "Why is DOM/accessibility-tree-based grounding generally preferred over pure vision-based pixel grounding for a browser agent operating on standard web pages, when both are available?",
      options: [
        "Vision-based grounding is always technically infeasible for browsers",
        "DOM-based grounding is typically faster, cheaper, and more reliable since it queries structured element data directly rather than requiring a vision-language model to infer precise pixel coordinates from a screenshot, which is a harder and noisier prediction problem",
        "DOM-based grounding works on native desktop apps and games while vision-based does not",
        "There is no meaningful difference between the two approaches"
      ],
      answer: 1,
      explanation: "When a DOM is available (as on virtually all standard web pages), directly querying element roles/text/selectors is more precise and much cheaper than asking a vision model to predict exact pixel coordinates from a screenshot. Vision-based grounding remains necessary for interfaces without a DOM (native apps, canvas-rendered content, games), which is why hybrid systems use DOM-first with vision fallback."
    }
  ]
};
