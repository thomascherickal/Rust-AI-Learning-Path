// ═══════════════════════════════════════════════════════════════
// DAY 93 — PROJECT 35: Multi-Tool Autonomous Research Agent
// Phase 9, Week 19 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 93, phase: 9, week: 19,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 35: Multi-Tool Autonomous Research Agent",
  shortTitle: "Research Agent",
  description: "Build an autonomous research agent from scratch: web search, code execution, and document retrieval tools, a planning loop with self-correction, and a structured, cited final report.",
  topics: ["web-search-tool", "code-execution-tool", "citation-tracking", "structured-reporting", "tool-routing"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Design a multi-tool agent with web search, code execution (sandboxed), and local document retrieval tools",
    "Implement a tool router that lets the LLM select the correct tool based on the sub-task at hand",
    "Track citations end-to-end so every claim in the final report links back to a source",
    "Add a self-correction step that re-checks the report against the collected evidence before finalizing",
    "Produce a structured markdown report (executive summary, findings, sources) from an unstructured research loop",
    "Evaluate the agent on 5 real research questions and measure citation accuracy"
  ],

  theory: `<h3>Project Guide: From ReAct Loop to Research Agent</h3>
<p>This project combines Day 91's ReAct planning loop and Day 92's memory concepts into a complete autonomous research agent. The agent must plan a multi-step research strategy, choose between multiple tools with different capabilities, track provenance for every fact it collects, and self-correct before producing a final answer — the same architecture underlying production "deep research" agents.</p>

<pre><code class="language-text">                    ┌───────────────────────────┐
     User Question ─▶│   Planner (decompose into  │
                     │   sub-questions)           │
                     └─────────────┬───────────────┘
                                   │
                     ┌─────────────▼───────────────┐
                     │        ReAct Loop            │
                     │  ┌─────────┐ ┌────────────┐  │
                     │  │web_search│ │code_execute│  │
                     │  └─────────┘ └────────────┘  │
                     │       ┌──────────────┐        │
                     │       │doc_retrieval │        │
                     │       └──────────────┘        │
                     └─────────────┬───────────────┘
                                   │  (evidence + citations)
                     ┌─────────────▼───────────────┐
                     │   Self-Check / Verifier      │
                     │   (does report match evidence?)│
                     └─────────────┬───────────────┘
                                   │
                     ┌─────────────▼───────────────┐
                     │  Structured Report (Markdown) │
                     └───────────────────────────────┘</code></pre>

<h3>1. Defining the Tool Set</h3>
<pre><code class="language-python">import subprocess, json
from duckduckgo_search import DDGS

def web_search(query: str, max_results: int = 5) -> list[dict]:
    with DDGS() as ddgs:
        results = list(ddgs.text(query, max_results=max_results))
    return [{"title": r["title"], "url": r["href"], "snippet": r["body"]} for r in results]

def code_execute(code: str, timeout: int = 5) -> str:
    """Runs Python in a restricted subprocess sandbox. NEVER eval() untrusted code in-process."""
    try:
        result = subprocess.run(
            ["python3", "-I", "-c", code],   # -I: isolated mode, no site packages/env leakage
            capture_output=True, text=True, timeout=timeout,
        )
        return result.stdout[-2000:] if result.returncode == 0 else f"ERROR: {result.stderr[-500:]}"
    except subprocess.TimeoutExpired:
        return "ERROR: execution timed out"

def doc_retrieval(query: str, vectorstore, k: int = 4) -> list[dict]:
    docs = vectorstore.similarity_search(query, k=k)
    return [{"source": d.metadata.get("source", "local_doc"), "content": d.page_content} for d in docs]

TOOL_REGISTRY = {
    "web_search": web_search,
    "code_execute": code_execute,
    "doc_retrieval": doc_retrieval,
}</code></pre>

<div class="info-box important">⚠️ <strong>Sandboxing is not optional.</strong> Code execution tools must run in an isolated subprocess or container (Docker, gVisor, or Anthropic's/OpenAI's hosted code interpreter), never via in-process <code>eval()</code>/<code>exec()</code>. Always set a timeout, cap output size, and disable filesystem/network access unless explicitly required for the task.</div>

<h3>2. Citation Tracking</h3>
<p>Every piece of evidence collected must carry a citation ID that survives all the way to the final report. This is the single most commonly-skipped part of research agent implementations, and the reason most "research agent" demos produce unverifiable reports.</p>

<pre><code class="language-python">class EvidenceStore:
    def __init__(self):
        self.evidence: list[dict] = []

    def add(self, content: str, source: str, tool: str) -> int:
        citation_id = len(self.evidence) + 1
        self.evidence.append({"id": citation_id, "content": content, "source": source, "tool": tool})
        return citation_id

    def as_context(self) -> str:
        return "\\n".join(f"[{e['id']}] ({e['source']}): {e['content'][:300]}" for e in self.evidence)

    def bibliography(self) -> str:
        return "\\n".join(f"[{e['id']}] {e['source']}" for e in self.evidence)</code></pre>

<h3>3. Tool-Routing Prompt</h3>
<pre><code class="language-text">You are a research agent with access to these tools:
- web_search(query): search the web for current information
- code_execute(code): run Python for calculations, data processing, or verification
- doc_retrieval(query): search the user's local document collection

At each step, output:
Thought: <what you need to find out next and why>
Action: <tool_name>(<args>)

When you have gathered enough evidence to fully answer the question, output:
Thought: <final reasoning>
Final Answer: <complete answer>

RULES:
- Every factual claim MUST be traceable to a specific Observation you received.
- Prefer doc_retrieval for anything that might be in the local knowledge base before web_search.
- Use code_execute for any arithmetic, unit conversion, or data aggregation — do not compute by hand.
- If two sources disagree, note the disagreement rather than picking one arbitrarily.</code></pre>

<h3>4. Self-Correction Before Finalizing</h3>
<p>Before returning the final report, run a separate verification pass: feed the draft report and the full evidence store back to the LLM and ask it to flag any claim that is not supported by a citation, or any citation number that doesn't match its claimed content.</p>

<pre><code class="language-python">VERIFY_PROMPT = """You are a fact-checker. Given a DRAFT REPORT and the EVIDENCE it
was based on, list any sentence in the report that:
1. Makes a claim not supported by any evidence entry, OR
2. Cites an evidence ID whose content does not actually support the claim.
If everything checks out, respond with exactly: VERIFIED
Otherwise, list each problem as: ISSUE: <sentence> -- <what's wrong>

EVIDENCE:
{evidence}

DRAFT REPORT:
{report}"""

def verify_report(report: str, evidence_store: EvidenceStore, llm_call) -> str:
    result = llm_call(VERIFY_PROMPT.format(evidence=evidence_store.as_context(), report=report))
    return result</code></pre>

<h3>5. Structured Report Output</h3>
<pre><code class="language-markdown"># Research Report: {topic}

## Executive Summary
2-4 sentence high-level answer.

## Findings
1. Finding one, with citation [1][3].
2. Finding two, with citation [2].
...

## Caveats & Disagreements
Any conflicting sources or low-confidence claims.

## Sources
[1] https://example.com/...
[2] https://example.com/...</code></pre>`,

  project: {
    icon: "🔎",
    num: 35,
    title: "Multi-Tool Autonomous Research Agent",
    requirements: [
      "At least 3 distinct tools: web_search, code_execute (sandboxed), and doc_retrieval",
      "ReAct-style planning loop with bounded max_steps and loop-detection guardrail",
      "EvidenceStore that assigns a citation ID to every fact collected from any tool",
      "Self-correction pass that verifies every claim in the draft report against the evidence store",
      "Structured markdown report output with Executive Summary, Findings, Caveats, and Sources sections"
    ],
    deliverables: [
      "Working CLI: python research_agent.py \"<research question>\"",
      "5 completed research reports on different real-world questions, each in reports/",
      "Citation accuracy evaluation: manually check what % of citations in each report actually support their claim",
      "Log of full agent transcripts (Thought/Action/Observation) for at least 2 reports, for debugging/review"
    ],
    steps: [
      "pip install anthropic duckduckgo-search chromadb",
      "Implement the three tools: web_search, code_execute (subprocess-sandboxed), doc_retrieval",
      "Implement EvidenceStore with add() and as_context()/bibliography()",
      "Build the ReAct planning loop with the tool-routing system prompt above",
      "Wire tool calls to automatically log results into EvidenceStore with citation IDs",
      "Implement the self-correction verify_report() pass and re-loop if issues are found (max 2 correction attempts)",
      "Generate the final structured markdown report with numbered citations and bibliography",
      "Run on 5 research questions spanning current events, technical topics, and something requiring your local doc_retrieval corpus",
      "For each report, manually audit 5 random citations: does the cited source actually support the claim?"
    ]
  },

  exercises: [
    {
      title: "Measure Citation Accuracy Across 5 Reports",
      description: "For each of your 5 research reports, randomly sample 5 citations and manually verify: does the source actually contain the claimed information? Compute an overall citation accuracy percentage. Investigate any failures — was it a web_search snippet being too short, the LLM misreading a search result, or the self-correction pass missing the error?",
      hint: "A common failure: the model cites a source for a claim that source only partially supports (e.g. source mentions the topic but not the specific number claimed). Tighten your verify_report prompt to flag partial support, not just complete absence of support."
    },
    {
      title: "Add a Disagreement-Detection Test Case",
      description: "Construct or find a research question where two of your web_search results genuinely disagree (e.g. two sources giving different statistics for the same metric). Verify your agent's Caveats & Disagreements section actually surfaces the conflict instead of silently picking one number.",
      hint: "You may need to explicitly instruct the model in the system prompt to actively look for disagreement, since by default LLMs tend to synthesize a single confident answer rather than flag ambiguity."
    }
  ],

  resources: [
    { title: "ReAct: Synergizing Reasoning and Acting in Language Models", url: "https://arxiv.org/abs/2210.03629", type: "article" },
    { title: "Anthropic — Building Effective Agents", url: "https://www.anthropic.com/research/building-effective-agents", type: "official" },
    { title: "Anthropic Tool Use Documentation", url: "https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview", type: "official" },
    { title: "Anthropic Code Execution Tool Documentation", url: "https://docs.claude.com/en/docs/agents-and-tools/tool-use/code-execution-tool", type: "official" },
    { title: "duckduckgo-search — Python Package (free web search, no API key)", url: "https://github.com/deedy5/duckduckgo_search", type: "docs" },
    { title: "LangGraph — Building a Research Agent Tutorial", url: "https://langchain-ai.github.io/langgraph/tutorials/", type: "official" },
    { title: "ChromaDB Documentation", url: "https://docs.trychroma.com/", type: "official" },
    { title: "OpenAI Cookbook — Web Search and Retrieval-Augmented Agents", url: "https://cookbook.openai.com/", type: "official" },
    { title: "Google Gemini Deep Research — Technical Overview Blog Post", url: "https://blog.google/products/gemini/google-gemini-deep-research/", type: "article" },
    { title: "Sandboxing Untrusted Code — Docker Documentation on Container Isolation", url: "https://docs.docker.com/engine/security/", type: "docs" }
  ],

  quiz: [
    {
      question: "Why must a research agent's code_execute tool run in a subprocess sandbox rather than calling Python's eval() directly in the agent's own process?",
      options: [
        "Subprocess calls are always faster than in-process eval()",
        "In-process eval() gives arbitrary LLM-generated code full access to the host process's memory, environment variables, and filesystem, creating a severe security risk; a sandboxed subprocess with a timeout and restricted permissions limits the blast radius",
        "eval() cannot execute multi-line Python code",
        "Subprocess execution is required by the OpenAI/Anthropic API terms of service"
      ],
      answer: 1,
      explanation: "LLM-generated code should always be treated as untrusted input. Running it via eval() in-process would let it read secrets from the environment, access the filesystem, or crash the parent agent process. A restricted subprocess (or full container) with a timeout, isolated mode, and no unnecessary filesystem/network access is the standard mitigation."
    },
    {
      question: "In the EvidenceStore + citation tracking design, why does every fact need a citation ID assigned at the moment it's collected from a tool, rather than the LLM adding citation numbers freely when writing the final report?",
      options: [
        "It reduces the number of tokens used in the final report",
        "If the LLM assigns citation numbers itself when writing the report, it can hallucinate a plausible-looking citation number that doesn't actually correspond to real evidence; assigning IDs at collection time guarantees every citation maps to a real, retrievable source",
        "Citation IDs are only needed for legal compliance, not technical accuracy",
        "It makes the report easier to read but has no effect on accuracy"
      ],
      answer: 1,
      explanation: "If citation numbering is left to the LLM's free generation at report-writing time, it can produce numbers that look legitimate but don't correspond to any actual evidence entry — the same hallucination risk as any unconstrained LLM output. Assigning IDs deterministically in code at the moment evidence is collected, then having the LLM reference only IDs that already exist in the EvidenceStore, closes that gap and makes the self-correction verification pass meaningful."
    }
  ]
};
