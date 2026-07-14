// ═══════════════════════════════════════════════════════════════
// DAY 123 — Go Garbage Collection, Memory Tuning & Profiling
// Phase 11, Week 25 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 123, phase: 11, week: 25,
  weekday: "Wednesday",
  type: "lesson",
  title: "Go Garbage Collection, Memory Tuning & Profiling",
  shortTitle: "GC & Profiling in Go",
  description: "Profile Go memory and CPU bottlenecks: understand Go escape analysis, configure GC variables, analyze pprof profiles, and inspect runtime traces.",
  topics: ["garbage-collector", "gc-tuning", "pprof-profiling", "go-tool-trace", "escape-analysis"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang"],

  objectives: [
    "Explain Go's concurrent tri-color mark-and-sweep garbage collector architecture",
    "Identify heap versus stack allocations using Go escape analysis compiler flags",
    "Configure Go runtime memory behaviors using the `GOGC` and `GOMEMLIMIT` environment variables",
    "Capture and analyze CPU and memory allocation profiles using `net/http/pprof`",
    "Generate execution trace records and analyze them with the `go tool trace` visualization engine"
  ],

  theory: `<h3>Go Garbage Collector (GC)</h3>
<p>Go uses a concurrent **tri-color mark-and-sweep** garbage collector. It runs concurrently with the application code (minimizing stop-the-world latency, typically under 1 millisecond). The collector scans active pointers, marking references as white (candidate for GC), grey (inspected but children uninspected), or black (active, children inspected).</p>

<h3>Escape Analysis</h3>
<p>The compiler determines whether to allocate variables on the stack (fast, automatically reclaimed) or the heap (slower, managed by the GC). If a variable escapes the scope of the declaring function (e.g., returning a pointer to a local variable), it escapes to the heap. You inspect compiler decisions using:</p>
<pre><code class="language-bash">go build -gcflags="-m" main.go
</code></pre>

<h3>Tuning GC: GOGC & GOMEMLIMIT</h3>
<ul>
  <li><code>GOGC</code>: Defines the target heap growth percentage before triggering GC. Default is <code>100</code> (GC runs when heap size doubles). Setting <code>GOGC=off</code> disables GC.</li>
  <li><code>GOMEMLIMIT</code>: Set in Go 1.19+, specifies a soft memory limit (e.g., <code>2GiB</code>). Go will adjust GC runs dynamically to stay below this limit, avoiding Out-Of-Memory (OOM) crashes in memory-constrained environments.</li>
</ul>

<h3>Profiling with pprof</h3>
<p>To inspect CPU, heap allocation, block, and mutex contentions, you integrate <code>net/http/pprof</code>, which exposes profiling routes over HTTP:</p>
<pre><code class="language-go">import _ "net/http/pprof" // import registers handler routes on http.DefaultServeMux
</code></pre>
<p>Profile captures can be analyzed interactively using:</p>
<pre><code class="language-bash">go tool pprof http://localhost:6060/debug/pprof/profile?seconds=30
go tool pprof -http=:8080 cpu.pprof // launch visual web graph
</code></pre>`,

  exercises: [
    {
      title: "Identify Memory Escapes",
      description: "Write a program returning pointers to local variables and passing structures to interface parameters. Run the compiler escape analysis and write down which variables escaped and why.",
      hint: "Run `go build -gcflags=\"-m -l\"` to inspect compiler choices."
    },
    {
      title: "pprof Optimization Lab",
      description: "Build a program appending strings in a loop. Capture a pprof heap profile, locate the line allocating the most memory, and refactor using `strings.Builder` to achieve zero heap allocations.",
      hint: "Compile with pprof, generate load, capture profile, and view output using the `list` command inside pprof CLI."
    }
  ],

  resources: [
    { title: "Go Garbage Collector Guide", url: "https://go.dev/doc/gc-guide", type: "official" },
    { title: "Diagnostics and Profiling in Go", url: "https://go.dev/doc/diagnostics", type: "official" },
    { title: "Analyzing Go execution traces", url: "https://go.dev/blog/execution-traces-2024", type: "official" }
  ],

  quiz: [
    {
      question: "Which environment variable should you configure to prevent OOM container crashes in Kubernetes while maximizing GC efficiency?",
      options: [
        "GOGC=10",
        "GOMEMLIMIT",
        "GOPATH",
        "GOTRACEBACK"
      ],
      answer: 1,
      explanation: "`GOMEMLIMIT` establishes a soft maximum threshold for Go's memory usage. It triggers GC runs more frequently as memory nears the limit, preventing OOM container crashes without crippling performance during low-usage periods."
    },
    {
      question: "What does a variable 'escaping to the heap' mean?",
      options: [
        "The compiler couldn't resolve the variable's type",
        "The variable escapes normal function scope (e.g. its pointer is returned), requiring memory allocation on the heap where it must be cleaned up later by the Garbage Collector",
        "The variable is converted to a global configuration",
        "The variable is deleted by the runtime immediately"
      ],
      answer: 1,
      explanation: "If a variable can be accessed after its declaring function exits, the compiler must allocate it on the heap rather than the stack so its memory persists. This adds allocation cost and puts workload on the GC."
    }
  ]
};
