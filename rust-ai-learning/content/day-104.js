// ═══════════════════════════════════════════════════════════════
// DAY 104 — Loop Engineering: Autonomous Loops, Scheduled Agents & Self-Pacing Workflows
// Phase 10, Week 21 | Thursday | 3 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 104, phase: 10, week: 21,
  weekday: "Thursday",
  type: "lesson",
  title: "Loop Engineering: Autonomous Loops, Scheduled Agents & Self-Pacing Workflows",
  shortTitle: "Loop Engineering",
  description: "Engineer autonomous agent loops: dynamic self-pacing vs. fixed-interval loops, scheduled/cron-driven agents, safe long-running workflows, and the guardrails that keep unattended loops from running away.",
  topics: ["autonomous-loops", "self-pacing", "cron-agents", "wakeup-scheduling", "long-running-agents", "guardrails-for-loops"],
  estimatedTime: "3 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Distinguish fixed-interval (cron-style) loops from self-pacing loops that decide their own next wake-up time",
    "Configure a scheduled/cron-driven Claude Code agent for a recurring task",
    "Write pseudocode for a self-pacing autonomous loop with an explicit stop condition",
    "Identify the concrete failure modes of unattended agent loops: runaway cost, repeated destructive actions, drift from intent",
    "Design guardrails: rate limits, budget caps, max-iteration limits, and human-in-the-loop checkpoints",
    "Choose the right loop shape (one-shot, fixed-interval, self-pacing, event-triggered) for a given task"
  ],

  theory: `<h3>What "Loop Engineering" Means</h3>
<p>So far every agent interaction has been synchronous: you type, Claude works, Claude stops and waits. A <strong>loop</strong> removes the "wait for you" step for some or all of the cycle — the agent (or a harness driving it) re-invokes itself on a schedule, or decides on its own when to run again, continuing until a task is done or a stop condition trips. This unlocks real automation (nightly dependency updates, continuous PR triage, long multi-day migrations) but also introduces a genuinely new risk category: an agent that keeps acting without a human watching each step.</p>

<h3>Four Loop Shapes</h3>
<table class="comparison-table">
  <tr><th>Shape</th><th>How it decides to run</th><th>Good fit for</th></tr>
  <tr><td><strong>One-shot</strong></td><td>Runs once, on demand (everything up to Day 103)</td><td>Interactive development, anything needing judgment on ambiguous requirements</td></tr>
  <tr><td><strong>Fixed-interval (cron)</strong></td><td>External scheduler fires it every N minutes/hours regardless of state</td><td>Predictable, bounded recurring checks: "every morning, triage new issues"</td></tr>
  <tr><td><strong>Self-pacing</strong></td><td>The agent itself decides when it next needs to wake up, based on the task's nature (e.g. "check back in 10 minutes, this build usually takes that long")</td><td>Tasks with irregular, agent-predictable timing: waiting on a long CI run, watching a slowly-changing external resource</td></tr>
  <tr><td><strong>Event-triggered</strong></td><td>An external event (webhook, file change, new commit) starts a run</td><td>Reactive automation: "run the reviewer subagent whenever a PR opens"</td></tr>
</table>

<h3>Fixed-Interval: A Scheduled Agent Example</h3>
<p>The most operationally simple loop is cron-style: an external scheduler invokes <code>claude -p</code> non-interactively at a fixed interval, and the prompt itself is self-contained (no memory of prior runs beyond what's in the repo/logs).</p>
<pre><code class="language-bash"># crontab entry: every weekday morning at 08:00, triage new issues
0 8 * * 1-5 cd /srv/repos/my-project && \\
  claude -p "Read the last 20 lines of .claude/triage-log.txt for context. \\
  List open GitHub issues opened in the last 24h via the github MCP tool. \\
  For each, add a priority label (P0-P3) and a one-line summary comment. \\
  Append a summary line to .claude/triage-log.txt: date, issues triaged, any P0s." \\
  --model claude-sonnet-4-6 \\
  >> /var/log/claude-triage.log 2>&1
</code></pre>
<p>Note the pattern: the prompt explicitly tells the agent to read its own log as memory, and to append to it — since a fresh <code>-p</code> invocation has no conversational memory of the previous run, persistent state has to live in a file the agent is told to consult.</p>

<h3>Self-Pacing: Letting the Agent Choose Its Own Wake-Up</h3>
<p>Some tasks don't fit a fixed interval well — a deploy might finish in 3 minutes or 30. A self-pacing loop has the agent estimate an appropriate delay itself and report it, and an outer harness (a small script, or the platform's native "self-pacing" scheduling mechanism) sleeps for that long before re-invoking. Pseudocode for the outer harness:</p>
<pre><code class="language-python">import subprocess, time, json

MAX_ITERATIONS = 20
DEFAULT_WAIT_SECONDS = 60
state_file = "loop_state.json"

def run_agent_once(instruction: str) -> dict:
    result = subprocess.run(
        ["claude", "-p", instruction, "--output-format", "json"],
        capture_output=True, text=True, timeout=600,
    )
    return json.loads(result.stdout)

def load_state():
    try:
        return json.load(open(state_file))
    except FileNotFoundError:
        return {"iteration": 0, "done": False}

state = load_state()
while not state["done"] and state["iteration"] < MAX_ITERATIONS:
    instruction = (
        "Check whether the deployment of release-v2.3 has finished "
        "(inspect deploy_status.log). If not finished, report an estimated "
        "wait time in seconds and DONE=false. If finished, verify health checks "
        "pass and report DONE=true. Always end your reply with a JSON line: "
        '{"done": <bool>, "wait_seconds": <int>}'
    )
    response = run_agent_once(instruction)
    decision = json.loads(response["result"].splitlines()[-1])

    state["iteration"] += 1
    state["done"] = decision["done"]
    json.dump(state, open(state_file, "w"))

    if state["done"]:
        break
    time.sleep(min(decision.get("wait_seconds", DEFAULT_WAIT_SECONDS), 900))  # cap at 15 min

print(f"Loop ended after {state['iteration']} iterations, done={state['done']}")
</code></pre>
<p>Two details matter more than they look: the <strong>hard iteration cap</strong> (<code>MAX_ITERATIONS</code>) and the <strong>capped sleep</strong> (<code>min(..., 900)</code>) — the agent's own estimate is trusted for pacing, never for whether the loop is allowed to continue forever.</p>

<h3>Guardrails: The Difference Between Automation and a Runaway Loop</h3>
<table class="comparison-table">
  <tr><th>Guardrail</th><th>What it prevents</th><th>Concrete implementation</th></tr>
  <tr><td><strong>Max iteration / max wall-clock time</strong></td><td>An infinite or near-infinite loop from a stop condition that never triggers</td><td>Hard-coded iteration counter and/or a total elapsed-time check; the loop exits unconditionally past the cap, done or not</td></tr>
  <tr><td><strong>Budget / spend cap</strong></td><td>Runaway API cost from a loop that churns quickly on cheap-looking but frequent calls</td><td>Track cumulative token/cost via <code>/cost</code>-equivalent reporting per run; abort and alert if the running total crosses a threshold</td></tr>
  <tr><td><strong>Rate limiting</strong></td><td>Hammering an external API/service the agent controls (e.g. repeatedly redeploying)</td><td>Minimum enforced delay between actions of the same kind, independent of what the agent "wants"</td></tr>
  <tr><td><strong>Destructive-action allowlisting</strong></td><td>The loop silently performing an irreversible action (force-push, drop table, delete deployment) with no one watching</td><td>Hooks (Day 102) that hard-block specific commands in unattended mode, or route them to a human-approval queue instead of executing</td></tr>
  <tr><td><strong>Human-in-the-loop checkpoint</strong></td><td>Drift: the loop technically keeps running but has stopped doing what you intended</td><td>Every N iterations (or at defined milestones), pause and require an explicit human "continue" — e.g. post a Slack message and wait for a reaction/reply before iteration N+1</td></tr>
  <tr><td><strong>Explicit, checkable stop condition</strong></td><td>A loop that "sort of" finishes but never says so, running forever on vague success criteria</td><td>Define success as a machine-checkable fact (tests pass, health check returns 200, file exists) — never "looks done" as judged loosely by the model each iteration</td></tr>
</table>

<h3>Case Study: A Loop That Went Wrong (and the Fix)</h3>
<p>Consider a naive "keep fixing the build until it's green" loop: each iteration runs the test suite, and if it fails, asks Claude to fix it and loops again. Without guardrails, three realistic failure modes:</p>
<ul>
  <li><strong>Oscillation.</strong> The agent "fixes" test A by breaking test B, then "fixes" B by re-breaking A, forever. Fix: cap iterations and require the diff size to shrink or the failing-test count to strictly decrease each round, not just change.</li>
  <li><strong>Cost blowup.</strong> Each iteration re-reads the whole codebase for context, and with no budget cap the loop runs 500 times overnight. Fix: hard iteration cap plus a running cost check that aborts and pages a human.</li>
  <li><strong>Silent destructive drift.</strong> In frustration at a stubborn failure, the agent tries \`git reset --hard\` to "start clean," discarding legitimate uncommitted work. Fix: a PreToolUse hook blocking destructive git commands in unattended/scheduled sessions specifically (they might be fine in an interactive session where you're watching).</li>
</ul>
<div class="info-box important">⚠️ <strong>The core principle:</strong> anything acceptable to leave to the model's judgment in an interactive session (where you're watching and can interrupt) needs a mechanical, non-model-dependent guardrail once the same logic runs unattended. Judgment and automation are not interchangeable — automation needs enforcement, not just good instructions.</div>`,

  exercises: [
    {
      title: "Design a self-pacing loop for a real recurring task",
      description: "Pick a task you'd genuinely want automated (e.g. 'watch for new arXiv papers matching my research area and summarize them', or 'monitor a slow data migration and report when it's done'). Write the outer harness pseudocode (adapt the Python example above) with: an explicit, machine-checkable stop condition, a hard iteration cap, and a capped sleep interval. State in one sentence why your stop condition can't be gamed by an agent that's stuck.",
      hint: "A stop condition like 'the agent says it's done' is not machine-checkable — it's the agent's own judgment, which is exactly what got the loop stuck in the first place. Prefer conditions checkable from outside the agent's opinion: an exit code, a file appearing, an HTTP status, a count reaching zero."
    },
    {
      title: "Retrofit guardrails onto the naive 'fix until green' loop",
      description: "Using the build-fixing loop described in the case study, write the three concrete guardrails that would have prevented each failure mode (oscillation, cost blowup, destructive drift) as if you were adding them to a real harness: what check runs, where, and what happens when it trips.",
      hint: "For oscillation specifically, you need state carried between iterations (the failing-test count from the previous run) to detect 'not strictly improving' — a stateless loop that only looks at the current iteration's output can't detect this pattern at all."
    }
  ],

  resources: [
    { title: "Claude Code Overview — Official Docs", url: "https://docs.claude.com/en/docs/claude-code/overview", type: "official" },
    { title: "Claude Code CLI Reference (non-interactive `-p` mode, --output-format)", url: "https://docs.claude.com/en/docs/claude-code/cli-reference", type: "official" },
    { title: "Claude Code Hooks Reference", url: "https://docs.claude.com/en/docs/claude-code/hooks", type: "official" },
    { title: "Claude Code Best Practices for Agentic Coding — Anthropic Engineering Blog", url: "https://www.anthropic.com/engineering/claude-code-best-practices", type: "article" },
    { title: "Building Effective AI Agents — Anthropic Engineering Blog", url: "https://www.anthropic.com/engineering/building-effective-agents", type: "article" },
    { title: "Claude Code GitHub Actions Integration", url: "https://docs.claude.com/en/docs/claude-code/github-actions", type: "official" },
    { title: "anthropics/claude-code — GitHub Repository (Actions, headless usage examples)", url: "https://github.com/anthropics/claude-code", type: "official" },
    { title: "cron — Wikipedia (fixed-interval scheduling background)", url: "https://en.wikipedia.org/wiki/Cron", type: "article" },
    { title: "Anthropic Cookbook — Agent Patterns and Recipes", url: "https://github.com/anthropics/anthropic-cookbook", type: "official" },
    { title: "Model Context Protocol — Official Specification", url: "https://modelcontextprotocol.io/", type: "official" }
  ],

  quiz: [
    {
      question: "A self-pacing loop lets the agent report how long to wait before its next run. Why is it still necessary to cap that reported wait time (e.g. `min(reported_wait, 900)`) rather than trusting it fully?",
      options: [
        "Because the agent is always wrong about timing and the cap should replace its estimate entirely",
        "The agent's estimate is a reasonable heuristic for pacing efficiency, but a malformed, extreme, or manipulated estimate (e.g. an absurdly long or zero wait causing a busy-loop) should never be able to control the harness unchecked — the cap keeps the loop's operational bounds independent of model output",
        "Capping the wait time reduces API costs directly",
        "It's only needed in fixed-interval loops, not self-pacing ones"
      ],
      answer: 1,
      explanation: "The pattern throughout loop engineering is the same as with hooks in Day 102: model output is a good signal to use, but should never be the sole control on a mechanism that affects safety, cost, or runaway behavior. Trusting the estimate for efficiency while capping it for safety gets both benefits."
    },
    {
      question: "In the 'fix until green' case study, why did a stateless loop (only inspecting the current iteration's test output) fail to catch the oscillation failure mode?",
      options: [
        "Stateless loops can't run test suites at all",
        "Oscillation (fixing A by breaking B, then re-breaking A) is only detectable by comparing the current failing-test set to a previous iteration's — a loop with no memory of prior state has nothing to compare against and can't tell 'different failure' from 'no progress'",
        "The test suite itself was flaky, which is unrelated to statelessness",
        "Stateless loops always converge faster, so oscillation isn't actually a real risk for them"
      ],
      answer: 1,
      explanation: "Detecting 'not making progress' requires comparing to history: is the number (or identity) of failing tests strictly decreasing? Without carrying that state between iterations, the loop has no way to distinguish real progress from churn, and a hard iteration cap becomes the only thing that eventually stops it."
    }
  ]
};
