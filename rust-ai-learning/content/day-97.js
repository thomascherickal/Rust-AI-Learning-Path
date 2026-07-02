// ═══════════════════════════════════════════════════════════════
// DAY 97 — PROJECT 37: Agent Evaluation Harness with Trajectory Scoring
// Phase 9, Week 20 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 97, phase: 9, week: 20,
  weekday: "Tuesday",
  type: "project",
  title: "PROJECT 37: Agent Evaluation Harness with Trajectory Scoring",
  shortTitle: "Agent Eval Harness",
  description: "Build an evaluation harness for your agents: an LLM-as-judge trajectory scorer, a regression test suite of tasks, trace visualisation, and a dashboard tracking success rate over time.",
  topics: ["trajectory-scoring", "llm-as-judge", "regression-suite", "trace-visualization", "eval-dashboard"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Design a regression test suite of agent tasks with ground-truth answers and expected tool-use patterns",
    "Implement an LLM-as-judge trajectory scorer that grades task success, efficiency, and groundedness",
    "Build a trace visualisation tool that renders an agent trajectory as a readable step-by-step timeline",
    "Persist evaluation runs to a local database so results can be compared across agent versions/prompts",
    "Build a lightweight dashboard (Streamlit or similar) showing success rate, cost, and failure category trends over time",
    "Wire the harness into a CI-style regression check that fails when success rate drops below a threshold"
  ],

  theory: `<h3>Why Build Your Own Harness</h3>
<p>Yesterday you learned the concepts behind agent evaluation: trajectory tracing, benchmark structure, and failure taxonomies. Today you build a self-contained <strong>evaluation harness</strong> — a tool you own, run locally, and can wire into any agent you build for the rest of this course (and beyond). Off-the-shelf benchmarks like GAIA measure general capability; a harness measures <em>your specific agent's regression behaviour</em> as you iterate on prompts, tools, and models.</p>

<h3>Harness Architecture</h3>
<pre><code class="language-text">tasks.yaml (regression suite)
     |
[Agent Runner] --> raw trajectory (steps, tool calls, tokens, latency)
     |
[Trajectory Scorer] --LLM-as-judge--> {success, efficiency, groundedness, failure_category}
     |
[SQLite Store] --> eval_runs table (run_id, task_id, timestamp, scores, trace_json)
     |
[Dashboard] --> success rate over time, cost trends, failure category breakdown
     |
[CI Gate] --> exit 1 if success_rate < threshold</code></pre>

<h3>1. The Regression Suite</h3>
<p>A good regression suite is small (20-50 tasks), diverse, and versioned in a plain file so it reviews well in pull requests.</p>
<pre><code class="language-yaml"># tasks.yaml
- id: t001
  category: simple_lookup
  question: "What is the capital of Australia?"
  ground_truth: "Canberra"
  expected_tools: ["web_search"]
  max_steps: 3

- id: t002
  category: multi_hop
  question: "What is the population of the capital of the country that won the 2018 FIFA World Cup?"
  ground_truth: "approximately 3.9 million (Paris)"
  expected_tools: ["web_search", "web_search"]
  max_steps: 6

- id: t003
  category: computation
  question: "If I invest $10,000 at 7% annual compound interest, what is it worth after 15 years?"
  ground_truth: "approximately $27,590"
  expected_tools: ["calculator"]
  max_steps: 4</code></pre>

<h3>2. Running the Agent and Capturing Trajectories</h3>
<pre><code class="language-python">import time, json
from dataclasses import dataclass, field, asdict

@dataclass
class TrajectoryStep:
    step_type: str          # "plan" | "tool_call" | "observation" | "final_answer"
    content: str
    tool_name: str | None = None
    tool_args: dict | None = None
    tokens_used: int = 0
    latency_ms: float = 0.0

@dataclass
class Trajectory:
    task_id: str
    question: str
    steps: list[TrajectoryStep] = field(default_factory=list)
    final_answer: str = ""
    total_tokens: int = 0
    total_latency_ms: float = 0.0

def run_task(agent, task: dict) -> Trajectory:
    traj = Trajectory(task_id=task["id"], question=task["question"])
    start = time.time()

    def on_step(step: TrajectoryStep):
        traj.steps.append(step)
        traj.total_tokens += step.tokens_used

    traj.final_answer = agent.run(task["question"], on_step=on_step, max_steps=task["max_steps"])
    traj.total_latency_ms = (time.time() - start) * 1000
    return traj</code></pre>

<h3>3. LLM-as-Judge Trajectory Scorer</h3>
<pre><code class="language-python">import json
from openai import OpenAI

client = OpenAI()

JUDGE_PROMPT = """You are grading an AI agent's attempt at a task.

Task: {question}
Ground truth answer: {ground_truth}
Agent's final answer: {final_answer}
Agent's full trajectory:
{trajectory_text}

Score the trajectory on these axes (JSON output only):
{{
  "success": true/false,          // does final_answer match ground_truth in substance?
  "efficiency_score": 0-1,        // 1.0 = minimal necessary steps, penalize redundant/looping steps
  "groundedness_score": 0-1,      // 1.0 = every claim traceable to a tool observation
  "failure_category": "none" | "planning" | "tool_use" | "reasoning" | "grounding",
  "explanation": "one sentence"
}}"""

def score_trajectory(traj, ground_truth: str) -> dict:
    trajectory_text = "\\n".join(
        f"[{s.step_type}] {s.tool_name or ''} {s.content[:200]}" for s in traj.steps
    )
    prompt = JUDGE_PROMPT.format(
        question=traj.question,
        ground_truth=ground_truth,
        final_answer=traj.final_answer,
        trajectory_text=trajectory_text,
    )
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        temperature=0,
    )
    return json.loads(response.choices[0].message.content)</code></pre>

<h3>4. Persisting Runs for Regression Comparison</h3>
<pre><code class="language-python">import sqlite3, json, datetime

def init_db(path="eval_runs.db"):
    conn = sqlite3.connect(path)
    conn.execute("""CREATE TABLE IF NOT EXISTS eval_runs (
        run_id TEXT, task_id TEXT, timestamp TEXT, agent_version TEXT,
        success INTEGER, efficiency_score REAL, groundedness_score REAL,
        failure_category TEXT, total_tokens INTEGER, total_latency_ms REAL,
        trace_json TEXT
    )""")
    return conn

def save_result(conn, run_id, agent_version, traj, score):
    conn.execute(
        """INSERT INTO eval_runs VALUES (?,?,?,?,?,?,?,?,?,?,?)""",
        (run_id, traj.task_id, datetime.datetime.utcnow().isoformat(), agent_version,
         int(score["success"]), score["efficiency_score"], score["groundedness_score"],
         score["failure_category"], traj.total_tokens, traj.total_latency_ms,
         json.dumps(asdict(traj)))
    )
    conn.commit()</code></pre>

<h3>5. Trace Visualisation and Dashboard</h3>
<p>A readable trace viewer is often more valuable for debugging than any aggregate score — it lets you see exactly where an agent's reasoning diverged. A minimal terminal renderer, plus a Streamlit dashboard for trends:</p>
<pre><code class="language-python">def render_trace(traj) -> str:
    lines = [f"Task: {traj.question}", "-" * 60]
    for i, s in enumerate(traj.steps, 1):
        marker = {"plan": "🧭", "tool_call": "🔧", "observation": "👁", "final_answer": "✅"}.get(s.step_type, "•")
        extra = f" ({s.tool_name})" if s.tool_name else ""
        lines.append(f"{i:>2}. {marker} [{s.step_type}]{extra} {s.content[:120]}")
    lines.append("-" * 60)
    lines.append(f"Final answer: {traj.final_answer}")
    return "\\n".join(lines)</code></pre>

<pre><code class="language-python"># dashboard.py (streamlit run dashboard.py)
import streamlit as st, sqlite3, pandas as pd

conn = sqlite3.connect("eval_runs.db")
df = pd.read_sql("SELECT * FROM eval_runs ORDER BY timestamp", conn)

st.title("Agent Evaluation Dashboard")
by_run = df.groupby(["run_id", "agent_version"]).agg(
    success_rate=("success", "mean"),
    avg_tokens=("total_tokens", "mean"),
    avg_latency_ms=("total_latency_ms", "mean"),
).reset_index()
st.line_chart(by_run.set_index("run_id")["success_rate"])
st.bar_chart(df["failure_category"].value_counts())
st.dataframe(by_run)</code></pre>

<h3>6. CI Regression Gate</h3>
<pre><code class="language-python">def check_regression_gate(conn, run_id, threshold=0.8):
    df = pd.read_sql(f"SELECT success FROM eval_runs WHERE run_id = '{run_id}'", conn)
    rate = df["success"].mean()
    print(f"Run {run_id}: success rate = {rate:.1%}")
    if rate < threshold:
        raise SystemExit(f"REGRESSION: success rate {rate:.1%} below threshold {threshold:.0%}")
    print("Regression gate passed.")</code></pre>

<div class="info-box important">⚠️ <strong>LLM-judges need their own calibration.</strong> Before trusting the judge's "success" verdict, manually label 15-20 trajectories yourself and compute agreement with the judge. If agreement is below ~85%, refine the judge prompt (add few-shot examples of edge cases) before using it to gate CI.</div>`,

  project: {
    icon: "📊",
    num: 37,
    title: "Agent Evaluation Harness with Trajectory Scoring",
    requirements: [
      "A regression suite of 20-30 tasks in YAML/JSON covering simple lookup, multi-hop reasoning, and computation categories",
      "An agent runner that captures full trajectories (steps, tool calls, tokens, latency) as structured data",
      "An LLM-as-judge scorer producing success/efficiency/groundedness/failure_category per trajectory",
      "A SQLite (or equivalent) store persisting every evaluation run for historical comparison",
      "A trace visualisation (terminal renderer minimum, Streamlit dashboard preferred) showing individual trajectories and success-rate trends",
      "A CI-style regression gate script that exits non-zero when success rate drops below a configurable threshold"
    ],
    deliverables: [
      "harness/tasks.yaml — the versioned regression suite",
      "harness/run_eval.py — CLI: `python run_eval.py --agent-version v2 --run-id run-042`",
      "harness/judge.py — LLM-as-judge trajectory scorer with calibration notes (your manual-vs-judge agreement rate)",
      "harness/dashboard.py — Streamlit dashboard showing success rate over time and failure category breakdown",
      "A short report comparing two agent versions (e.g., different system prompts or models) on the same regression suite"
    ],
    steps: [
      "pip install openai pyyaml streamlit pandas",
      "Write 20-30 regression tasks across at least 3 categories with ground-truth answers",
      "Implement the Trajectory/TrajectoryStep dataclasses and an on_step callback hook in your agent runner",
      "Implement score_trajectory() using an LLM-as-judge prompt; manually check 15 outputs for calibration",
      "Set up the SQLite schema and save_result() persistence layer",
      "Build render_trace() for terminal output and a Streamlit dashboard.py for trend charts",
      "Run the harness twice with two different agent configurations (prompt or model change) and compare",
      "Write check_regression_gate() and demonstrate it failing on an intentionally weakened agent version"
    ]
  },

  exercises: [
    {
      title: "Calibrate Your LLM-as-Judge",
      description: "Run your harness on all 20-30 regression tasks and have the LLM-judge score each trajectory. Independently and manually label 'success: true/false' for the same trajectories without looking at the judge's verdicts first. Compute the agreement rate (Cohen's kappa if you want rigor). If agreement is below 85%, identify the 2-3 recurring disagreement patterns and revise the judge prompt with few-shot examples addressing them.",
      hint: "Common disagreement source: the judge marking 'success: false' when the agent's answer is phrased differently but semantically correct (e.g., '3.9 million' vs '~4 million people'). Add explicit guidance in the judge prompt about accepting reasonable numeric/phrasing tolerance."
    },
    {
      title: "Detect a Regression",
      description: "Deliberately weaken your agent (e.g., remove one tool, use a smaller/cheaper model, or truncate its max_steps) and rerun the harness under a new run_id. Compare the two dashboard runs side by side and confirm the regression gate correctly fails. Write up which failure_category increased the most and why that matches your deliberate change.",
      hint: "If you removed the calculator tool, you should see a spike in 'tool_use' or 'reasoning' failures specifically on computation-category tasks — use the category breakdown, not just the aggregate rate, to confirm the mechanism."
    }
  ],

  resources: [
    { title: "LangSmith Docs — Evaluating Agents", url: "https://docs.smith.langchain.com/evaluation/how_to_guides/evaluate_agents", type: "official" },
    { title: "Langfuse Docs — LLM-as-a-Judge Evaluators", url: "https://langfuse.com/docs/scores/model-based-evals", type: "official" },
    { title: "OpenAI Evals — Open-Source Eval Framework", url: "https://github.com/openai/evals", type: "github" },
    { title: "GAIA Benchmark Paper — Mialon et al., 2023", url: "https://arxiv.org/abs/2311.12983", type: "article" },
    { title: "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena", url: "https://arxiv.org/abs/2306.05685", type: "article" },
    { title: "Streamlit Documentation", url: "https://docs.streamlit.io/", type: "official" },
    { title: "Python sqlite3 Module Documentation", url: "https://docs.python.org/3/library/sqlite3.html", type: "official" },
    { title: "A Survey on Evaluation of LLM-based Agents", url: "https://arxiv.org/abs/2503.16416", type: "article" },
    { title: "AgentBench GitHub Repository", url: "https://github.com/THUDM/AgentBench", type: "github" },
    { title: "Cohen's Kappa Explained (Wikipedia)", url: "https://en.wikipedia.org/wiki/Cohen%27s_kappa", type: "article" }
  ],

  quiz: [
    {
      question: "Why should a regression suite's tasks and ground-truth answers be stored as a version-controlled YAML/JSON file rather than generated dynamically at each eval run?",
      options: [
        "YAML is faster to parse than JSON",
        "A fixed, version-controlled suite ensures that success-rate changes across runs reflect real agent behaviour changes, not shifts in the test set itself — this is essential for detecting genuine regressions",
        "Dynamic generation is not supported by any evaluation framework",
        "It has no real benefit, it's just convention"
      ],
      answer: 1,
      explanation: "Regression testing requires a stable baseline: if the tasks or ground truths change between runs, you cannot attribute a change in success rate to the agent versus the test set. Version-controlling the suite also makes changes to it reviewable, just like code."
    },
    {
      question: "In the harness described, why does check_regression_gate() operate on the aggregate success rate within a single run_id rather than comparing every individual task's score to its previous run?",
      options: [
        "Individual-task comparison is impossible in SQL",
        "Aggregate thresholds are simpler to reason about for a CI gate, though a more thorough implementation would also flag any specific task that newly regressed from pass to fail between runs, not just the overall average",
        "Aggregate success rate is always a better metric than per-task tracking",
        "This is a limitation with no reasonable fix"
      ],
      answer: 1,
      explanation: "A simple threshold gate is a good starting point and catches broad regressions cheaply, but it can mask a case where the average stays flat while a specific important task category silently regresses (offset by improvement elsewhere). Production-grade harnesses typically add per-task or per-category diffing against the previous run in addition to the aggregate gate."
    }
  ]
};
