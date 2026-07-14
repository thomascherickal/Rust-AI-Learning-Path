// ═══════════════════════════════════════════════════════════════
// DAY 118 — Go Context Package: Timeouts, Cancellations & Metadata
// Phase 11, Week 24 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 118, phase: 11, week: 24,
  weekday: "Wednesday",
  type: "lesson",
  title: "Go Context Package: Timeouts, Cancellations & Metadata",
  shortTitle: "Go Context Package",
  description: "Master context propagation to handle request timeouts, bubble up cancellations, store scoped metadata, and prevent goroutine memory leaks.",
  topics: ["context-withtimeout", "context-withcancel", "metadata-propagation", "http-context", "goroutine-leaks"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["golang"],

  objectives: [
    "Explain the purpose of the `context.Context` interface and why it is the first argument in many Go functions",
    "Create and trigger cancellations using `context.WithCancel`",
    "Set hard timeouts on execution flows using `context.WithTimeout` and `context.WithDeadline`",
    "Identify and prevent goroutine leaks by checking the `ctx.Done()` channel status",
    "Pass request-scoped metadata (like request IDs) through deep call stacks using context values"
  ],

  theory: `<h3>The Role of Context in Go</h3>
<p>In Go, a <code>Context</code> carries deadlines, cancellation signals, and API-boundary values across API boundaries and between goroutines. When an HTTP request is aborted by a client, or when an execution takes too long, context signals downstream processes (like database queries or external API calls) to stop processing immediately, freeing up CPU cycles and socket descriptors.</p>

<h3>Creating Contexts</h3>
<p>Contexts are structured hierarchically as a tree, starting from a root node (usually <code>context.Background()</code> or <code>context.TODO()</code>):</p>
<ul>
  <li><code>context.WithCancel(parent)</code>: Returns a copy of parent with a new Done channel and a CancelFunc. Calling the CancelFunc closes the Done channel.</li>
  <li><code>context.WithTimeout(parent, duration)</code>: Automatically cancels the context after the duration expires.</li>
  <li><code>context.WithValue(parent, key, val)</code>: Carries request-scoped key-value pairs (use only for request IDs, auth credentials, or tracing spans — never for passing optional function parameters).</li>
</ul>

<h3>Checking for Cancellation</h3>
<p>Long-running functions must monitor the context's status channel. Reading from the <code>Done()</code> channel blocks until the context is cancelled, at which point it returns immediately:</p>
<pre><code class="language-go">func doHeavyWork(ctx context.Context) error {
    for {
        select {
        case &lt;-ctx.Done():
            return ctx.Err() // returns context.Canceled or context.DeadlineExceeded
        default:
            // Do a small chunk of work
        }
    }
}
</code></pre>

<h3>Goroutine Leaks</h3>
<p>If a goroutine writes to a channel or blocks indefinitely while waiting for an operation that has already been aborted or timed out, it remains in memory forever, leaking RAM. Always listen to <code>ctx.Done()</code> in select statements to exit the blocked goroutine cleanly when cancellation occurs.</p>`,

  exercises: [
    {
      title: "Worker Pool with Cancel Context",
      description: "Write a program launching 5 workers monitoring a shared channel. Trigger cancellation via a cancel context from the main thread after 100ms, and verify all workers exit cleanly.",
      hint: "Add a `case <-ctx.Done():` check inside the worker's processing loop."
    },
    {
      title: "Context Timeout on HTTP Request",
      description: "Perform an HTTP GET request using an HTTP client equipped with a 200ms context timeout. Test against a slow server (e.g. httpbin.org/delay/2) and handle the deadline exceeded error.",
      hint: "Create a request using `http.NewRequestWithContext(ctx, ...)` and issue it via a standard client."
    }
  ],

  resources: [
    { title: "Go Concurrency Patterns: Context", url: "https://go.dev/blog/context", type: "official" },
    { title: "Go context package documentation", url: "https://pkg.go.dev/context", type: "official" },
    { title: "Avoiding Goroutine Leaks in Go", url: "https://dave.cheney.net/2016/12/22/never-start-a-goroutine-without-knowing-how-it-will-stop", type: "article" }
  ],

  quiz: [
    {
      question: "Why does `context.WithTimeout` return a CancelFunc in addition to the new Context?",
      options: [
        "To allow changing the timeout duration dynamically",
        "To allow clean resource recovery before the timeout expires if the operation completes successfully early",
        "It is only a legacy return value and can be safely ignored in all cases",
        "To convert the context into a string representation"
      ],
      answer: 1,
      explanation: "If an operation finishes before the timeout duration expires, calling the returned `CancelFunc` halts internal timer goroutines immediately, preventing temporary memory and CPU resource leaks."
    },
    {
      question: "Which of the following data is appropriate to pass via context values?",
      options: [
        "Optional parameters like database port numbers or host URLs",
        "Large request data payloads and structures",
        "Request-scoped metadata such as Trace IDs, client request IDs, or JWT auth structures",
        "Configuration maps and system environment variables"
      ],
      answer: 2,
      explanation: "Context values are designed for request-scoped metadata like request IDs, log tracers, or auth tokens. Using it to pass regular parameters creates hidden dependencies and breaks package isolation."
    }
  ]
};
