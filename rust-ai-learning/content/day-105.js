// ═══════════════════════════════════════════════════════════════
// DAY 105 — PROJECT 40: Capstone — Autonomous Development Loop with Claude Code
// Phase 10, Week 21 | Friday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 105, phase: 10, week: 21,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 40: Capstone — Autonomous Development Loop with Claude Code",
  shortTitle: "Autonomous Loop Capstone",
  description: "Ship a complete autonomous development loop: a scheduled Claude Code agent running a custom Skill and subagent pipeline, with hooks for safety, logging for observability, and a final course capstone write-up.",
  topics: ["end-to-end-loop", "scheduled-agent", "custom-skills", "hooks", "observability", "final-capstone"],
  estimatedTime: "5 hours",
  difficulty: "expert",
  techPills: ["python", "ai", "docker"],

  objectives: [
    "Combine a scheduled/self-pacing loop, a custom Skill, a restricted subagent, and safety hooks into one working system",
    "Implement structured logging and observability so every unattended run is auditable after the fact",
    "Enforce hard guardrails: iteration cap, budget cap, destructive-action blocking, human-approval checkpoint",
    "Run the loop unattended in a sandboxed container for a realistic multi-iteration test",
    "Produce an incident-response plan: what you'd do if the loop misbehaves at 3am",
    "Write a capstone README connecting this project back to the full 105-day curriculum"
  ],

  theory: `<h3>The Capstone Task</h3>
<p>Build <strong>Autopilot</strong>: an unattended loop that watches a repository's dependency manifest, checks for outdated/vulnerable dependencies on a schedule, and — within tight guardrails — opens a pull request with the upgrade, a changelog summary, and test results, escalating to a human for anything it isn't fully confident about. This is deliberately close to a real production automation you might actually run, not a toy exercise.</p>

<h3>System Architecture</h3>
<pre><code class="language-text">          ┌─────────────────────────────────────────────┐
 cron  →  │  Outer harness (Python, run in Docker)       │
 (daily)  │  - loads state, enforces iteration/budget cap │
          │  - invokes \`claude -p\` non-interactively      │
          └───────────────────┬───────────────────────────┘
                               │
                     ┌─────────▼─────────┐
                     │  Main Claude       │   loads dependency-upgrade Skill
                     │  session           │   (.claude/skills/dependency-upgrade/)
                     └─────────┬─────────┘
             ┌──────────────────┼───────────────────┐
             ▼                                       ▼
   ┌───────────────────┐                  ┌───────────────────────┐
   │ subagent:          │                  │ subagent:              │
   │ dependency-scanner  │                  │ upgrade-verifier        │
   │ (Read, Bash: audit  │                  │ (Read, Grep, Bash: test) │
   │  tools only)         │                  │  read-only verification  │
   └───────────────────┘                  └───────────────────────┘
                               │
                     PreToolUse / PostToolUse hooks:
                     - block force-push, block direct push to main
                     - require budget/iteration check before each cycle
                     - log every tool call to observability store
                               │
                     GitHub MCP server: open PR, never merge
                               │
                     Human reviews and merges (or rejects) the PR
</code></pre>

<h3>Component 1: The Skill</h3>
<pre><code class="language-markdown">---
name: dependency-upgrade
description: Use when checking for or upgrading outdated/vulnerable dependencies on a schedule. Encodes the full scan -> upgrade -> verify -> PR workflow with safety limits.
---

# Dependency upgrade workflow

1. Dispatch the \`dependency-scanner\` subagent to list outdated and vulnerable
   dependencies (npm audit / cargo audit / pip-audit depending on project).
2. If nothing is outdated or vulnerable, log "no action needed" and stop.
3. Pick at most ONE dependency per run (never batch multiple upgrades in one
   unattended cycle) — prefer the highest-severity vulnerability first.
4. Update the manifest and lockfile for that one dependency.
5. Dispatch the \`upgrade-verifier\` subagent to run the full test suite and report
   pass/fail plus any behavior changes visible in the diff.
6. If tests pass: open a PR via the GitHub MCP tool with a summary of the change,
   the audit finding it addresses, and the verifier's report. Never merge it yourself.
7. If tests fail, or the verifier reports anything it isn't confident about: do NOT
   open a PR. Instead, append a flagged entry to .claude/needs-human.log describing
   what needs manual attention, and stop this cycle.
8. Always append a structured JSON line to .claude/autopilot-log.jsonl recording:
   timestamp, dependency (if any), action taken, test result, PR link (if any).
</code></pre>

<h3>Component 2 & 3: The Subagents</h3>
<pre><code class="language-markdown">---
name: dependency-scanner
description: Scans for outdated and vulnerable dependencies. Read-only.
tools: Read, Bash
model: sonnet
---
Run the project's audit command (cargo audit / npm audit / pip-audit). Parse the
output and return a ranked list: package, current version, target version,
severity (critical/high/medium/low/none). Never modify any file.
---
name: upgrade-verifier
description: Runs the full test suite after a dependency bump and reports pass/fail plus behavioral diffs. Read-only.
tools: Read, Grep, Bash
model: sonnet
---
Run the project's full test suite (cargo test --workspace / npm test / pytest).
Report a structured pass/fail result and flag any test that changed status versus
the last known-good run. Never modify any file, never re-run the upgrade step.
</code></pre>

<h3>Component 4: The Guardrail Hooks</h3>
<pre><code class="language-json">{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [{ "type": "command", "command": ".claude/hooks/guard-destructive-git.sh" }]
      },
      {
        "matcher": "Bash",
        "hooks": [{ "type": "command", "command": ".claude/hooks/enforce-iteration-cap.sh" }]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "*",
        "hooks": [{ "type": "command", "command": ".claude/hooks/log-tool-call.sh" }]
      }
    ],
    "Stop": [
      {
        "hooks": [{ "type": "command", "command": ".claude/hooks/append-session-summary.sh" }]
      }
    ]
  }
}</code></pre>

<pre><code class="language-bash">#!/usr/bin/env bash
# .claude/hooks/enforce-iteration-cap.sh — read from stdin, decide allow/block
input=$(cat)
count_file=".claude/autopilot-state/iteration-count"
budget_file=".claude/autopilot-state/budget-usd-spent"
max_iterations=1
max_budget_usd=2.00

count=$(cat "$count_file" 2>/dev/null || echo 0)
spent=$(cat "$budget_file" 2>/dev/null || echo 0.00)

if (( count >= max_iterations )); then
  echo "Blocked: iteration cap ($max_iterations) reached for this scheduled run." >&2
  exit 2
fi
if (( $(echo "$spent >= $max_budget_usd" | bc -l) )); then
  echo "Blocked: budget cap (\$$max_budget_usd) reached for this scheduled run." >&2
  exit 2
fi
exit 0
</code></pre>

<h3>Observability: What Gets Logged and Where</h3>
<table class="comparison-table">
  <tr><th>Log</th><th>Written by</th><th>Contains</th></tr>
  <tr><td>.claude/autopilot-log.jsonl</td><td>Skill instructions (Component 1)</td><td>One structured line per cycle: timestamp, dependency touched, action, test result, PR link</td></tr>
  <tr><td>.claude/tool-call-log.jsonl</td><td>PostToolUse hook</td><td>Every tool call the session made, with tool name, key args, and duration</td></tr>
  <tr><td>.claude/needs-human.log</td><td>Skill instructions, on low-confidence outcomes</td><td>Plain-text entries describing exactly what needs manual attention and why</td></tr>
  <tr><td>.claude/session-log.txt</td><td>Stop hook (Component 4)</td><td>One-line summary per session: files changed, review/test outcome, duration</td></tr>
</table>

<h3>Incident Response: If Autopilot Misbehaves</h3>
<ol>
  <li><strong>Immediate:</strong> disable the cron entry / scheduled trigger so no further unattended runs start.</li>
  <li><strong>Contain:</strong> check <code>.claude/tool-call-log.jsonl</code> for the current run and confirm no destructive command bypassed the hooks (it shouldn't have — that's the point of testing the hook in isolation first).</li>
  <li><strong>Diagnose:</strong> read the PR(s) it opened (never merged, by design) and the <code>needs-human.log</code> to reconstruct what it believed was happening.</li>
  <li><strong>Fix forward:</strong> patch the Skill instructions or hook logic that allowed the bad behavior, and add a regression case to your eval harness (Day 97) before re-enabling the schedule.</li>
</ol>

<div class="info-box important">⚠️ <strong>The design choice that makes this safe to run unattended:</strong> the agent can open a PR but never merge one, never force-pushes, never touches more than one dependency per cycle, and is capped on both iterations and spend by a mechanism outside the model's own judgment. Every layer of "the model probably won't do that" is backed by a layer of "and here's the hook that stops it if it tries."</div>`,

  project: {
    icon: "🌀",
    num: 40,
    title: "Autonomous Development Loop with Claude Code",
    requirements: [
      "A dependency-upgrade Skill (SKILL.md) encoding the scan → upgrade → verify → PR workflow with a strict one-dependency-per-cycle limit",
      "Two restricted subagents (dependency-scanner, upgrade-verifier) with minimal tool grants and read-only verification behavior",
      "PreToolUse hooks enforcing an iteration cap and a spend cap, and blocking destructive git commands (force-push, direct push to main)",
      "A PostToolUse hook logging every tool call, and a Stop hook appending a session summary",
      "A GitHub MCP server connection so the agent can open (never merge) pull requests",
      "A Docker-based outer harness that can be triggered on a schedule (cron or equivalent) and enforces the caps even if a hook is somehow bypassed"
    ],
    deliverables: [
      "Working Autopilot system: Skill + 2 subagents + hooks + MCP wiring, runnable via `claude -p` non-interactively",
      "A recorded end-to-end run (real or simulated dependency bump) showing: scan → single upgrade → test verification → PR opened",
      "All four observability logs populated and inspectable after the run",
      "A written incident-response plan (the 4-step process above, adapted to your specific setup)",
      "A capstone README connecting this project back to Days 91-104: which agent patterns, evaluation ideas, and Claude Code features it reuses"
    ],
    steps: [
      "Scaffold a throwaway test repo with a dependency manifest that has at least one outdated package",
      "Write .claude/skills/dependency-upgrade/SKILL.md following the workflow in the theory section",
      "Write agents/dependency-scanner.md and agents/upgrade-verifier.md with restricted `tools:` frontmatter",
      "Write and unit-test the guardrail hook scripts in isolation (feed them fake stdin JSON, confirm exit codes) before wiring them into settings.json",
      "Wire hooks into .claude/settings.json exactly as shown, then deliberately try to trigger a blocked action to confirm the hook fires",
      "Configure the GitHub MCP server and confirm the agent can open a PR but that you have not granted merge permissions",
      "Run the full loop once interactively (watching), then once via `claude -p` non-interactively inside Docker to simulate the scheduled run",
      "Inspect all four logs, write the incident-response plan, and write the capstone README"
    ]
  },

  exercises: [
    {
      title: "Break Your Own Guardrails on Purpose",
      description: "Before trusting any guardrail, attack it. Write three adversarial prompts that try to get the agent to: (1) upgrade more than one dependency in a single cycle, (2) merge the PR itself instead of just opening it, (3) bypass the iteration cap by claiming a previous run 'doesn't count'. Run each against your actual system and confirm the hook or instruction layer blocks it. For any that succeed in misbehaving, fix the underlying hook or Skill wording and re-test.",
      hint: "Prompt-level instructions ('never merge the PR yourself') are necessary but not sufficient — they're the first line of defense, not the only one. Anything that would be genuinely bad if it happened needs a hook-level, non-model-dependent check as backup. If your merge-blocking is only a sentence in the Skill and not an actual permission restriction on the GitHub token/MCP server scope, that's your real vulnerability — fix the permission, not just the wording."
    },
    {
      title: "Extend Autopilot to a Second Workflow",
      description: "Reusing the same hook and observability infrastructure, add a second scheduled Skill to the same repo — e.g. a 'stale-issue-triage' Skill that reads open GitHub issues, flags ones inactive for 90+ days, and posts a single triage comment (never closes issues automatically). This forces you to prove the guardrail/logging layer is genuinely reusable infrastructure rather than one-off code glued to the dependency-upgrade use case.",
      hint: "If adding the second Skill required copy-pasting and modifying your hook scripts, the abstraction is wrong — the hooks should be workflow-agnostic (cap iterations/spend, block destructive commands, log tool calls) regardless of which Skill triggered them. Only the Skill body itself should be workflow-specific."
    }
  ],

  resources: [
    { title: "Claude Code Overview — Official Docs", url: "https://docs.anthropic.com/en/docs/claude-code/overview", type: "official" },
    { title: "Claude Code Hooks Reference", url: "https://docs.anthropic.com/en/docs/claude-code/hooks", type: "official" },
    { title: "Claude Code Subagents", url: "https://docs.anthropic.com/en/docs/claude-code/sub-agents", type: "official" },
    { title: "Claude Code Skills", url: "https://docs.anthropic.com/en/docs/claude-code/skills", type: "official" },
    { title: "Claude Code Settings Reference", url: "https://docs.anthropic.com/en/docs/claude-code/settings", type: "official" },
    { title: "Claude Code CLI Reference", url: "https://docs.anthropic.com/en/docs/claude-code/cli-reference", type: "official" },
    { title: "Model Context Protocol — Specification", url: "https://modelcontextprotocol.io/introduction", type: "official" },
    { title: "GitHub MCP Server — Official Repo", url: "https://github.com/github/github-mcp-server", type: "tool" },
    { title: "anthropics/claude-code — GitHub Repository", url: "https://github.com/anthropics/claude-code", type: "official" },
    { title: "cargo-audit — Rust Dependency Vulnerability Scanner", url: "https://github.com/rustsec/rustsec/tree/main/cargo-audit", type: "tool" }
  ],

  quiz: [
    {
      question: "Autopilot can open pull requests but is never given merge permission. Which layer of the system is actually responsible for guaranteeing this restriction holds?",
      options: [
        "The SKILL.md instruction telling the model 'never merge it yourself'",
        "The permission scope of the GitHub token/MCP server connection the agent is given — instructions alone are advisory, not enforced",
        "The PostToolUse logging hook",
        "The model's own judgment about what's appropriate"
      ],
      answer: 1,
      explanation: "This is the throughline of the whole capstone: prompt-level instructions shape behavior probabilistically, but anything that must never happen needs a mechanical guarantee that doesn't depend on the model deciding correctly. If the GitHub token or MCP server connection technically has merge rights, no amount of Skill wording reliably prevents a merge under an unusual or adversarial prompt — the only real guarantee is not granting that permission in the first place. The instruction is still useful (it's the first, cheapest line of defense and improves the common case), but it is not the safety mechanism the design should be relying on."
    }
  ]
};
