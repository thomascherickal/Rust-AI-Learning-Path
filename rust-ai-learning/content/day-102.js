// ═══════════════════════════════════════════════════════════════
// DAY 102 — Claude Code Skills, Hooks & MCP Servers: Extending the Agent
// Phase 10, Week 21 | Tuesday | 3 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 102, phase: 10, week: 21,
  weekday: "Tuesday",
  type: "lesson",
  title: "Claude Code Skills, Hooks & MCP Servers: Extending the Agent",
  shortTitle: "Skills, Hooks & MCP",
  description: "Extend Claude Code's capabilities: author reusable Skills, wire up lifecycle hooks for guardrails and automation, connect MCP servers for external tools, and design custom subagents and slash commands.",
  topics: ["claude-code-skills", "hooks", "mcp-servers", "slash-commands", "custom-agents", "settings-json"],
  estimatedTime: "3 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Author a Skill as a SKILL.md file with correct frontmatter and understand when Claude auto-loads it",
    "Write a lifecycle hook (PreToolUse/PostToolUse) as an executable script and wire it into settings.json",
    "Configure an MCP server connection and understand what capabilities it adds (tools, resources, prompts)",
    "Distinguish Skills, hooks, MCP servers, subagents, and slash commands by the problem each one solves",
    "Design a guardrail using hooks that deterministically blocks a dangerous action, unlike a prompt-only instruction",
    "Debug a Skill or hook that isn't being picked up by Claude Code"
  ],

  theory: `<h3>Four Extension Mechanisms, Four Different Jobs</h3>
<p>Claude Code is extensible along several independent axes. They're easy to conflate, so start with the distinction:</p>
<table class="comparison-table">
  <tr><th>Mechanism</th><th>What it is</th><th>Use it when</th></tr>
  <tr><td><strong>Skill</strong></td><td>A packaged piece of procedural knowledge (Markdown + optional scripts/resources) that Claude loads into context only when relevant</td><td>You have a repeatable workflow or domain knowledge you want Claude to follow consistently, without bloating every session's context</td></tr>
  <tr><td><strong>Hook</strong></td><td>A shell command the harness runs deterministically at a lifecycle event (before/after a tool call, on session start, etc.), outside the model's control</td><td>You need a guarantee, not a suggestion — blocking a dangerous command, auto-formatting after edits, logging every tool call</td></tr>
  <tr><td><strong>MCP server</strong></td><td>An external process implementing the Model Context Protocol, exposing tools/resources/prompts over stdio or HTTP</td><td>You need Claude to talk to a system that isn't a local file or shell command — GitHub, Slack, a database, a SaaS API</td></tr>
  <tr><td><strong>Subagent</strong></td><td>A separate Claude instance with its own context and restricted toolset (see Day 101)</td><td>You need context isolation, tool restriction, or parallel delegation</td></tr>
  <tr><td><strong>Slash command</strong></td><td>A saved prompt template invoked with <code>/name</code>, optionally taking arguments</td><td>You have a short, frequently repeated instruction that doesn't need its own persona or restricted tools</td></tr>
</table>

<h3>Authoring a Skill</h3>
<p>A Skill lives in <code>.claude/skills/&lt;skill-name&gt;/SKILL.md</code> (project-level) or <code>~/.claude/skills/</code> (personal). The frontmatter's <code>name</code> and <code>description</code> are the only parts loaded into every session up front — the body is loaded lazily, only once Claude decides the skill is relevant to the current task, which keeps idle context cost near zero.</p>
<pre><code class="language-markdown">---
name: db-migration-writer
description: Use when the user asks to add, modify, or roll back a database migration in this project. Generates a migration file matching this repo's naming and rollback conventions.
---

# Writing a database migration

1. Determine the next migration number by listing \`migrations/\` and incrementing
   the highest existing prefix (format: \`NNNN_description.sql\`).
2. Write the "up" statements first, then a matching "down" section that fully
   reverses them — every migration in this repo must be reversible.
3. Never modify an already-merged migration file. If the schema needs to change
   further, write a new migration.
4. Run \`scripts/validate_migration.sh <file>\` and fix any reported issues before
   telling the user the migration is ready.
5. Summarize: what changed, whether it's backward compatible, and whether a
   backfill script is needed for existing rows.
</code></pre>
<p>Skills can also bundle helper scripts and reference files in the same directory (e.g. <code>scripts/validate_migration.sh</code>, <code>reference/schema.md</code>) that the SKILL.md body points Claude at — this is how a Skill can carry executable logic, not just prose.</p>

<h3>Hooks: Deterministic Control Points</h3>
<p>Hooks are the one mechanism where behavior is <em>not</em> up to the model — the harness itself runs your script at a fixed point in the tool-call lifecycle and can block, modify, or allow the action based on your script's exit code and output. Common hook events: <code>PreToolUse</code>, <code>PostToolUse</code>, <code>UserPromptSubmit</code>, <code>SessionStart</code>, <code>Stop</code>.</p>
<p>Example: block any <code>git push</code> before it runs, regardless of what the model "intends" to do.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# .claude/hooks/block-git-push.sh
# Reads the tool-call JSON from stdin, exits 2 to block with a message on stderr.

input=$(cat)
command=$(echo "$input" | jq -r '.tool_input.command // empty')

if [[ "$command" == *"git push"* ]]; then
  echo "Blocked: git push is disabled by team policy. Open a PR description instead." >&2
  exit 2
fi

exit 0
</code></pre>
<p>Wire it up in <code>.claude/settings.json</code>:</p>
<pre><code class="language-json">{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/block-git-push.sh"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/run-formatter.sh"
          }
        ]
      }
    ]
  }
}
</code></pre>
<p>A companion <code>PostToolUse</code> hook can auto-format every file Claude edits, so style is enforced mechanically rather than by hoping the model remembers a CLAUDE.md instruction:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# .claude/hooks/run-formatter.sh
input=$(cat)
file=$(echo "$input" | jq -r '.tool_input.file_path // empty')

case "$file" in
  *.rs) rustfmt "$file" ;;
  *.py) black -q "$file" ;;
  *.js|*.ts) npx prettier --write "$file" >/dev/null 2>&1 ;;
esac
exit 0
</code></pre>
<p><strong>Prompt instructions vs. hooks:</strong> a CLAUDE.md line like "never run git push" is a strong suggestion the model usually follows — but a hook that inspects the actual command and exits non-zero is a hard boundary that holds even if the model is confused, jailbroken by adversarial file content, or simply makes a mistake under a long context.</p>

<h3>MCP Servers: Connecting External Tools</h3>
<p>The Model Context Protocol (MCP) is an open standard for exposing tools, data resources, and prompt templates to an LLM agent over a well-defined interface, so any MCP-compatible client (including Claude Code) can use any MCP-compatible server without bespoke integration code. Servers run as a local subprocess (stdio transport) or a remote HTTP(S) endpoint.</p>
<p>Configure servers project-wide in <code>.mcp.json</code> at the repo root, or personally in <code>~/.claude.json</code>/<code>settings.json</code>. Two concrete, commonly used servers:</p>
<pre><code class="language-json">{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/home/user/projects/docs"]
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "\${GITHUB_TOKEN}"
      }
    }
  }
}
</code></pre>
<p>Once connected, Claude Code lists the server's tools alongside its built-in ones (typically namespaced like <code>mcp__github__create_issue</code>) and can call them exactly like any other tool, subject to the same permission system — you'll see prompts like "Allow mcp__github__create_pull_request?" the first time it's used, and can allowlist it in <code>settings.json</code> just like a Bash prefix.</p>
<p>Check server health and available tools at any time:</p>
<pre><code class="language-bash">/mcp
</code></pre>

<h3>Custom Subagents and Slash Commands, Revisited</h3>
<p>Where a Skill teaches the <em>main</em> agent a procedure, a subagent is a wholly separate persona with its own restricted toolset and context (Day 101). A slash command is the lightest-weight option — a stored prompt, no isolation, no tool restriction:</p>
<pre><code class="language-markdown">---
description: Summarize open PRs assigned to me and flag any that need a rebase
---

Use the GitHub MCP tools to list open pull requests assigned to $ARGUMENTS (default:
me). For each, report: title, review status, and whether main has diverged enough
to need a rebase.
</code></pre>
<p>Saved as <code>.claude/commands/my-prs.md</code> and invoked as <code>/my-prs octocat</code> — <code>$ARGUMENTS</code> is substituted with whatever follows the command name.</p>

<h3>Choosing the Right Mechanism</h3>
<table class="comparison-table">
  <tr><th>You want to...</th><th>Reach for</th></tr>
  <tr><td>Teach Claude your team's migration-writing convention</td><td>Skill</td></tr>
  <tr><td>Guarantee no file over 500 lines is ever written without a warning</td><td>Hook (PostToolUse, checked deterministically, not "asked nicely")</td></tr>
  <tr><td>Let Claude open/comment on GitHub issues and PRs</td><td>MCP server (github)</td></tr>
  <tr><td>Run a large, isolated code-review pass without polluting main context</td><td>Subagent</td></tr>
  <tr><td>Quickly repeat "summarize my open PRs" every morning</td><td>Slash command</td></tr>
</table>
<div class="info-box important">⚠️ <strong>Skills load lazily, hooks run always.</strong> A Skill only enters context when the model judges it relevant from the description — if a Skill never seems to activate, the description is the first thing to fix. A hook, by contrast, fires on every matching event unconditionally; an overly broad matcher (e.g. matching all Bash calls with an expensive script) will add latency to every single command.</div>`,

  exercises: [
    {
      title: "Write and register a real PreToolUse guardrail hook",
      description: "Write a hook script that blocks any Bash command containing `rm -rf` targeting anything outside a `tmp/` or `build/` directory, and wire it into `.claude/settings.json` as a PreToolUse hook matching Bash. Test it: ask Claude Code to run `rm -rf /important-looking-path` in a scratch repo and confirm the hook blocks it with a clear message, then confirm a `rm -rf tmp/cache` succeeds.",
      hint: "Read the tool_input JSON from stdin with `jq`, extract `.tool_input.command`, and use a case/regex check. Exit code 2 blocks the call and surfaces your stderr message to the model; exit code 0 allows it. Test both branches explicitly — a hook that only blocks and never allows is as broken as one that never blocks."
    },
    {
      title: "Build a minimal Skill and verify lazy loading",
      description: "Create `.claude/skills/changelog-entry/SKILL.md` with a description like 'Use when the user asks to add a changelog entry' and a body describing your project's changelog format. In a fresh session, ask an unrelated question first (e.g. 'what does this function do?') and confirm the skill body isn't loaded (check `/cost` or context usage), then ask 'add a changelog entry for this fix' and confirm it activates.",
      hint: "The distinguishing signal of correct lazy loading is that context usage doesn't jump until the relevant request is made. If the skill activates on the unrelated question too, the description is too broad — narrow it to a more specific trigger phrase."
    }
  ],

  resources: [
    { title: "Claude Code Skills — Official Docs", url: "https://docs.claude.com/en/docs/claude-code/skills", type: "official" },
    { title: "Claude Code Hooks Reference", url: "https://docs.claude.com/en/docs/claude-code/hooks", type: "official" },
    { title: "Claude Code Hooks Guide", url: "https://docs.claude.com/en/docs/claude-code/hooks-guide", type: "official" },
    { title: "Claude Code MCP Documentation", url: "https://docs.claude.com/en/docs/claude-code/mcp", type: "official" },
    { title: "Claude Code Slash Commands", url: "https://docs.claude.com/en/docs/claude-code/slash-commands", type: "official" },
    { title: "Model Context Protocol — Official Specification", url: "https://modelcontextprotocol.io/", type: "official" },
    { title: "modelcontextprotocol/servers — Reference MCP Server Implementations", url: "https://github.com/modelcontextprotocol/servers", type: "official" },
    { title: "Claude Code Subagents — Official Docs", url: "https://docs.claude.com/en/docs/claude-code/sub-agents", type: "official" },
    { title: "Equipping Agents for the Real World with Agent Skills — Anthropic Engineering Blog", url: "https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills", type: "article" },
    { title: "anthropics/claude-code — GitHub Repository", url: "https://github.com/anthropics/claude-code", type: "official" }
  ],

  quiz: [
    {
      question: "You want to guarantee that Claude Code can never execute `git push --force` on the main branch, even under a confusing or adversarial prompt. What's the correct mechanism?",
      options: [
        "Add a strongly worded instruction in CLAUDE.md",
        "A PreToolUse hook that inspects the Bash command and exits with a blocking code when it matches the forbidden pattern",
        "A Skill describing why force-pushing to main is dangerous",
        "A slash command that reminds the user not to force-push"
      ],
      answer: 1,
      explanation: "CLAUDE.md instructions and Skills both operate through the model's judgment — strong signals, but not guarantees, especially under a long or adversarial context. A PreToolUse hook is enforced by the harness itself, outside the model's control: it inspects the actual tool_input and can deterministically block the call by exiting non-zero, regardless of what the model 'intended'."
    },
    {
      question: "Why do Skills only load their full body lazily instead of always being present in context, unlike a CLAUDE.md file?",
      options: [
        "Skills are less important than CLAUDE.md so they're deprioritized",
        "Only the frontmatter name/description is cheap enough to keep in every session; loading every Skill's full body up front would waste context on procedures irrelevant to the current task, so the body loads only when the model judges it relevant",
        "Skills cannot be loaded automatically at all and always require explicit invocation",
        "It's a technical limitation that will be removed in a future version"
      ],
      answer: 1,
      explanation: "Skills are designed for scale — a project might have dozens of Skills covering many workflows. Keeping only the lightweight name/description pair resident lets Claude Code scan for relevance cheaply, then pull in the (potentially large) body only for the Skills that actually apply to the current task, which is why a precise, action-oriented description matters so much for whether a Skill activates when it should."
    }
  ]
};
