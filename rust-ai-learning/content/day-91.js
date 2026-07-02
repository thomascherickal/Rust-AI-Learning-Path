// ═══════════════════════════════════════════════════════════════
// DAY 91 — AI Agent Foundations: Architectures, ReAct & Planning Loops
// Phase 9, Week 19 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 91, phase: 9, week: 19,
  weekday: "Monday",
  type: "lesson",
  title: "Day 91: AI Agent Foundations — Architectures, ReAct & Planning Loops",
  shortTitle: "Agent Foundations",
  description: "Build a rigorous mental model of AI agents: the perceive-plan-act-reflect loop, ReAct prompting, planning strategies (linear, tree, graph), and a taxonomy of agent architectures used in production.",
  topics: ["agent-architectures", "react-pattern", "planning-loops", "perception-action-cycle", "tool-use", "agent-taxonomy"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Explain the perceive-plan-act-reflect loop and how it differs from a single-shot LLM call",
    "Implement the ReAct pattern (Reason + Act) from scratch with an LLM and a tool-calling loop",
    "Compare linear, tree-structured (Tree of Thoughts), and graph-based planning strategies",
    "Classify agent architectures: reactive, deliberative, hybrid, and BDI (belief-desire-intention)",
    "Implement a self-correcting loop using Reflexion-style verbal reinforcement",
    "Identify failure modes specific to agents: infinite loops, tool misuse, planning drift, and hallucinated tool calls"
  ],

  theory: `<h3>What Makes an "Agent" Different from a Chatbot</h3>
<p>A chatbot maps one user message to one response. An <strong>agent</strong> runs a loop: it observes the current state of the world (including results of its own previous actions), decides what to do next, executes an action (often calling a tool), and repeats until it decides the task is complete. The defining property is <strong>autonomous multi-step control flow</strong> — the LLM itself decides how many steps to take and when to stop, not a hardcoded pipeline.</p>

<pre><code class="language-text">┌─────────────────────────────────────────────┐
│                 AGENT LOOP                   │
│                                               │
│   ┌────────┐   ┌──────┐   ┌─────┐   ┌──────┐ │
│   │ PERCEIVE│──▶│ PLAN │──▶│ ACT │──▶│REFLECT│─┐
│   └────────┘   └──────┘   └─────┘   └──────┘ │ │
│        ▲                                      │ │
│        └──────────────────────────────────────┘ │
│                    (loop until done)             │
└───────────────────────────────────────────────────┘</code></pre>

<table class="comparison-table">
  <tr><th>Stage</th><th>What Happens</th><th>Failure Mode If Skipped</th></tr>
  <tr><td>Perceive</td><td>Read current context: user goal, tool outputs, memory, environment state</td><td>Agent acts on stale or hallucinated state</td></tr>
  <tr><td>Plan</td><td>Decide next action(s) — could be one step or a multi-step plan</td><td>Agent thrashes, takes redundant or contradictory actions</td></tr>
  <tr><td>Act</td><td>Execute a tool call, API request, or code execution</td><td>No grounding in reality — pure hallucinated reasoning</td></tr>
  <tr><td>Reflect</td><td>Evaluate whether the action succeeded and whether the goal is met</td><td>Agent repeats failing actions indefinitely (infinite loop)</td></tr>
</table>

<h3>The ReAct Pattern: Reason + Act</h3>
<p>ReAct (Yao et al., 2022) interleaves natural-language <strong>reasoning traces</strong> with <strong>actions</strong>, so the model explains its thinking before each tool call. This dramatically reduces hallucinated actions compared to "act-only" prompting, because the reasoning step forces the model to ground its next action in the actual observation it just received.</p>

<pre><code class="language-text">Thought: I need to find the current population of Portugal.
Action: web_search(query="Portugal population 2026")
Observation: Portugal's population is approximately 10.3 million (2026 est.)
Thought: I now have the population. The user also asked for area, so I need one more search.
Action: web_search(query="Portugal land area km2")
Observation: Portugal has a total area of 92,212 km².
Thought: I have both figures. I can compute population density and answer.
Action: finish(answer="Portugal's population density is ~112 people/km²...")</code></pre>

<h3>Implementing a Minimal ReAct Loop</h3>
<pre><code class="language-python">from anthropic import Anthropic
import json

client = Anthropic()

TOOLS = {
    "web_search": lambda query: fake_search(query),
    "calculator": lambda expr: str(eval(expr, {"__builtins__": {}})),
}

SYSTEM = """You are a ReAct agent. At each step output EXACTLY one of:
Thought: <reasoning>
Action: <tool_name>(<args as JSON>)
or, when done:
Thought: <reasoning>
Final Answer: <answer>
Never skip the Thought line. Never call a tool that isn't in the tool list."""

def run_agent(question: str, max_steps: int = 8) -> str:
    transcript = f"Question: {question}\\n"
    for step in range(max_steps):
        resp = client.messages.create(
            model="claude-sonnet-4-5",
            max_tokens=500,
            system=SYSTEM,
            messages=[{"role": "user", "content": transcript}],
        )
        text = resp.content[0].text
        transcript += text + "\\n"

        if "Final Answer:" in text:
            return text.split("Final Answer:")[-1].strip()

        if "Action:" in text:
            action_line = text.split("Action:")[-1].strip()
            tool_name = action_line.split("(")[0].strip()
            args_str = action_line[action_line.index("(")+1: action_line.rindex(")")]
            try:
                result = TOOLS[tool_name](args_str.strip('"'))
            except Exception as e:
                result = f"ERROR: {e}"
            transcript += f"Observation: {result}\\n"
        else:
            # No action and no final answer — force termination to avoid drift
            transcript += "Observation: You must either call an Action or give a Final Answer.\\n"

    return "FAILED: exceeded max_steps without reaching a final answer"</code></pre>

<div class="info-box important">⚠️ <strong>Always bound the loop.</strong> Every production agent needs a <code>max_steps</code> or <code>max_tokens_total</code> ceiling. Without one, a model stuck in a reasoning loop (re-trying the same failing tool call) will run — and bill — indefinitely.</div>

<h3>Planning Strategies: Linear, Tree, and Graph</h3>
<table class="comparison-table">
  <tr><th>Strategy</th><th>How It Works</th><th>Best For</th><th>Cost</th></tr>
  <tr><td>Linear (ReAct)</td><td>One thought → one action → one observation, sequentially</td><td>Well-defined tasks with clear next steps</td><td>Low — 1 LLM call per step</td></tr>
  <tr><td>Tree of Thoughts (ToT)</td><td>Branch into multiple candidate next-steps, score each, backtrack on dead ends</td><td>Puzzles, planning with lookahead, math proofs</td><td>High — breadth × depth LLM calls</td></tr>
  <tr><td>Plan-and-Execute</td><td>Generate a full multi-step plan upfront, then execute steps (optionally re-planning on failure)</td><td>Tasks with a known decomposition (e.g. "research then summarize then write")</td><td>Medium — 1 planning call + N execution calls</td></tr>
  <tr><td>Graph-based (e.g. LangGraph)</td><td>Explicit state machine with conditional edges between agent/tool nodes</td><td>Production systems needing determinism, retries, and human-in-the-loop</td><td>Medium — depends on graph depth</td></tr>
</table>

<h3>Tree of Thoughts in One Paragraph</h3>
<p>Tree of Thoughts (Yao et al., 2023) generalizes chain-of-thought into a search problem: at each step the model proposes several candidate "thoughts", a separate evaluator (often the same LLM, prompted differently) scores each candidate's promise, and a search algorithm (BFS or DFS) explores the most promising branches while pruning weak ones. This trades additional inference cost for solving problems that require lookahead and backtracking — like Game of 24 or complex constraint satisfaction — where naive linear generation fails.</p>

<h3>Agent Architecture Taxonomy</h3>
<table class="comparison-table">
  <tr><th>Architecture</th><th>Description</th><th>Example</th></tr>
  <tr><td>Reactive</td><td>Stimulus → response, no internal planning state, fast and cheap</td><td>Simple tool-routing chatbots</td></tr>
  <tr><td>Deliberative</td><td>Maintains explicit plan/goal state, reasons before acting</td><td>ReAct agents, plan-and-execute agents</td></tr>
  <tr><td>Hybrid</td><td>Reactive layer for fast responses + deliberative layer for complex sub-goals</td><td>Robotics control stacks, real-time trading agents</td></tr>
  <tr><td>BDI (Belief-Desire-Intention)</td><td>Explicit beliefs (world model), desires (goals), and intentions (committed plans)</td><td>Classic multi-agent simulation systems</td></tr>
</table>

<h3>Reflexion: Verbal Self-Correction</h3>
<p>Reflexion (Shinn et al., 2023) adds a lightweight reflection step: after a failed attempt (e.g. wrong final answer, failing test), the agent generates a natural-language critique of what went wrong, stores it in an episodic memory buffer, and includes that reflection as context on the next attempt. This is far cheaper than fine-tuning and often yields large accuracy gains on tasks with a clear success signal (unit tests, exact-match QA).</p>

<pre><code class="language-python">def reflexion_loop(task, max_attempts=3):
    reflections = []
    for attempt in range(max_attempts):
        context = "\\n".join(f"Previous reflection: {r}" for r in reflections)
        result = run_agent(f"{context}\\n\\nTask: {task}")
        success, feedback = evaluate(result, task)
        if success:
            return result
        reflection = generate_reflection(task, result, feedback)
        reflections.append(reflection)
    return result  # best-effort after max_attempts</code></pre>

<h3>Common Agent Failure Modes</h3>
<ul>
  <li><strong>Infinite loops</strong> — the agent repeats a failing tool call without varying its approach. Fix: cap steps, detect repeated (action, observation) pairs, force a strategy change.</li>
  <li><strong>Tool misuse</strong> — calling a tool with malformed or hallucinated arguments. Fix: strict JSON schema validation on tool calls, reject and re-prompt on schema failure.</li>
  <li><strong>Planning drift</strong> — the agent's plan diverges from the original goal over many steps. Fix: re-inject the original goal into context periodically; use a supervisor to check plan-goal alignment.</li>
  <li><strong>Context window exhaustion</strong> — long transcripts eventually exceed the context limit. Fix: summarize/compress older steps (see Day 92 on agent memory).</li>
  <li><strong>Hallucinated tool calls</strong> — the agent "invents" a tool that doesn't exist. Fix: constrain output format (function-calling APIs), validate tool name against the registered tool list before execution.</li>
</ul>`,

  exercises: [
    {
      title: "Implement ReAct from Scratch",
      description: "Using the minimal ReAct loop above as a starting point, extend it with a second real tool (e.g. a Wikipedia summary fetch or a weather API) and run it on 5 multi-hop questions that require chaining both tools (e.g. 'What is the population density of the country whose capital is Lisbon?'). Log the full transcript for each question and manually verify the reasoning trace is coherent — not just the final answer.",
      hint: "Multi-hop questions force the agent to plan a sequence: look up the country from the capital, then look up population and area. Watch for cases where the model skips a step and hallucinates an intermediate fact instead of calling the tool."
    },
    {
      title: "Compare Linear vs Tree-of-Thoughts on a Constraint Puzzle",
      description: "Pick a small constraint-satisfaction puzzle (e.g. the Game of 24, or a 4x4 Sudoku). Solve it with a linear chain-of-thought prompt, then implement a simplified Tree-of-Thoughts solver that generates 3 candidate next-moves per step, scores them with a second LLM call, and explores the best-scoring branch with backtracking on dead ends. Compare success rate over 10 puzzle instances.",
      hint: "Keep the tree shallow (depth 3-4, breadth 3) to control cost. Track total LLM calls per puzzle for both approaches so you can report the accuracy/cost tradeoff, not just accuracy."
    },
    {
      title: "Build a Loop-Detection Guardrail",
      description: "Add a guardrail to your ReAct loop that detects when the same (tool_name, arguments) pair has been called 2+ times with no change in outcome, and forces the agent to either try a different tool or give its best-effort final answer instead of continuing.",
      hint: "Maintain a set of (tool_name, normalized_args) tuples seen so far. On a repeat, inject an Observation like 'You already tried this exact action and it did not work — try a different approach or give your best-effort final answer now.'"
    }
  ],

  resources: [
    { title: "ReAct: Synergizing Reasoning and Acting in Language Models (Yao et al., 2022)", url: "https://arxiv.org/abs/2210.03629", type: "article" },
    { title: "Tree of Thoughts: Deliberate Problem Solving with Large Language Models (Yao et al., 2023)", url: "https://arxiv.org/abs/2305.10601", type: "article" },
    { title: "Reflexion: Language Agents with Verbal Reinforcement Learning (Shinn et al., 2023)", url: "https://arxiv.org/abs/2303.11366", type: "article" },
    { title: "Anthropic — Building Effective Agents", url: "https://www.anthropic.com/research/building-effective-agents", type: "official" },
    { title: "LangGraph Documentation — Agent Architectures", url: "https://langchain-ai.github.io/langgraph/concepts/agentic_concepts/", type: "official" },
    { title: "Anthropic Tool Use / Function Calling Documentation", url: "https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview", type: "official" },
    { title: "Tree of Thoughts — Official GitHub Repository", url: "https://github.com/princeton-nlp/tree-of-thought-llm", type: "docs" },
    { title: "ReAct — Official GitHub Repository", url: "https://github.com/ysymyth/ReAct", type: "docs" },
    { title: "Lilian Weng — LLM Powered Autonomous Agents", url: "https://lilianweng.github.io/posts/2023-06-23-agent/", type: "article" },
    { title: "Chip Huyen — Agents (from AI Engineering)", url: "https://huyenchip.com/2025/01/07/agents.html", type: "article" }
  ],

  quiz: [
    {
      question: "Why does the ReAct pattern interleave 'Thought' reasoning steps between each tool call, instead of just having the model output actions directly?",
      options: [
        "It makes the output longer, which improves benchmark scores",
        "The reasoning step forces the model to explicitly ground its next action in the most recent observation, which reduces hallucinated or contradictory tool calls",
        "It is required by the OpenAI and Anthropic function-calling APIs",
        "It has no measurable effect — it is purely stylistic"
      ],
      answer: 1,
      explanation: "The original ReAct paper showed that interleaving reasoning traces with actions significantly reduces hallucination and error propagation compared to 'act-only' prompting, because the explicit reasoning step forces the model to process the most recent observation before deciding on the next action, rather than acting from a stale or ungrounded plan."
    },
    {
      question: "An agent keeps calling the same search tool with the same query 6 times in a row because the results aren't what it expected. What is the correct production fix?",
      options: [
        "Increase max_tokens so the model has more room to think",
        "Do nothing — the model will eventually stop on its own",
        "Add a loop-detection guardrail that tracks repeated (tool, args) pairs and forces the agent to change strategy or return a best-effort answer after a threshold is hit",
        "Switch to a larger, more expensive model"
      ],
      answer: 2,
      explanation: "This is the classic 'infinite loop' failure mode described in agent architecture literature. The robust fix is a structural guardrail — tracking repeated actions and forcing termination or a strategy change — not hoping a bigger model avoids the behavior, since even very capable models can get stuck when a tool returns unhelpful results."
    }
  ]
};
