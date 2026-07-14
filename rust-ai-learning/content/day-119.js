// ═══════════════════════════════════════════════════════════════
// DAY 119 — PROJECT 46: PROJECT 46: High-Performance Concurrent Web Server with DB Persistence
// Phase 11, Week 24 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 119, phase: 11, week: 24,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 46: High-Performance Concurrent Web Server with DB Persistence",
  shortTitle: "High-Perf DB Server",
  description: "Assemble a robust Go server that handles heavy request concurrency, runs database transactions, propagates context timeouts, and performs clean shutdown.",
  topics: ["pgxpool", "sql-transactions", "concurrency-pooling", "graceful-shutdown", "context-handling"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang"],

  objectives: [
    "Manage PostgreSQL connection pools (`pgxpool`) safely across concurrent requests",
    "Integrate transaction boundaries inside HTTP handlers to prevent incomplete data states",
    "Bubble down client HTTP cancellations to interrupt database executions using context propagation",
    "Implement graceful server shutdown patterns capturing OS signals (SIGINT/SIGTERM)",
    "Harden server reliability using timeouts for connection read/write phases"
  ],

  theory: `<h3>Context Propagation in HTTP Servers</h3>
<p>Each incoming request on an HTTP server is paired with a context. Accessing this context via <code>r.Context()</code> yields a node that is cancelled automatically if the client drops the request (e.g. by closing the browser tab or aborting the curl process). Passing this context to database queries allows the database engine to terminate processing immediately on cancellation, optimizing resource efficiency:</p>
<pre><code class="language-go">// If r.Context() is cancelled, the database immediately stops executing the query
rows, err := db.QueryContext(r.Context(), "SELECT ...")
</code></pre>

<h3>Graceful Server Shutdown</h3>
<p>In containerized clouds (like Docker, Kubernetes, or GCP Cloud Run), scaling down or redeploying triggers termination signals (SIGTERM). Rather than aborting running requests mid-flight (which corrupts active user flows), Go servers should intercept signals and shut down gracefully, waiting for current requests to finish within a timeout window:</p>
<pre><code class="language-go">// Wait for SIGINT/SIGTERM
sigChan := make(chan os.Signal, 1)
signal.Notify(sigChan, os.Interrupt, syscall.SIGTERM)
&lt;-sigChan // block until signal received

// Gracefully shutdown within 10 seconds
ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
defer cancel()
server.Shutdown(ctx)
</code></pre>`,

  project: {
    icon: "⚙️",
    num: 46,
    title: "Graceful and Secure Database-Backed Web Server",
    requirements: [
      "A Go server connecting to PostgreSQL using a `pgxpool.Pool` connection pool",
      "Route POST `/transfer` to move funds between accounts using an ACID compliant SQL transaction",
      "Inject request-scoped database contexts (`r.Context()`) into all queries",
      "A graceful shutdown harness intercepting SIGINT/SIGTERM, allowing 5 seconds to finish current connections",
      "Set explicit read, write, and idle timeouts on the `http.Server` struct"
    ],
    deliverables: [
      "Completed main.go source file implementing connection pooling, handler transactions, context checks, and signal capturing",
      "Verification logs illustrating: graceful shutdown triggers and database rollback actions on cancellation"
    ],
    steps: [
      "Create project folder and run `go mod init pgserver`",
      "Import `github.com/jackc/pgx/v5/pgxpool` and connection utilities",
      "Declare an `http.Server` specifying: Address, Handler (ServeMux), ReadTimeout, and WriteTimeout",
      "Configure `pgxpool.New` with pool configs (max connections, connection lifetimes)",
      "Write handler for `/transfer`: decode JSON payload (source account, target account, amount)",
      "Start a transaction on the pool using `tx, err := pool.Begin(r.Context())`",
      "Deduct from source, add to target, check errors, and call `tx.Commit(ctx)`",
      "Launch server in a separate background goroutine: `go server.ListenAndServe()`",
      "Setup OS signal channels in the main thread: `signal.Notify(...)` and block waiting on signal",
      "Execute `server.Shutdown(ctx)` on capture, logging server termination status code"
    ]
  },

  exercises: [
    {
      title: "Test Cancelled Request Rollback",
      description: "Write a test endpoint containing a 2-second sleep inside a transaction block. Trigger a request, abort the request client-side before completion, and verify in logs that the database rolled back the transaction.",
      hint: "Query pg_sleep or use time.Sleep while passing context, and observe `tx.Rollback()` response codes."
    }
  ],

  resources: [
    { title: "Graceful Shutdown of HTTP Server in Go", url: "https://pkg.go.dev/net/http#Server.Shutdown", type: "official" },
    { title: "pgx Connection Pool Documentation", url: "https://pkg.go.dev/github.com/jackc/pgx/v5/pgxpool", type: "official" },
    { title: "Go Signal Notification package", url: "https://pkg.go.dev/os/signal", type: "official" }
  ],

  quiz: [
    {
      question: "What happens if a Go server is terminated abruptly via SIGKILL without a graceful shutdown implementation?",
      options: [
        "Go compiles all pending actions immediately",
        "Active connections are closed abruptly, resulting in failed user requests and potentially incomplete transactions depending on database commit timings",
        "The system restarts the server automatically",
        "It triggers a database lock error on all rows"
      ],
      answer: 1,
      explanation: "Without graceful shutdown, active network connections are terminated abruptly, causing client requests to fail. Graceful shutdown closes open listener sockets first (preventing new requests) and waits for active requests to finish before exiting."
    }
  ]
};
