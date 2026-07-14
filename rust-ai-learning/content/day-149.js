// ═══════════════════════════════════════════════════════════════
// DAY 149 — PROJECT 57: Autonomous Agentic IDE Copilot — Part 2
// Phase 12, Week 30 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 149, phase: 12, week: 30,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 57: Autonomous Agentic IDE Copilot — Part 2: Claude Code Agent Loop",
  shortTitle: "Claude Code Loop",
  description: "Capstone 5 Continued: Implement the autonomous agent loop querying Claude Code APIs, providing file system access to edit, compile, and run code.",
  topics: ["claude-code-api", "agentic-loops", "context-assembly", "self-correcting-code"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang", "ai"],

  objectives: [
    "Design autonomous agent loops executing file mutations and compilations",
    "Interact with Anthropic API clients and construct user/system message pipelines in Go",
    "Implement context assemblers packing LSP files, syntax errors, and file scopes",
    "Design safe self-correcting code loops (resolving build errors by feeding back compiler outputs)",
    "Integrate permission controls and safety filters restricting file-system writes"
  ],

  theory: `<h3>Autonomous Coding Agent Loops</h3>
<p>Unlike standard static code generation interfaces, an **Autonomous Agent Loop** runs interactively: it receives a instruction (e.g. <code>Fix the compilation error in client.go</code>), compiles the code, reads the error output, queries the LLM with the context, applies the generated changes, and retries until the build succeeds.</p>

<p>The loop is structured around a feedback cycle:</p>
<pre><code class="language-text">Analyze Code (LSP) ➔ Request Change (Claude) ➔ Apply Write (Agent) ➔ Run Compiler ➔ If Error ➔ Feed Back Error to Claude
</code></pre>
<p>By connecting compiler outputs directly back to the LLM context, the agent can self-correct compilation and logic issues autonomously.</p>`,

  project: {
    icon: "🤖",
    num: 57,
    title: "Autonomous IDE Agent: Claude Loop",
    requirements: [
      "A Go orchestrator running the central agent loop",
      "Connect to Anthropic's API (using Claude 3.5 Sonnet) using HTTP/JSON requests",
      "Interface the LSP client (from Day 148) to query code diagnostics on each loop run",
      "Implement tools the agent can execute: ReadFile, WriteFile, RunCommand (to execute compiler builds)",
      "A self-healing loop: if `go build` or `cargo build` fails, feed the error logs back to Claude to request a correction"
    ],
    deliverables: [
      "Agent source code (`agent.go`) implementing message history management, API clients, and tool execution",
      "Console logs showing a multi-turn self-correcting edit run: (1) Initial edit fails compiler -> (2) Error captured -> (3) Model rewrites code -> (4) Compilation succeeds"
    ],
    steps: [
      "In Go, add dependencies: `github.com/liushuangls/go-anthropic` or write direct REST client structures",
      "Implement the agent loop: manage message history (`[]anthropic.Message`) to preserve conversational state",
      "Write tools: `ReadFile`, `WriteFile`, `RunCommand`, and declare their parameters in the Anthropic tool schemas",
      "Trigger compile checks: run `go build` using `os/exec` and capture the stderr stream output",
      "Feed the error output back into the message history, run another API generation turn, and apply the generated code changes",
      "Run the agent, issue a request to fix a file containing syntax errors, and verify the agent successfully compiles the project"
    ]
  },

  exercises: [
    {
      title: "Add User Confirmation Prompt",
      description: "Extend your agent: add a manual confirmation prompt before executing any system command tools via the `RunCommand` function.",
      hint: "Read from `os.Stdin` to check for user authorization (yes/no) before running shell commands."
    }
  ],

  resources: [
    { title: "Anthropic API Tool Use Documentation", url: "https://docs.anthropic.com/en/docs/build-with-claude/tool-use", type: "official" },
    { title: "Go os/exec Command runner documentation", url: "https://pkg.go.dev/os/exec", type: "official" }
  ],

  quiz: [
    {
      question: "Which pattern enables autonomous agents to resolve compilation errors in their generated code?",
      options: [
        "Discarding the model output and restarting the program",
        "Feeding compiler stderr outputs back into the conversation history as user message context, instructing the model to synthesize a correction based on the error logs",
        "Converting the code to Python automatically",
        "Bypassing compiler validation checks"
      ],
      answer: 1,
      explanation: "Self-healing loops append compiler errors back to the model context. The model reads the diagnostic output, understands what syntax or type validation failed, and updates the file to resolve the error."
    }
  ]
};
