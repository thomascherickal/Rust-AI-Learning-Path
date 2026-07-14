// ═══════════════════════════════════════════════════════════════
// DAY 122 — Advanced Concurrency Patterns: Worker Pools, Pipelines & Fan-Out
// Phase 11, Week 25 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 122, phase: 11, week: 25,
  weekday: "Tuesday",
  type: "lesson",
  title: "Advanced Concurrency Patterns: Worker Pools, Pipelines & Fan-Out",
  shortTitle: "Advanced Concurrency",
  description: "Write highly complex async pipelines: map-reduce worker pools, data streaming pipelines, fan-in/fan-out models, and clean pipeline cancellation.",
  topics: ["worker-pools", "fan-in-fan-out", "pipeline-pattern", "context-cancel-pipeline", "generator-pattern"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang"],

  objectives: [
    "Design and optimize reusable worker pools to process bulk tasks concurrently",
    "Construct multi-stage concurrency processing pipelines connected via channels",
    "Implement fan-out patterns to distribute work across multiple worker goroutines",
    "Implement fan-in patterns to merge multiple data source channels into a unified stream",
    "Propagate cancellation signals down concurrency pipelines using context objects to prevent orphan goroutines"
  ],

  theory: `<h3>Concurrency Pipelines</h3>
<p>A pipeline is a series of stages connected by channels, where each stage is a group of goroutines running the same function. In each stage, the goroutines:</p>
<ol>
  <li>Receive values from upstream channels</li>
  <li>Perform an operation on that data</li>
  <li>Send values downstream to other channels</li>
</ol>
<p>This design allows stream-processing large datasets without loading the entire collection into memory, minimizing memory footprints.</p>

<h3>Fan-Out & Fan-In</h3>
<ul>
  <li><strong>Fan-Out</strong>: Multiple worker goroutines read from the same channel, distributing workload across multiple cores. Useful for CPU-bound tasks or slow network requests.</li>
  <li><strong>Fan-In</strong>: A single multiplexer function reads from multiple channels and forwards all incoming data to a single unified destination channel.</li>
</ul>
<pre><code class="language-go">// Fan-In implementation
func merge[T any](cs ...&lt;-chan T) &lt;-chan T {
    var wg sync.WaitGroup
    out := make(chan T)

    output := func(c &lt;-chan T) {
        for n := range c {
            out &lt;- n
        }
        wg.Done()
    }
    
    wg.Add(len(cs))
    for _, c := range cs {
        go output(c)
    }

    go func() {
        wg.Wait()
        close(out)
    }()
    return out
}
</code></pre>

<h3>Pipeline Cancellations</h3>
<p>To prevent blocking senders in upstream pipeline stages when a downstream stage fails or times out, you must use a cancellation channel. By passing a <code>context.Context</code> to each pipeline stage, any stage can cancel execution, causing all workers to return immediately and release resources.</p>`,

  exercises: [
    {
      title: "File Path Hash Pipeline",
      description: "Build a 3-stage pipeline: (1) Find all files in a folder, (2) Hash them using MD5 concurrently (Fan-Out), (3) Print results (Fan-In). Integrate context timeouts to abort if files take too long to hash.",
      hint: "Define stages as functions: `findFiles(ctx, dir) -> <-chan string`, `hashFiles(ctx, in) -> <-chan HashResult`, `merge(...)`."
    },
    {
      title: "Dynamically Resized Worker Pool",
      description: "Design a worker pool that increases the number of active workers dynamically when the jobs channel queue is near capacity, and scales down when idle.",
      hint: "Monitor the length of the buffered jobs channel: `len(jobs)` and launch extra workers as needed."
    }
  ],

  resources: [
    { title: "Go Concurrency Pipelines & Algorithms", url: "https://go.dev/blog/pipelines", type: "official" },
    { title: "Advanced Go Concurrency Patterns (Video)", url: "https://www.youtube.com/watch?v=QDDwwePbDtw", type: "video" },
    { title: "Concurrency in Go — Go Community Wiki", url: "https://github.com/golang/go/wiki/LearnConcurrency", type: "official" }
  ],

  quiz: [
    {
      question: "What is the primary function of a Fan-In multiplexer in Go?",
      options: [
        "To distribute a single channel's tasks to multiple CPU cores",
        "To consolidate data from multiple independent channels into one output channel safely",
        "To format string outputs into JSON files",
        "To speed up database transactions"
      ],
      answer: 1,
      explanation: "A Fan-In function merges multiple source channels into a single target channel by launching listener goroutines for each channel, writing outputs to the common stream, and closing the destination channel once all workers finish."
    }
  ]
};
