// ═══════════════════════════════════════════════════════════════
// DAY 101 — Claude Code Fundamentals: CLI, Subagents, Tools & the Permission Model
// Phase 10, Week 21 | Monday | 3 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 101, phase: 10, week: 21,
  weekday: "Monday",
  type: "lesson",
  title: "Claude Code Fundamentals: CLI, Subagents, Tools & the Permission Model",
  shortTitle: "Claude Code Fundamentals",
  description: "Set up and master Claude Code as a daily agentic coding driver: the CLI workflow, subagents, the tool permission model, plan mode, context/compaction behaviour, and effective CLAUDE.md files.",
  topics: ["claude-code-cli", "subagents", "tool-permissions", "plan-mode", "context-management", "claude-md"],
  estimatedTime: "3 hours",
  difficulty: "intermediate",
  techPills: ["python", "ai"],

  objectives: [
    "Install and run the Claude Code CLI, and navigate its REPL, flags, and slash commands",
    "Understand the permission model: default mode, plan mode, auto-accept edits, and full bypass — and when to use each",
    "Understand why subagents exist: context isolation, parallelism, and specialised tool access",
    "Invoke subagents explicitly (Agent tool / Task) and implicitly (proactive dispatch from descriptions)",
    "Explain how context windows fill up and how automatic compaction/summarisation preserves continuity",
    "Write an effective CLAUDE.md file that encodes project conventions, commands, and guardrails"
  ],

  theory: `<h3>What Claude Code Is</h3>
<p>Claude Code is Anthropic's agentic coding CLI: it runs in your terminal (or IDE integration), reads and edits files, runs shell commands, searches your codebase, and drives multi-step engineering tasks — all under a permission system you control. Unlike a chat window, it operates in a loop: read context, decide on a tool call, execute it, observe the result, decide the next step, and repeat until the task is done or it needs your input.</p>

<h3>Installing and Starting the CLI</h3>
<pre><code class="language-bash"># Install (npm-distributed binary)
npm install -g @anthropic-ai/claude-code

# Launch inside a project directory
cd my-project
claude

# One-shot, non-interactive invocation (useful in CI or scripts)
claude -p "Run the test suite and summarize failures"

# Resume the most recent conversation in this directory
claude --continue

# Pick a specific past session to resume
claude --resume

# Override the model for this session
claude --model claude-opus-4-6
</code></pre>

<p>Once inside the REPL, everything you type is either a natural-language instruction or a slash command. Slash commands are namespaced, discoverable utilities:</p>
<pre><code class="language-text">/help          — list available commands
/init          — scaffold a CLAUDE.md by scanning the repo
/agents        — list, create, or edit subagents
/permissions   — view and edit the permission rules for this project
/model         — switch the active model
/compact       — manually trigger context compaction with an optional focus
/clear         — start a fresh conversation, discarding context
/cost          — show token usage and spend for the session
/review        — review a PR or diff
</code></pre>

<h3>The Permission Model</h3>
<p>Claude Code never silently mutates your filesystem or runs commands you haven't sanctioned. Every tool call — file edit, bash command, MCP tool — passes through a permission check first. There are four practical modes you'll live in day to day:</p>

<table class="comparison-table">
  <tr><th>Mode</th><th>Behaviour</th><th>When to use it</th></tr>
  <tr><td><strong>Default (per-call prompt)</strong></td><td>Every new tool/command asks for approval the first time; you can choose "always allow" to remember the decision</td><td>Everyday work on a codebase you care about — the safest default</td></tr>
  <tr><td><strong>Plan mode</strong></td><td>Claude is restricted to read-only tools (Read, Grep, Glob, WebFetch); it must present a written plan before any edit or command runs</td><td>Exploring an unfamiliar codebase, or any change risky/large enough that you want to review the approach before code moves</td></tr>
  <tr><td><strong>Auto-accept edits</strong></td><td>File edits are applied without a prompt, but shell commands and other higher-risk tools still ask</td><td>Rapid iteration on a feature you're actively watching and can \`git diff\`/revert easily</td></tr>
  <tr><td><strong>Bypass permissions</strong></td><td>All tool calls execute without prompting, including shell commands</td><td>Sandboxed/ephemeral environments (containers, disposable VMs, CI) — never your primary machine with real credentials</td></tr>
</table>

<p>Permission decisions are persisted per project in <code>.claude/settings.json</code> (or <code>settings.local.json</code> for personal, gitignored overrides), as allow/deny/ask rules keyed on tool name and, for Bash, a command prefix:</p>
<pre><code class="language-json">{
  "permissions": {
    "allow": [
      "Bash(npm run test:*)",
      "Bash(git status)",
      "Bash(git diff:*)",
      "Read(*)"
    ],
    "deny": [
      "Bash(git push:*)",
      "Bash(rm -rf:*)"
    ],
    "ask": [
      "Bash(git commit:*)"
    ]
  }
}
</code></pre>
<p>Toggle modes at runtime with <strong>Shift+Tab</strong> (cycles: default → auto-accept edits → plan mode) or explicitly via <code>/permissions</code>.</p>

<h3>Why Subagents Exist</h3>
<p>A subagent is a separate Claude instance, spawned by the main session, that runs its own tool loop against its <em>own</em> context window and reports back a single summary message. Three concrete reasons to reach for one:</p>
<ul>
  <li><strong>Context isolation.</strong> A large exploratory search ("find every place this API is called") can burn tens of thousands of tokens of file contents. Doing that in a subagent means only the final answer — not the raw grep output — lands in your main conversation's context.</li>
  <li><strong>Specialised tool access.</strong> A subagent definition can restrict which tools it's allowed to use (e.g. a "reviewer" agent that only gets Read/Grep, never Edit/Bash), which is a hard safety boundary, not just a suggestion.</li>
  <li><strong>Parallelism.</strong> The main agent can dispatch several independent subagents at once (e.g. "run the linter agent and the test-runner agent together") and only pay the latency of the slowest one.</li>
</ul>

<p>Subagents are defined as Markdown files with YAML frontmatter, stored in <code>.claude/agents/</code> (project-level) or <code>~/.claude/agents/</code> (user-level):</p>
<pre><code class="language-markdown">---
name: test-runner
description: Runs the test suite and summarizes failures. Use proactively after any code change that touches src/ or tests/.
tools: Bash, Read, Grep
model: sonnet
---

You are a focused test-running subagent. When invoked:
1. Run \`npm test\` (or the project's configured test command).
2. If tests fail, read the failing test file and the source it exercises.
3. Report: which tests failed, the most likely root cause, and a suggested fix — but do not edit files yourself.
</code></pre>
<p>The main agent invokes subagents two ways: <strong>explicitly</strong>, when you type "use the test-runner subagent to check this", and <strong>proactively</strong>, when the main model reads the subagent's <code>description</code> field and decides on its own that the current task matches — this is why writing a clear, action-oriented <code>description</code> matters as much as the prompt body.</p>

<h3>Context Windows, Compaction, and Continuity</h3>
<p>Every message, tool call, and tool result consumes tokens from a finite context window. Claude Code tracks usage and, as the window fills, automatically <strong>compacts</strong>: it summarizes the earlier conversation into a compact digest (decisions made, files touched, open threads) and replaces the verbose history with that digest, freeing room to keep working without you losing the thread. You can trigger this manually and steer what's kept:</p>
<pre><code class="language-bash"># Let Claude choose what's important to retain
/compact

# Bias the summary toward what matters right now
/compact focus on the auth refactor; drop the earlier CSS experiments
</code></pre>
<p>Practical implication: long sessions are fine, but if you notice repeated re-reading of the same files or slower responses, that's a signal a manual <code>/compact</code> or a fresh <code>/clear</code> (for a genuinely new task) will help more than pushing forward.</p>

<h3>CLAUDE.md: Project Memory</h3>
<p>CLAUDE.md is a plain Markdown file at the repo root (with optional nested CLAUDE.md files in subdirectories for local overrides) that Claude Code reads at the start of every session in that project. It is the single highest-leverage artifact for making an agent behave like a team member instead of a stranger: build commands, code style, testing conventions, and things never to do.</p>
<pre><code class="language-markdown"># CLAUDE.md

## Project
Rust workspace implementing a local-first vector search engine.
Crates: \`core\` (index + query engine), \`api\` (Axum HTTP server), \`cli\`.

## Commands
- Build: \`cargo build --workspace\`
- Test: \`cargo test --workspace\`
- Lint: \`cargo clippy --workspace -- -D warnings\`
- Format: \`cargo fmt --all\` (run before every commit)
- Run the API locally: \`cargo run -p api -- --port 8080\`

## Conventions
- No \`unwrap()\` or \`expect()\` outside \`tests/\` — propagate errors with \`thiserror\`.
- All public functions in \`core\` need a doc comment with a runnable example.
- New HTTP routes go in \`api/src/routes/\`, one file per resource, and must have an
  integration test in \`api/tests/\`.

## Guardrails
- Never run \`git push\` — open a PR description for the user to push manually.
- Never modify \`migrations/\` files that have already been merged to main; add a new
  migration instead.
- Ask before adding a new external crate dependency; prefer std or existing deps.

## Useful context
- The query planner design is documented in \`docs/query-planner.md\` — read it before
  touching \`core/src/planner.rs\`.
</code></pre>
<p>Generate a first draft automatically with <code>/init</code>, which scans the repo (package manifests, existing docs, directory structure) and proposes commands and conventions — then hand-edit it, since the parts only a human knows (guardrails, "why", team norms) are the parts worth the most.</p>

<h3>Putting It Together: A Typical Session</h3>
<table class="comparison-table">
  <tr><th>Step</th><th>What happens</th></tr>
  <tr><td>1. Start</td><td>CLAUDE.md and any nested CLAUDE.md files are loaded into context automatically</td></tr>
  <tr><td>2. Ask</td><td>You describe the task in natural language; for anything nontrivial, ask for plan mode first</td></tr>
  <tr><td>3. Plan</td><td>Claude reads relevant files (Read/Grep/Glob), proposes a plan, and waits for approval</td></tr>
  <tr><td>4. Execute</td><td>Claude edits files and runs commands, each gated by your permission rules</td></tr>
  <tr><td>5. Delegate</td><td>Large or parallel sub-tasks (search, test running, review) get dispatched to subagents</td></tr>
  <tr><td>6. Verify</td><td>Claude runs the test/build command and reports results before declaring done</td></tr>
  <tr><td>7. Compact</td><td>As context fills across a long session, automatic or manual compaction keeps things responsive</td></tr>
</table>`,

  exercises: [
    {
      title: "Author a real CLAUDE.md for one of your own repos",
      description: "Pick any repo you've worked on this course (or your capstone project). Run `/init` to get a first draft, then hand-edit it: add the exact build/test/lint commands, at least 3 concrete conventions specific to that codebase, and at least 2 explicit guardrails ('never do X'). Commit the file and, in your next Claude Code session in that repo, verify the model actually follows one of your conventions unprompted.",
      hint: "The best test of a CLAUDE.md is behavioral: ask for a small change and see if Claude runs your exact test command without being told, and whether it respects a guardrail like 'never edit migrations/'. If it doesn't, the instruction was probably too vague or buried too deep in the file — guardrails near the top get followed more reliably."
    },
    {
      title: "Compare permission modes on the same task",
      description: "Pick a small refactor (e.g. rename a function used in 5+ places). Run it three times in three fresh sessions: once in default mode (approving each step), once in plan mode, once with auto-accept edits on. Note how many prompts you saw, how long each took, and whether the auto-accept run did anything you'd have wanted to stop.",
      hint: "Plan mode should produce a written plan before any file changes — check whether the plan was actually followed exactly, or whether Claude deviated once execution started. That gap (if any) tells you how much you can trust plan mode for the riskier changes in your own codebase."
    }
  ],

  resources: [
    { title: "Claude Code Overview — Official Docs", url: "https://docs.claude.com/en/docs/claude-code/overview", type: "official" },
    { title: "Claude Code Quickstart", url: "https://docs.claude.com/en/docs/claude-code/quickstart", type: "official" },
    { title: "Claude Code CLI Reference", url: "https://docs.claude.com/en/docs/claude-code/cli-reference", type: "official" },
    { title: "Claude Code Settings & Permissions", url: "https://docs.claude.com/en/docs/claude-code/settings", type: "official" },
    { title: "Claude Code Subagents", url: "https://docs.claude.com/en/docs/claude-code/sub-agents", type: "official" },
    { title: "Claude Code Memory (CLAUDE.md)", url: "https://docs.claude.com/en/docs/claude-code/memory", type: "official" },
    { title: "Claude Code Common Workflows", url: "https://docs.claude.com/en/docs/claude-code/common-workflows", type: "official" },
    { title: "anthropics/claude-code — GitHub Repository", url: "https://github.com/anthropics/claude-code", type: "official" },
    { title: "Claude Code Best Practices for Agentic Coding — Anthropic Engineering Blog", url: "https://www.anthropic.com/engineering/claude-code-best-practices", type: "article" },
    { title: "Anthropic Cookbook — Claude Code & Agent Recipes", url: "https://github.com/anthropics/anthropic-cookbook", type: "official" }
  ],

  quiz: [
    {
      question: "You're about to let Claude Code do a large, risky refactor across 20 files in a codebase you know well but haven't reviewed the exact approach for. Which mode should you start in, and why?",
      options: [
        "Bypass permissions mode, so it moves fast and you review the whole diff at the end",
        "Plan mode, so Claude proposes and you approve the approach in writing before any file changes happen",
        "Auto-accept edits, since file edits are reversible with git anyway",
        "It doesn't matter — all modes produce identical results, just with different prompt frequency"
      ],
      answer: 1,
      explanation: "Plan mode restricts Claude to read-only tools until it has presented a plan you can review and approve. For a large, risky, multi-file refactor, catching a flawed approach before 20 files are touched is far cheaper than reviewing (and potentially reverting) a large diff after the fact. Bypass mode is appropriate for disposable/sandboxed environments, not a codebase you care about; auto-accept still risks a bad approach being fully executed before you notice."
    },
    {
      question: "A subagent's `description` field in its frontmatter is unusually important. Why?",
      options: [
        "It's purely cosmetic and shown in `/agents` for humans only",
        "It's the only field the subagent itself can read at runtime",
        "The main Claude session reads it to decide, on its own, whether to proactively dispatch that subagent for the current task — a vague description means it will rarely be auto-invoked",
        "It sets the subagent's context window size"
      ],
      answer: 2,
      explanation: "Beyond explicit invocation ('use the test-runner subagent'), Claude Code can proactively dispatch a subagent when the main model judges the current task matches that subagent's stated purpose. That judgment is made from the `description` field, so a specific, action-oriented description ('Use proactively after any code change touching src/ or tests/ to run the suite and summarize failures') gets invoked reliably, while a vague one ('helps with tests') often gets skipped."
    }
  ]
};
