// ═══════════════════════════════════════════════════════════════
// DAY 111 — PROJECT 43: Go Concurrent Programming — Goroutines & Channels
// Phase 11, Week 23 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 111, phase: 11, week: 23,
  weekday: "Monday",
  type: "project",
  title: "PROJECT 43: Go Concurrent Programming — Goroutines & Channels",
  shortTitle: "Goroutines & Channels",
  description: "Implement core concurrent patterns: launching lightweight goroutines, passing data via channels, and orchestrating multiple channels using select.",
  topics: ["goroutines", "channels", "select-statement", "buffered-channels", "concurrency"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["golang"],

  objectives: [
    "Explain the difference between OS threads and Go's lightweight goroutines",
    "Define unbuffered vs. buffered channels, and describe block conditions for both",
    "Use channels to communicate state and synchronize asynchronous tasks safely",
    "Implement select statement routing to handle timeouts and non-blocking channel checks",
    "Apply correct patterns to close channels and verify execution termination"
  ],

  theory: `<h3>Communicating Sequential Processes (CSP)</h3>
<p>Go implements concurrency based on the CSP model. Rather than sharing variables and using locks to protect access (which often yields deadlock situations), Go's motto is: <em>"Do not communicate by sharing memory; instead, share memory by communicating."</em> Concurrency revolves around two primitives: <strong>Goroutines</strong> (lightweight threads managed by the Go runtime scheduler) and <strong>Channels</strong> (pipes connecting goroutines to pass data safely).</p>

<h3>Goroutines</h3>
<p>Prefixing a function call with the <code>go</code> keyword executes it asynchronously in a separate goroutine. Goroutines cost very little overhead (starting at about 2KB of stack memory, compared to ~1MB for standard OS threads).</p>
<pre><code class="language-go">go doWork() // runs in the background
</code></pre>

<h3>Channels</h3>
<p>Channels are typed conduits. By default, channels are <strong>unbuffered</strong>, meaning sends and receives block execution until both sender and receiver are ready (facilitating synchronization without explicit locks).</p>
<pre><code class="language-go">ch := make(chan int) // Unbuffered
ch &lt;- 42             // Blocks until someone reads from ch
val := &lt;-ch         // Blocks until someone writes to ch
</code></pre>
<p><strong>Buffered channels</strong> accept a defined quantity of elements without blocking the sender:</p>
<pre><code class="language-go">ch := make(chan int, 2) // Cap = 2
ch &lt;- 10                // Non-blocking
ch &lt;- 20                // Non-blocking
// ch &lt;- 30             // Blocks (buffer full)
</code></pre>

<h3>The Select Statement</h3>
<p>The <code>select</code> statement lets a goroutine wait on multiple communication operations. It blocks until one of its cases can run, then executes that case. If multiple are ready, it chooses one pseudo-randomly.</p>
<pre><code class="language-go">select {
case msg := &lt;-ch1:
    fmt.Println("Received:", msg)
case &lt;-time.After(time.Second):
    fmt.Println("Timeout!")
}
</code></pre>`,

  project: {
    icon: "⚡",
    num: 43,
    title: "Concurrent Work Distribution Pipeline",
    requirements: [
      "A Go program implementing a producer-consumer work pipeline",
      "One producer goroutine generating numerical payloads and placing them onto a buffered job channel",
      "Three consumer worker goroutines processing jobs concurrently, and returning results via a shared output channel",
      "A select statement in the main thread collecting worker outputs with an active timeout threshold",
      "Correct channel closing patterns preventing deadlocks or panic states"
    ],
    deliverables: [
      "Completed main.go file implementing worker pools, channel communication, and select case timeouts",
      "Console output showing jobs processed by different workers concurrently with active log timestamps"
    ],
    steps: [
      "Create project directory and run `go mod init concurrentjobs`",
      "Define `Job` and `Result` structures to hold processing payloads",
      "Initialize buffered channels: `jobs := make(chan Job, 10)` and `results := make(chan Result, 10)`",
      "Write a `worker(id int, jobs <-chan Job, results chan<- Result)` function that loops through jobs using range",
      "Launch three worker goroutines using `go worker(i, jobs, results)`",
      "Write a producer loop that writes 15 jobs into the jobs channel and closes it once finished",
      "Write output collection in the main thread: read from the results channel inside a loop",
      "Integrate a timeout case via `time.After` in the select block to abort if workers hang",
      "Verify the application finishes cleanly without throwing deadlock errors"
    ]
  },

  exercises: [
    {
      title: "Non-blocking Send with Select",
      description: "Modify your producer function to perform a non-blocking write to the jobs channel, dropping the job or logging an error if the channel buffer is full.",
      hint: "Use a `select` statement with a `default` case inside the producer loop: `case jobs <- job: // sent` and `default: // drop/skip`."
    }
  ],

  resources: [
    { title: "A Tour of Go: Concurrency & Goroutines", url: "https://go.dev/tour/concurrency/1", type: "official" },
    { title: "Effective Go: Channels", url: "https://go.dev/doc/effective_go#channels", type: "official" },
    { title: "Go Concurrency Patterns (Video)", url: "https://www.youtube.com/watch?v=f6kdp27TYZs", type: "video" }
  ],

  quiz: [
    {
      question: "What happens if a goroutine attempts to write to a closed channel?",
      options: [
        "The write is ignored and returns a default value",
        "The goroutine blocks forever",
        "Go triggers a runtime panic: 'send on closed channel'",
        "The channel automatically re-opens"
      ],
      answer: 2,
      explanation: "Writing to a closed channel is a severe error in Go and triggers an immediate panic. Conversely, reading from a closed channel is safe and yields the zero value of the type with the ok status set to false."
    }
  ]
};
