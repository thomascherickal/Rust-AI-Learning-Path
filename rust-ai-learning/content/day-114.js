// ═══════════════════════════════════════════════════════════════
// DAY 114 — PROJECT 44: Concurrent Web Scraper / Crawler in Go
// Phase 11, Week 23 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 114, phase: 11, week: 23,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 44: Concurrent Web Scraper / Crawler in Go",
  shortTitle: "Concurrent Web Scraper",
  description: "Build a fast concurrent web scraper in Go that limits request concurrency, handles rate limits, and aggregates extracted page data.",
  topics: ["http-client", "html-parsing", "concurrency-limits", "sync-map", "rate-limiting"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["golang"],

  objectives: [
    "Make HTTP GET requests safely using Go's `net/http` package client",
    "Parse HTML responses using Go's `golang.org/x/net/html` or alternative parse libraries",
    "Implement concurrency throttling using buffered channels (semaphore pattern)",
    "Store crawled data in a thread-safe key-value structure (`sync.Map`)",
    "Integrate rate-limiting mechanisms using timers or channels to respect target servers"
  ],

  theory: `<h3>HTTP Requests in Go</h3>
<p>The <code>net/http</code> package provides HTTP client functionalities. When issuing a request, you must read the response body and explicitly close it to release TCP sockets and prevent connection leaks.</p>
<pre><code class="language-go">resp, err := http.Get("https://example.com")
if err != nil {
    return err
}
defer resp.Body.Close() // ALWAYS close the response body!
</code></pre>

<h3>The Semaphore Concurrency Pattern</h3>
<p>To prevent spawning thousands of concurrent requests that could overwhelm network interfaces or get your IP blacklisted by target servers, Go uses a **buffered channel semaphore** to throttle execution concurrency. Pushing to a buffered channel checks out a slot; reading from it releases the slot.</p>
<pre><code class="language-go">// Limit concurrency to 5 workers
sem := make(chan struct{}, 5)

for _, url := range urls {
    sem &lt;- struct{}{} // Acquire token
    go func(u string) {
        defer func() { &lt;-sem }() // Release token
        fetchPage(u)
    }(url)
}
</code></pre>

<h3>sync.Map for Thread-Safe Maps</h3>
<p>Standard Go maps do not allow concurrent reads and writes, resulting in fatal crashes if accessed unprotected. While you can protect them with a Mutex, Go provides the <code>sync.Map</code> type, optimized for situations where keys are mostly written once and read frequently, or when multiple goroutines write to separate keys.</p>
<pre><code class="language-go">var m sync.Map
m.Store("key", "value")    // Store
val, ok := m.Load("key")  // Load
</code></pre>`,

  project: {
    icon: "🕸️",
    num: 44,
    title: "Concurrent and Rate-Limited Web Crawler",
    requirements: [
      "A Go command-line tool that takes a list of URLs and crawls them concurrently",
      "Limit concurrent requests to at most 3 active workers using the semaphore pattern",
      "Parse and extract all `<title>` elements from crawled pages",
      "Persist results in a `sync.Map` mapping URL to title",
      "Add a rate limit delay of 500ms between worker starts"
    ],
    deliverables: [
      "Completed main.go source file integrating crawler logic, rate limiters, semaphores, and map stores",
      "Console log output displaying: worker activation logs, active concurrency states, crawled page titles, and timestamps"
    ],
    steps: [
      "Create project folder and run `go mod init crawler`",
      "Import packages: `net/http`, `io`, `regexp` (for title regex checks or simple parsing), `sync`, and `time`",
      "Declare `sync.WaitGroup` to wait for all worker goroutines to complete",
      "Create the semaphore: `sem := make(chan struct{}, 3)`",
      "Write a `crawl(url string, wg *sync.WaitGroup, sem chan struct{}, results *sync.Map)` function",
      "Acquire a token inside crawl, defer the WaitGroup Done call, release the token on exit",
      "Perform http.Get, read the body, parse the `<title>(.*?)</title>` string, and save it in results",
      "In the main loop, iterate over a list of test URLs, sleep 500ms (rate limiting), and run `go crawl(...)`",
      "Call `wg.Wait()`, then print all collected titles using the `results.Range(...)` callback"
    ]
  },

  exercises: [
    {
      title: "Handle HTTP Failures Safely",
      description: "Extend your crawler to log any failed HTTP requests (e.g., 404/500 status codes, network drops) and store the failure reason instead of panicking.",
      hint: "Check response status code: `resp.StatusCode != http.StatusOK` and store the error message in the map."
    }
  ],

  resources: [
    { title: "Go net/http documentation", url: "https://pkg.go.dev/net/http", type: "official" },
    { title: "Go Concurrency Semaphores", url: "https://gobyexample.com/rate-limiting", type: "official" },
    { title: "sync.Map package reference", url: "https://pkg.go.dev/sync#Map", type: "official" }
  ],

  quiz: [
    {
      question: "What error occurs if two goroutines read and write to a standard Go map simultaneously without synchronization?",
      options: [
        "The operation returns the zero value and a false status",
        "The program crashes immediately with a fatal runtime panic: 'concurrent map read and map write'",
        "Go silently serializes access, though it runs slower",
        "The compiler fails to build the app"
      ],
      answer: 1,
      explanation: "Go maps do not support concurrent modifications. If the runtime detects concurrent read/write operations on a standard map, it throws a non-recoverable fatal panic immediately, terminating the program to prevent data corruption."
    }
  ]
};
