// ═══════════════════════════════════════════════════════════════
// DAY 95 — PROJECT 36: Multi-Agent Collaborative System with Handoffs
// Phase 9, Week 19 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 95, phase: 9, week: 19,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 36: Multi-Agent Collaborative System with Handoffs",
  shortTitle: "Multi-Agent System",
  description: "Build a collaborative multi-agent system: a supervisor agent that delegates to specialist researcher, coder, and reviewer agents, with shared state and explicit handoff protocols.",
  topics: ["crewai-crew", "agent-handoffs", "shared-state", "task-delegation", "conflict-resolution"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Design a shared-state schema that specialist agents read from and write to explicitly",
    "Implement a supervisor agent that delegates sub-tasks to Researcher, Coder, and Reviewer agents",
    "Implement explicit handoff protocols with clear preconditions and postconditions for each transfer",
    "Handle conflict resolution when the Reviewer rejects the Coder's output",
    "Add a shared audit log tracking every delegation, handoff, and decision for debuggability",
    "Evaluate the system end-to-end on multi-step tasks that genuinely require all three specialist roles"
  ],

  theory: `<h3>Project Guide: Composing Day 91-94 Into a Real System</h3>
<p>This capstone project combines everything from this week: the ReAct planning loop (Day 91), memory for context management (Day 92), tool-use grounding (Day 93), and multi-agent orchestration patterns (Day 94). You will build a supervisor-delegated crew of three specialists — Researcher, Coder, and Reviewer — that collaborate on tasks like "research a library's API, write code that uses it, and have that code reviewed for correctness," with an explicit shared-state object and audit log so every decision is traceable.</p>

<pre><code class="language-text">                         ┌──────────────┐
                         │  Supervisor   │◀────────────┐
                         │ (delegates,   │              │
                         │  reviews plan)│              │
                         └──────┬───────┘              │
                     delegates │      ▲ reports back    │ re-delegate on
                     sub-task  │      │ result           │ rejection
                 ┌─────────────┼──────┼──────────────┐  │
                 ▼             ▼      │              ▼  │
          ┌───────────┐ ┌───────────┐ │      ┌───────────┐
          │ Researcher│ │   Coder   │ │      │  Reviewer │
          └─────┬─────┘ └─────┬─────┘ │      └─────┬─────┘
                 │             │       │            │
                 └─────────────┴───────┴────────────┘
                        writes to / reads from
                     ┌───────────────────────┐
                     │   Shared State Object  │
                     │  {goal, findings,      │
                     │   code, review_notes,  │
                     │   status, audit_log}   │
                     └───────────────────────┘</code></pre>

<h3>1. Shared State Schema</h3>
<p>Instead of passing full conversation transcripts between agents (expensive and noisy), define a typed shared-state object that each agent reads only the fields relevant to its role and writes only the fields it owns.</p>

<pre><code class="language-python">from dataclasses import dataclass, field
from typing import Literal
import time

@dataclass
class SharedState:
    goal: str
    findings: str = ""              # written by Researcher
    code: str = ""                  # written by Coder
    review_notes: str = ""          # written by Reviewer
    status: Literal["researching", "coding", "reviewing", "approved", "rejected", "done"] = "researching"
    revision_count: int = 0
    audit_log: list[dict] = field(default_factory=list)

    def log(self, actor: str, action: str, detail: str):
        self.audit_log.append({"time": time.time(), "actor": actor, "action": action, "detail": detail[:200]})</code></pre>

<h3>2. Specialist Agents Reading/Writing Scoped State</h3>
<pre><code class="language-python">def researcher_agent(state: SharedState, llm_call, tools) -> SharedState:
    result = run_agent_loop(
        goal=f"Research: {state.goal}",
        tools=tools,   # web_search, doc_retrieval — see Day 93
        llm_call=llm_call,
    )
    state.findings = result
    state.status = "coding"
    state.log("Researcher", "handoff", f"Findings ready ({len(result)} chars) -> Coder")
    return state

def coder_agent(state: SharedState, llm_call) -> SharedState:
    prompt = f"""Goal: {state.goal}
Research findings:
{state.findings}
{"Previous review feedback (address these issues): " + state.review_notes if state.review_notes else ""}

Write correct, tested Python code that accomplishes the goal, using the research findings."""
    state.code = llm_call(prompt)
    state.status = "reviewing"
    state.revision_count += 1
    state.log("Coder", "handoff", f"Code written (revision {state.revision_count}) -> Reviewer")
    return state

def reviewer_agent(state: SharedState, llm_call) -> SharedState:
    verdict = llm_call(f"""Review this code against the goal. Goal: {state.goal}
Code:
{state.code}

Respond with either exactly 'APPROVED' or 'REJECTED: <specific, actionable feedback>'.""")
    if verdict.strip().startswith("APPROVED"):
        state.status = "approved"
        state.log("Reviewer", "approve", "Code approved")
    else:
        state.review_notes = verdict.replace("REJECTED:", "").strip()
        state.status = "rejected"
        state.log("Reviewer", "reject", state.review_notes)
    return state</code></pre>

<h3>3. Supervisor Delegation Loop with Conflict Resolution</h3>
<pre><code class="language-python">MAX_REVISIONS = 3

def run_crew(goal: str, llm_call, tools) -> SharedState:
    state = SharedState(goal=goal)
    state.log("Supervisor", "start", goal)

    while state.status != "approved":
        if state.status == "researching":
            state = researcher_agent(state, llm_call, tools)
        elif state.status in ("coding", "rejected"):
            if state.revision_count >= MAX_REVISIONS:
                state.log("Supervisor", "escalate", "Max revisions reached; escalating to human review")
                state.status = "done"
                break
            state = coder_agent(state, llm_call)
        elif state.status == "reviewing":
            state = reviewer_agent(state, llm_call)

    state.log("Supervisor", "complete", f"Final status: {state.status}")
    return state</code></pre>

<div class="info-box important">⚠️ <strong>Always bound revision loops.</strong> Reviewer/Coder back-and-forth can cycle indefinitely if the Reviewer's standard is unreachable or the Coder can't parse the feedback. Cap revisions (MAX_REVISIONS above) and escalate to a human or a fallback path when the cap is hit — never let two agents argue forever on your token budget.</div>

<h3>4. Handoff Preconditions and Postconditions</h3>
<p>Each handoff should have an explicit contract: what must be true in shared state before the handoff (precondition), and what the receiving agent guarantees will be true in shared state after it acts (postcondition). Making these explicit — even just as assertions — turns silent failures into loud, debuggable ones.</p>

<pre><code class="language-python">def researcher_to_coder_handoff(state: SharedState):
    assert state.findings, "Precondition failed: Researcher must populate findings before handoff to Coder"
    assert state.status == "coding", "Precondition failed: status must be 'coding' after Researcher handoff"

def coder_to_reviewer_handoff(state: SharedState):
    assert state.code, "Precondition failed: Coder must populate code before handoff to Reviewer"
    assert state.status == "reviewing", "Precondition failed: status must be 'reviewing' after Coder handoff"</code></pre>

<h3>Alternative Implementation: CrewAI Hierarchical Process</h3>
<p>The same architecture can be implemented directly with CrewAI's hierarchical process (Day 94), letting the framework's manager agent handle delegation instead of your own <code>run_crew</code> loop. Building it manually first (as this project does) makes the underlying mechanics — shared state, handoffs, conflict resolution — explicit before relying on a framework to hide them.</p>`,

  project: {
    icon: "🤝",
    num: 36,
    title: "Multi-Agent Collaborative System with Handoffs",
    requirements: [
      "Typed SharedState object with fields owned by specific agents (goal, findings, code, review_notes, status, audit_log)",
      "Three specialist agents: Researcher (uses Day 93's tools), Coder, Reviewer",
      "Supervisor delegation loop that routes based on state.status, with a MAX_REVISIONS cap and escalation path",
      "Explicit handoff precondition/postcondition checks between each pair of agents",
      "Full audit log capturing every delegation, handoff, approval, and rejection with timestamps"
    ],
    deliverables: [
      "Working CLI: python crew.py \"<goal, e.g. 'write a rate limiter using the token bucket algorithm'>\"",
      "5 completed end-to-end runs on different goals, each with the final SharedState (code + audit_log) saved to disk",
      "At least 2 of the 5 runs must show a genuine Reviewer rejection + Coder revision cycle (not just first-try approval)",
      "A short report comparing this hand-rolled implementation against the same task run through CrewAI's Process.hierarchical"
    ],
    steps: [
      "pip install anthropic crewai duckduckgo-search",
      "Implement the SharedState dataclass with log()",
      "Implement researcher_agent() reusing Day 93's web_search/doc_retrieval tools",
      "Implement coder_agent() that reads state.findings and state.review_notes",
      "Implement reviewer_agent() that returns APPROVED or REJECTED with specific feedback",
      "Implement run_crew() with the status-based delegation loop and MAX_REVISIONS escalation",
      "Add precondition/postcondition assertions at each handoff point",
      "Run on 5 different goals; deliberately pick at least 2 where the first Coder attempt is likely to have a bug the Reviewer catches",
      "Re-implement the same task using CrewAI's Process.hierarchical and compare token usage, latency, and whether the rejection/revision cycle behaves similarly",
      "Save each run's SharedState (as JSON) and audit_log for inspection"
    ]
  },

  exercises: [
    {
      title: "Force and Observe a Rejection Cycle",
      description: "Pick a coding task with a subtle correctness requirement the Coder is likely to miss on the first try (e.g. 'handle the empty-list edge case', 'use thread-safe locking'). Run the crew and confirm: the Reviewer rejects with specific, actionable feedback; the Coder's second attempt actually addresses that specific feedback (not just re-writing from scratch); the audit_log clearly shows the full reject/revise/approve sequence.",
      hint: "If the Coder's revision doesn't improve, check whether your coder_agent() prompt actually includes state.review_notes verbatim — a common bug is forgetting to pass prior feedback into the retry prompt, causing the Coder to regenerate the same broken code."
    },
    {
      title: "Add a Precondition Failure Test",
      description: "Deliberately break one handoff contract (e.g. skip setting state.findings) and confirm your precondition assertion fires with a clear error message rather than silently letting the Coder agent proceed with empty research.",
      hint: "This tests that your contracts are load-bearing, not decorative. If you comment out the assertion and the system still 'works' by producing a worse but plausible-looking result, that's exactly the silent failure mode explicit contracts are meant to catch."
    },
    {
      title: "Compare Hand-Rolled vs CrewAI Hierarchical",
      description: "Run the same 3 goals through both your hand-rolled run_crew() and a CrewAI Process.hierarchical crew with equivalent Researcher/Coder/Reviewer agents. Compare total tokens used, wall-clock latency, and whether both systems reach the same final approved/rejected outcome.",
      hint: "Expect CrewAI's manager agent to add overhead (extra delegation-reasoning calls) compared to your explicit status-based routing, but potentially handle edge cases (like an ambiguous status) more gracefully. Report which you'd choose for a production system and why."
    }
  ],

  resources: [
    { title: "CrewAI Documentation — Hierarchical Process", url: "https://docs.crewai.com/concepts/processes", type: "official" },
    { title: "LangGraph — Multi-Agent Supervisor Tutorial", url: "https://langchain-ai.github.io/langgraph/tutorials/multi_agent/agent_supervisor/", type: "official" },
    { title: "OpenAI Agents SDK — Handoffs Documentation", url: "https://openai.github.io/openai-agents-python/handoffs/", type: "official" },
    { title: "OpenAI Swarm — Official GitHub Repository", url: "https://github.com/openai/swarm", type: "docs" },
    { title: "AutoGen Documentation — GroupChat and Conversation Patterns", url: "https://microsoft.github.io/autogen/", type: "official" },
    { title: "Anthropic — Building Effective Agents (Orchestrator-Workers and Evaluator-Optimizer patterns)", url: "https://www.anthropic.com/research/building-effective-agents", type: "official" },
    { title: "Design by Contract — Preconditions/Postconditions Overview (Eiffel Software)", url: "https://www.eiffel.org/doc/eiffel/Design_by_Contract_and_Assertions", type: "docs" },
    { title: "CrewAI — Official GitHub Repository", url: "https://github.com/crewAIInc/crewAI", type: "docs" },
    { title: "LangGraph Documentation — State Management", url: "https://langchain-ai.github.io/langgraph/concepts/low_level/#state", type: "official" },
    { title: "Python dataclasses — Official Documentation", url: "https://docs.python.org/3/library/dataclasses.html", type: "docs" }
  ],

  quiz: [
    {
      question: "Why does the SharedState design pass a typed object with specific owned fields (findings, code, review_notes) between agents, instead of just concatenating the full conversation history and handing that to each new agent?",
      options: [
        "It is required by all multi-agent frameworks and cannot be done differently",
        "It scopes each agent's context to only the information relevant to its role, keeps token usage bounded as the crew grows, and makes it structurally clear which agent owns which piece of information — reducing the chance of an agent acting on stale or irrelevant context",
        "Full conversation history cannot be stored in Python at all",
        "It has no benefit over passing full history; it's purely a stylistic preference"
      ],
      answer: 1,
      explanation: "Passing raw conversation history to every agent means each agent's context grows unbounded as more agents and rounds are added, and forces every agent to filter out irrelevant chatter from other roles. A typed shared-state object with explicitly owned fields keeps each agent's prompt focused, bounds token growth, and makes handoff contracts (who reads/writes what) explicit and auditable."
    },
    {
      question: "The Reviewer agent rejects the Coder's code on 3 consecutive attempts, each time with different (non-converging) feedback. What should the supervisor's MAX_REVISIONS logic do?",
      options: [
        "Keep looping indefinitely until the Reviewer eventually approves, however long that takes",
        "Silently return the last rejected code as if it were approved",
        "Stop after the configured revision cap, mark the task as escalated/needing human review, and preserve the full audit log so a human can see exactly what was tried and why each attempt was rejected",
        "Delete the task and restart from scratch with no memory of what failed"
      ],
      answer: 2,
      explanation: "Unbounded reject/revise loops between two agents are a real cost and reliability risk — if feedback isn't converging, more attempts are unlikely to help. The correct pattern is a hard cap (MAX_REVISIONS) with graceful escalation to a human, preserving the audit log so the human can quickly see the history of attempts and feedback rather than starting from zero."
    }
  ]
};
