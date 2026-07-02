// ═══════════════════════════════════════════════════════════════
// DAY 103 — PROJECT 39: Build a Custom Claude Code Skill & Subagent Workflow
// Phase 10, Week 21 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 103, phase: 10, week: 21,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 39: Build a Custom Claude Code Skill & Subagent Workflow",
  shortTitle: "Custom Skill & Subagent",
  description: "Author a complete custom Skill for a real workflow (e.g. code review or test scaffolding), pair it with a purpose-built subagent, and add hooks that enforce your team's conventions automatically.",
  topics: ["skill-authoring", "subagent-design", "hook-scripting", "workflow-automation", "team-conventions"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Design and author a complete SKILL.md that encodes a real, repeatable workflow for your project",
    "Design and author a restricted-tool subagent that pairs with the Skill and does the verification/review half of the workflow",
    "Wire up at least one PreToolUse and one PostToolUse hook that enforces a convention deterministically",
    "Configure settings.json permissions so the whole workflow runs with minimal prompting but no dangerous defaults",
    "Test the end-to-end workflow: trigger the Skill naturally, confirm the subagent is dispatched, confirm the hooks fire",
    "Write a short README documenting the workflow for a teammate who has never seen it"
  ],

  theory: `<h3>The Workflow You're Building</h3>
<p>This project combines everything from Days 101-102 into one working pipeline: a <strong>code-review Skill</strong> that teaches Claude your project's review checklist, paired with a <strong>review-subagent</strong> that does the actual read-only inspection in an isolated context, plus <strong>hooks</strong> that mechanically enforce two of the checklist's rules so they can never be skipped by mistake.</p>

<h3>Architecture</h3>
<pre><code class="language-text">Developer: "review my changes before I commit"
        |
[Main Claude session reads SKILL.md description, matches intent]
        |
[Skill body loaded] -- tells main agent to dispatch the reviewer subagent
        |
[Subagent: code-reviewer] -- Read/Grep/Bash(git diff) only, no Edit
        |                     runs the checklist from the Skill against \`git diff\`
        |
[Subagent returns structured findings to main session]
        |
[Main session summarizes findings for the developer]

Meanwhile, on every Edit/Write during the session:
[PostToolUse hook] -- auto-formats the file
[PreToolUse hook]  -- blocks any Bash "git commit" until a REVIEW_OK marker exists
</code></pre>

<h3>Why This Combination, Not Just a Prompt</h3>
<p>You could ask "please review my diff" in plain chat every time, but that has three failure modes this project design closes: (1) the checklist drifts because it lives only in your memory, not a file — a Skill fixes that; (2) the review pass reads a lot of file content that doesn't need to pollute your main coding session — a subagent with its own context fixes that; (3) a developer (or the model) might just skip review and commit anyway — a hook that blocks <code>git commit</code> until review has run fixes that deterministically.</p>

<h3>Component 1: The Skill</h3>
<pre><code class="language-markdown">---
name: pre-commit-review
description: Use when the user asks to review changes, review a diff, or wants to commit and hasn't reviewed yet. Encodes this project's code review checklist and dispatches the code-reviewer subagent.
---

# Pre-commit review workflow

1. Run \`git diff --staged\` (or \`git diff\` if nothing is staged) to see what changed.
2. Dispatch the \`code-reviewer\` subagent with the diff and ask it to check against
   this project's checklist:
   - No \`unwrap()\`/\`expect()\` outside tests
   - No new public function without a doc comment
   - No TODO comments without an associated issue link
   - Error paths return \`Result\`, not panics
   - New code has at least one corresponding test
3. Relay the subagent's findings to the user verbatim, grouped by severity
   (blocking / suggestion).
4. If there are zero blocking findings, create a file \`.claude/.review_ok\` with the
   current commit hash of HEAD, so the pre-commit hook allows the commit to proceed.
5. If there are blocking findings, do not create that file, and tell the user what
   must be fixed first.
</code></pre>

<h3>Component 2: The Subagent</h3>
<pre><code class="language-markdown">---
name: code-reviewer
description: Reviews a git diff against the project's code review checklist. Read-only — never edits files. Invoked by the pre-commit-review skill or directly by name.
tools: Read, Grep, Bash
model: sonnet
---

You are a strict but fair code reviewer. You receive a diff and a checklist.
For each checklist item, quote the specific line(s) that violate it, or state
"pass" if none. Classify every finding as BLOCKING (must fix before commit) or
SUGGESTION (nice to have). Never suggest edits yourself — describe what's wrong
and let the main session or the developer make the change. Be concise: one line
per finding, no restating the whole diff.
</code></pre>

<h3>Component 3: The Hooks</h3>
<pre><code class="language-bash">#!/usr/bin/env bash
# .claude/hooks/require-review.sh — PreToolUse, matcher: Bash
input=$(cat)
command=$(echo "$input" | jq -r '.tool_input.command // empty')

if [[ "$command" == *"git commit"* ]]; then
  marker=".claude/.review_ok"
  head_hash=$(git rev-parse HEAD 2>/dev/null)
  if [[ ! -f "$marker" ]] || [[ "$(cat "$marker")" != "$head_hash" ]]; then
    echo "Blocked: run the pre-commit-review skill first (no up-to-date .claude/.review_ok marker found)." >&2
    exit 2
  fi
fi
exit 0
</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# .claude/hooks/auto-format.sh — PostToolUse, matcher: Edit|Write
input=$(cat)
file=$(echo "$input" | jq -r '.tool_input.file_path // empty')
case "$file" in
  *.rs) rustfmt "$file" 2>/dev/null ;;
  *.py) black -q "$file" 2>/dev/null ;;
esac
exit 0
</code></pre>
<pre><code class="language-json">{
  "hooks": {
    "PreToolUse": [
      { "matcher": "Bash", "hooks": [{ "type": "command", "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/require-review.sh" }] }
    ],
    "PostToolUse": [
      { "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/auto-format.sh" }] }
    ]
  },
  "permissions": {
    "allow": ["Bash(git diff:*)", "Bash(git status)", "Read(*)", "Grep(*)"],
    "ask": ["Bash(git commit:*)"]
  }
}
</code></pre>

<h3>Grading Rubric — What "Done" Looks Like</h3>
<table class="comparison-table">
  <tr><th>Check</th><th>Pass condition</th></tr>
  <tr><td>Skill activation</td><td>Saying "review my changes" in a fresh session loads the Skill without you naming it explicitly</td></tr>
  <tr><td>Subagent isolation</td><td>The reviewer subagent's tool list genuinely excludes Edit/Write — verify with <code>/agents</code></td></tr>
  <tr><td>Hook enforcement</td><td>Attempting <code>git commit</code> before the review marker exists is blocked with a clear message</td></tr>
  <tr><td>Hook does not over-block</td><td>After a clean review, the same commit succeeds without manual marker editing</td></tr>
  <tr><td>Formatting hook</td><td>An intentionally misformatted file is auto-corrected immediately after Claude edits it</td></tr>
</table>`,

  project: {
    icon: "🛠️",
    num: 39,
    title: "Build a Custom Claude Code Skill & Subagent Workflow",
    requirements: [
      "SKILL.md at .claude/skills/pre-commit-review/SKILL.md with a specific, action-oriented description and a concrete checklist",
      "Subagent at .claude/agents/code-reviewer.md restricted to Read/Grep/Bash, never Edit or Write",
      "A PreToolUse hook script that blocks `git commit` unless a review marker matching current HEAD exists",
      "A PostToolUse hook script that auto-formats any file Claude edits",
      "settings.json wiring both hooks and sensible allow/ask permission rules",
      "A short README.md (in .claude/) documenting the workflow for a new teammate"
    ],
    deliverables: [
      "Working Skill that activates from natural language without explicit naming",
      "Working subagent verified read-only via /agents and a manual test",
      "Demonstration that git commit is blocked pre-review and succeeds post-review",
      "Demonstration that the formatter hook fires on an Edit",
      "README.md explaining the architecture and how to extend the checklist"
    ],
    steps: [
      "Scaffold directories: .claude/skills/pre-commit-review/, .claude/agents/, .claude/hooks/",
      "Write SKILL.md with frontmatter (name, description) and the numbered checklist workflow",
      "Write agents/code-reviewer.md with restricted `tools:` frontmatter and a strict review persona",
      "Write hooks/require-review.sh and hooks/auto-format.sh, chmod +x both",
      "Wire both hooks and permission allow/ask rules into .claude/settings.json",
      "Test: in a fresh session, make a small change, say 'review my changes', confirm the Skill and subagent both fire",
      "Test: attempt git commit before review completes and confirm the hook blocks it with a clear message",
      "Test: complete the review, confirm the marker file is created, and confirm git commit now succeeds",
      "Test: make an intentionally misformatted edit and confirm the PostToolUse hook corrects it",
      "Write .claude/README.md documenting the workflow, then commit everything except any local secrets"
    ]
  },

  exercises: [
    {
      title: "Extend the checklist with a project-specific rule",
      description: "Add one more checklist item to SKILL.md that's specific to a real convention in one of your own repos (e.g. 'every new Axum route must have an integration test in api/tests/'). Update the code-reviewer subagent's persona if needed so it knows how to check that rule, and verify it actually flags a violation you introduce on purpose.",
      hint: "Keep the new rule checkable from a diff alone — 'has a corresponding test file' is checkable by grepping for the test file's existence; 'is well-designed' is not checkable and will produce inconsistent subagent output."
    },
    {
      title: "Add a Stop hook for session-end logging",
      description: "Add a `Stop` hook that appends a one-line summary (timestamp, files changed count, whether review passed) to a `.claude/session-log.txt` whenever a session ends. This previews the observability piece you'll need for Day 105's capstone.",
      hint: "The Stop hook receives the full transcript path in its input JSON; you can grep it for tool_use entries to count files touched without re-running anything."
    }
  ],

  resources: [
    { title: "Claude Code Skills — Official Docs", url: "https://docs.claude.com/en/docs/claude-code/skills", type: "official" },
    { title: "Claude Code Subagents — Official Docs", url: "https://docs.claude.com/en/docs/claude-code/sub-agents", type: "official" },
    { title: "Claude Code Hooks Reference", url: "https://docs.claude.com/en/docs/claude-code/hooks", type: "official" },
    { title: "Claude Code Hooks Guide", url: "https://docs.claude.com/en/docs/claude-code/hooks-guide", type: "official" },
    { title: "Claude Code Settings & Permissions", url: "https://docs.claude.com/en/docs/claude-code/settings", type: "official" },
    { title: "Claude Code Common Workflows", url: "https://docs.claude.com/en/docs/claude-code/common-workflows", type: "official" },
    { title: "Equipping Agents for the Real World with Agent Skills — Anthropic Engineering Blog", url: "https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills", type: "article" },
    { title: "Claude Code Best Practices for Agentic Coding — Anthropic Engineering Blog", url: "https://www.anthropic.com/engineering/claude-code-best-practices", type: "article" },
    { title: "anthropics/claude-code — GitHub Repository", url: "https://github.com/anthropics/claude-code", type: "official" },
    { title: "Anthropic Cookbook — Claude Code & Agent Recipes", url: "https://github.com/anthropics/anthropic-cookbook", type: "official" }
  ],

  quiz: [
    {
      question: "In this project's design, why does the review checklist enforcement rely on a hook (blocking `git commit` without a marker file) rather than trusting the Skill's instructions alone?",
      options: [
        "Hooks run faster than Skills, which is the only reason",
        "Skills only influence the model's behavior through judgment; a developer or a confused model could still run `git commit` directly, so a hook gives a deterministic backstop that holds regardless of what the model decides to do",
        "Skills cannot be used together with hooks in the same project",
        "The marker file is required by the Claude Code CLI itself, not a design choice"
      ],
      answer: 1,
      explanation: "The Skill is what makes the review happen the easy, well-guided way — but it's still just an instruction the model follows. The hook is what makes skipping review actually impossible, because it inspects the real Bash command being run and blocks it structurally, independent of whether the model 'remembered' to follow the Skill's process."
    }
  ]
};
