// ═══════════════════════════════════════════════════════════════
// DAY 96 — Agent Evaluation & Observability: Tracing, Benchmarks & Failure Analysis
// Phase 9, Week 20 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 96, phase: 9, week: 20,
  weekday: "Monday",
  type: "lesson",
  title: "Day 96: Agent Evaluation & Observability: Tracing, Benchmarks & Failure Analysis",
  shortTitle: "Agent Evaluation",
  description: "Evaluate agents rigorously: instrument full trajectories with tracing, benchmark against AgentBench/GAIA-style tasks, and build a failure taxonomy to diagnose planning vs. tool-use vs. reasoning errors.",
  topics: ["agent-tracing", "trajectory-evaluation", "agentbench", "gaia-benchmark", "failure-taxonomy", "langfuse-agents"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Explain why single-turn LLM eval metrics (BLEU, exact-match) fail to capture agent quality across multi-step trajectories",
    "Instrument an agent with full trajectory tracing: spans for planning, tool calls, and observations",
    "Design a trajectory scoring rubric covering task success, efficiency (steps/tokens), and tool-use correctness",
    "Run an agent through AgentBench- and GAIA-style benchmark tasks and interpret the results",
    "Build a failure taxonomy that classifies errors into planning, tool-use, reasoning, and grounding categories",
    "Set up Langfuse (or equivalent) observability to track agent success rate and regression over time"
  ],

  theory: `<h3>Why Agents Need a Different Evaluation Paradigm</h3>
<p>Evaluating a single LLM completion is comparatively simple: you have one input, one output, and a small set of well-understood metrics (BLEU, ROUGE, exact-match, or an LLM-as-judge score). An <strong>agent</strong> is fundamentally different — it is a multi-step process that plans, calls tools, observes results, and revises its plan, sometimes across dozens of turns. A single scalar "quality" score cannot capture where in that trajectory things went right or wrong.</p>

<p>Three properties make agent evaluation hard:</p>
<ul>
  <li><strong>Non-determinism compounds.</strong> Small variations early in a trajectory (a slightly different tool call) cascade into completely different downstream states.</li>
  <li><strong>Success is often binary but effort is continuous.</strong> Two agents that both "succeed" at a task may have used 3 steps or 30 steps, $0.02 or $2.00 of tokens.</li>
  <li><strong>Failures are heterogeneous.</strong> An agent can fail because it planned badly, called the wrong tool, misread a tool's output, or hallucinated a fact — each requires a different fix.</li>
</ul>

<h3>Trajectory Tracing: Capturing the Full Run</h3>
<p>The foundation of agent evaluation is capturing a complete, structured trace of every step the agent takes. A trace is a tree of <strong>spans</strong>: the top-level span is the task, with child spans for each planning step, tool call, and observation.</p>

<pre><code class="language-python">from langfuse import Langfuse
from langfuse.decorators import observe, langfuse_context

langfuse = Langfuse()

@observe(as_type="span", name="agent_run")
def run_agent(task: str):
    langfuse_context.update_current_observation(input={"task": task})
    plan = plan_step(task)
    for step in plan.steps:
        result = execute_tool_step(step)
        if result.needs_replan:
            plan = replan(task, result)
    langfuse_context.update_current_observation(
        output={"final_answer": plan.final_answer, "n_steps": plan.step_count}
    )
    return plan.final_answer

@observe(name="plan_step")
def plan_step(task: str):
    ...

@observe(name="tool_call")
def execute_tool_step(step):
    ...</code></pre>

<p>Each span should record: input, output, latency, token usage/cost, and any tool name/arguments. With this data captured for every run, you can later replay, diff, and aggregate trajectories without re-running the agent.</p>

<h3>Trajectory Scoring Rubric</h3>
<p>A trajectory score should combine several independent axes rather than collapsing everything into one number:</p>

<table class="comparison-table">
  <tr><th>Axis</th><th>What It Measures</th><th>How To Score</th></tr>
  <tr><td>Task Success</td><td>Did the agent achieve the stated goal?</td><td>Binary or graded rubric, checked against ground truth or LLM-judge</td></tr>
  <tr><td>Efficiency</td><td>Steps, tool calls, tokens, wall-clock time used</td><td>Compare against a reference "optimal" trajectory length</td></tr>
  <tr><td>Tool-Use Correctness</td><td>Were tool names/arguments valid and appropriate for the sub-goal?</td><td>Per-call precision: valid_calls / total_calls</td></tr>
  <tr><td>Groundedness</td><td>Did the agent's claims match tool outputs, or did it hallucinate?</td><td>LLM-judge comparing final answer against observed tool outputs</td></tr>
  <tr><td>Recovery</td><td>When a tool call failed, did the agent recover gracefully?</td><td>Binary per failure event: recovered vs. gave up / looped</td></tr>
</table>

<h3>Benchmarking Against AgentBench and GAIA</h3>
<p><strong>AgentBench</strong> (Liu et al., 2023) evaluates LLM agents across eight distinct environments — operating system, database, knowledge graph, digital card game, lateral thinking puzzles, house-holding (ALFWorld), web shopping, and web browsing — each with programmatic success checkers. <strong>GAIA</strong> (Mialon et al., 2023) is a benchmark of real-world assistant tasks requiring reasoning, multi-step tool use (web search, code execution, file reading), and robustness; it is deliberately hard for pure LLMs but tractable for well-designed agents.</p>

<pre><code class="language-python"># Minimal GAIA-style task runner
import json

def run_gaia_suite(agent, tasks_path="gaia_validation.jsonl"):
    results = []
    with open(tasks_path) as f:
        tasks = [json.loads(line) for line in f]

    for task in tasks:
        trace = agent.run(task["question"])
        correct = normalize(trace.final_answer) == normalize(task["final_answer"])
        results.append({
            "task_id": task["task_id"],
            "level": task["level"],  # 1, 2, or 3 — increasing tool-use complexity
            "correct": correct,
            "n_steps": trace.step_count,
            "n_tool_calls": trace.tool_call_count,
        })

    by_level = {}
    for r in results:
        by_level.setdefault(r["level"], []).append(r["correct"])
    for level, corrects in sorted(by_level.items()):
        print(f"Level {level}: {sum(corrects)}/{len(corrects)} = {sum(corrects)/len(corrects):.1%}")
    return results

def normalize(s: str) -> str:
    return s.strip().lower().rstrip(".")</code></pre>

<p>GAIA's level structure (1 = few steps/tools, 3 = long horizon, many tools) is itself a diagnostic: an agent that scores well on Level 1 but collapses on Level 3 has a planning/context-management weakness, not a tool-use weakness.</p>

<h3>Building a Failure Taxonomy</h3>
<p>Rather than a single pass/fail signal, tag every failed trajectory with a category. A useful four-way taxonomy:</p>

<table class="comparison-table">
  <tr><th>Category</th><th>Symptom</th><th>Typical Root Cause</th></tr>
  <tr><td>Planning Failure</td><td>Agent never forms a plan that could reach the goal, or abandons a viable plan</td><td>Weak decomposition prompt, missing few-shot plan examples</td></tr>
  <tr><td>Tool-Use Failure</td><td>Wrong tool selected, malformed arguments, or ignoring tool schema</td><td>Ambiguous tool descriptions, missing argument validation</td></tr>
  <tr><td>Reasoning Failure</td><td>Agent has correct information but draws the wrong conclusion</td><td>Insufficient chain-of-thought, weak model, faulty arithmetic/logic</td></tr>
  <tr><td>Grounding Failure</td><td>Agent asserts facts not present in retrieved/observed data</td><td>Hallucination under uncertainty, ignoring tool output in favor of parametric memory</td></tr>
</table>

<pre><code class="language-python">from enum import Enum

class FailureCategory(str, Enum):
    PLANNING = "planning"
    TOOL_USE = "tool_use"
    REASONING = "reasoning"
    GROUNDING = "grounding"
    NONE = "none"

FAILURE_JUDGE_PROMPT = """You are auditing an AI agent's trajectory.
Task: {task}
Trajectory (steps, tool calls, observations): {trajectory}
Final answer: {final_answer}
Ground truth: {ground_truth}

If the final answer is wrong, classify the root cause as exactly one of:
planning, tool_use, reasoning, grounding.
Return JSON: {{"category": "...", "explanation": "..."}}"""</code></pre>

<p>Aggregating failure categories across a benchmark run turns a single "62% success rate" into an actionable diagnosis: e.g. "18% planning failures, 3% tool-use failures, 12% reasoning failures, 5% grounding failures" — telling you exactly where to invest engineering effort next.</p>

<h3>Observability in Production</h3>
<p>Benchmarks tell you how the agent performs on a fixed test set; production observability tells you how it performs on real traffic, continuously. Langfuse, LangSmith, and Arize Phoenix all support: (1) automatic trace capture via decorators/middleware, (2) session/user-level aggregation, (3) online scoring via LLM-as-judge on a sample of live traffic, and (4) dashboards tracking success rate, cost, and latency percentiles over time.</p>

<div class="info-box important">⚠️ <strong>Don't conflate "no error thrown" with "success."</strong> An agent trajectory can complete without any exception and still be a complete task failure — it confidently returned the wrong answer. Always pair exception-based monitoring with outcome-based scoring (ground truth checks or LLM-judge), otherwise your dashboards will look healthy while your agent silently fails users.</div>`,

  exercises: [
    {
      title: "Instrument a ReAct Agent with Full Trajectory Tracing",
      description: "Take an existing ReAct-style agent (or build a minimal one with 3 tools: web search, calculator, file read). Add Langfuse tracing so every planning step, tool call, and observation is captured as a span with input/output/latency. Run it on 10 tasks and export the traces as JSON. Verify you can reconstruct the entire decision path for any task from the trace alone, without re-running the agent.",
      hint: "Use the @observe decorator on each function boundary (plan, act, observe) rather than one big span — this is what lets you drill into 'which specific tool call failed' later. Set langfuse_context.update_current_observation() with structured input/output at each span."
    },
    {
      title: "Build a Failure Taxonomy Classifier",
      description: "Run your agent on 30 tasks (mix of easy and hard). For each failed trajectory, write an LLM-judge prompt that reads the full trace and classifies the failure into planning/tool_use/reasoning/grounding. Manually review 10 of the judge's classifications for agreement — compute agreement rate. Report a bar chart of failure categories.",
      hint: "Give the judge the complete trajectory, not just the final answer — a judge that only sees inputs/outputs cannot distinguish tool-use failure from reasoning failure. Include the ground truth answer in the judge prompt so it can identify *that* something is wrong, not just guess."
    },
    {
      title: "Run a Mini GAIA-Style Benchmark",
      description: "Construct 15 tasks split across 3 difficulty levels (5 each) requiring 1, 3, and 6+ tool calls respectively. Run your agent and report success rate per level plus average tool-call count. Identify at which level performance drops off sharply and hypothesize why using your failure taxonomy from the previous exercise.",
      hint: "Level 3 tasks should require chaining outputs from one tool as input to another (e.g., search for a fact, then compute with it) — this is what stresses planning and context management the most."
    }
  ],

  resources: [
    { title: "AgentBench Paper — Liu et al., 2023", url: "https://arxiv.org/abs/2308.03688", type: "article" },
    { title: "GAIA Benchmark Paper — Mialon et al., 2023", url: "https://arxiv.org/abs/2311.12983", type: "article" },
    { title: "GAIA Leaderboard and Dataset (Hugging Face)", url: "https://huggingface.co/spaces/gaia-benchmark/leaderboard", type: "github" },
    { title: "Langfuse Docs — Tracing", url: "https://langfuse.com/docs/tracing", type: "official" },
    { title: "Langfuse Docs — Evaluation and Scoring", url: "https://langfuse.com/docs/scores/overview", type: "official" },
    { title: "LangSmith Docs — Evaluating Agents", url: "https://docs.smith.langchain.com/evaluation/how_to_guides/evaluate_agents", type: "official" },
    { title: "Arize Phoenix — Open-Source LLM Observability", url: "https://docs.arize.com/phoenix", type: "official" },
    { title: "ReAct: Synergizing Reasoning and Acting in Language Models", url: "https://arxiv.org/abs/2210.03629", type: "article" },
    { title: "AgentBench GitHub Repository", url: "https://github.com/THUDM/AgentBench", type: "github" },
    { title: "A Survey on Evaluation of LLM-based Agents", url: "https://arxiv.org/abs/2503.16416", type: "article" }
  ],

  quiz: [
    {
      question: "An agent achieves a 90% 'no exception thrown' rate in production monitoring, but user complaints are rising. What is the most likely explanation?",
      options: [
        "The monitoring system has a bug and is undercounting exceptions",
        "The agent is completing trajectories without crashing but is producing task failures (wrong answers, ungrounded claims) that exception-based monitoring cannot detect — outcome-based scoring is needed",
        "Users are simply using the product incorrectly",
        "90% is already a good score, so there is no real problem"
      ],
      answer: 1,
      explanation: "Exception-free completion only tells you the process didn't crash — it says nothing about whether the final answer was correct or grounded. This is why observability stacks need both infrastructure monitoring (errors, latency) and outcome-based scoring (LLM-judge or ground-truth checks on a sample of live traffic) to catch silent task failures."
    },
    {
      question: "Why does GAIA structure its benchmark into difficulty Levels 1-3 based on number of required tool calls and reasoning steps, rather than just reporting one aggregate score?",
      options: [
        "To make the benchmark easier to market",
        "Because aggregate accuracy hides where an agent's capability collapses — a sharp drop-off from Level 1 to Level 3 diagnoses planning/context-management weaknesses specifically, which a single score cannot reveal",
        "Levels are arbitrary and don't affect interpretation",
        "To reduce the total number of tasks needed"
      ],
      answer: 1,
      explanation: "Level-stratified reporting turns the benchmark into a diagnostic tool: strong Level 1 performance with weak Level 3 performance points specifically at long-horizon planning and multi-tool coordination as the bottleneck, directing engineering effort more precisely than one blended accuracy number."
    }
  ]
};
