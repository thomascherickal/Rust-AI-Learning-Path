// ═══════════════════════════════════════════════════════════════
// DAY 150 — PROJECT 57: Autonomous Agentic IDE Copilot — Part 3: SecOps Audits & Graduation
// Phase 12, Week 30 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 150, phase: 12, week: 30,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 57: Autonomous Agentic IDE Copilot — Part 3: SecOps Audits & Graduation",
  shortTitle: "SecOps Copilot",
  description: "Capstone 5 Final Stage: Run automated SecOps audits on patched code, run pprof benchmarks, export Prometheus metrics, and complete the 150-day mastery!",
  topics: ["secops-auditing", "trivy-snyk", "pprof-performance", "graduation-synthesis"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang", "rust", "security", "ai"],

  objectives: [
    "Integrate automated SecOps checks into autonomous agent code generation loops",
    "Trigger Snyk and Trivy filesystem vulnerability scans programmatically",
    "Run pprof benchmarks to profile and optimize the agent's memory and CPU usage",
    "Export operational metrics to Prometheus to track successful edits and failed runs",
    "Review and synthesize the full 150-day curriculum"
  ],

  theory: `<h3>SecOps Guards for Autonomous Agents</h3>
<p>While autonomous agents are powerful code generators, they can introduce security bugs (like hardcoding secrets, using vulnerable dependencies, or writing SQL injection paths). To secure the loop, we insert **SecOps verification checks** directly into the agent's release pipeline: running Trivy or Snyk scans on code changes, and blocking promotions if security checks fail.</p>

<p>The completed agent loop incorporates safety, quality, and security checks:</p>
<pre><code class="language-text">Analyze (LSP) ➔ Refactor (Claude) ➔ Compile Verify (Compiler) ➔ SecOps scan (Trivy/Snyk) ➔ Release
</code></pre>`,

  project: {
    icon: "🏆",
    num: 57,
    title: "Autonomous IDE Agent: SecOps Gate & Performance Profiling",
    requirements: [
      "Integrate LSP client analysis, Claude agent loops, and SecOps audit commands into a unified system",
      "Write code that runs Trivy or Snyk CLI scans on changed files and parses the results",
      "If the SecOps scan fails, trigger a self-correcting prompt: feed the security alert logs to Claude to request a fix",
      "Expose Prometheus metrics on `/metrics` tracking agent runs: edits count, compilations failed, security vulnerabilities blocked",
      "Run pprof profiles during execution to identify and resolve CPU hotspots"
    ],
    deliverables: [
      "Integrated codebase (`copilot.go`, `snyk.go`, `metrics.go`)",
      "Console logs showing: Claude generates code -> Trivy flags vulnerability -> Claude refactors code -> Trivy checks pass",
      "Prometheus metrics output showing tracked variables, and a final graduation confirmation log"
    ],
    steps: [
      "In the Go project, write a wrapper function that triggers shell commands: `trivy fs --severity HIGH,CRITICAL --format json -o trivy_temp.json ./`",
      "Parse the output file. If vulnerabilities are found, extract the description and line details",
      "Append the security alert to the agent's conversation history and request a secure rewrite",
      "Register a Prometheus Counter `agent_edits_total` and Gauge `active_threads` in a metrics file",
      "Start the agent, request a file change that uses an outdated, insecure package version, and verify the agent flags it, refactors it to use the patched version, and passes the check",
      "Generate a pprof profile graph, confirm it is clean, and review the full 150-day course syllabus!"
    ]
  },

  exercises: [
    {
      title: "Add Dockerfile Security Scan",
      description: "Extend your SecOps audit: trigger Trivy container scans on changed Dockerfiles, blocking commits if base images lack pinning digests.",
      hint: "Use `--severity HIGH --exit-code 1` configuration flags during Trivy container checks."
    }
  ],

  resources: [
    { title: "Trivy Scanner Documentation", url: "https://aquasecurity.github.io/trivy/latest/docs/", type: "official" },
    { title: "Prometheus Go Client Library Guide", url: "https://prometheus.io/docs/guides/go-application/", type: "official" }
  ],

  quiz: [
    {
      question: "Why should autonomous coding agents run SecOps scans (like Trivy or Snyk) before writing changes to the repository?",
      options: [
        "To compile the code into docker images automatically",
        "To prevent the agent from introducing security vulnerabilities, hardcoded secrets, or insecure dependencies into your codebase",
        "It is required by the Git server",
        "It speeds up model inference runs"
      ],
      answer: 1,
      explanation: "Agents generate code based on training weights, which may include insecure patterns. Running automated SecOps tools like Snyk or Trivy checks code quality and security, blocking promotions if vulnerabilities are introduced."
    }
  ]
};
