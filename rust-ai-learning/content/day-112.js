// ═══════════════════════════════════════════════════════════════
// DAY 112 — Synchronization Primitives & the Go Race Detector
// Phase 11, Week 23 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 112, phase: 11, week: 23,
  weekday: "Tuesday",
  type: "lesson",
  title: "Synchronization Primitives & the Go Race Detector",
  shortTitle: "Go Synchronization",
  description: "Master shared memory access using standard sync primitives: Mutexes, WaitGroups, Once patterns, atomic operations, and detecting races.",
  topics: ["sync-mutex", "sync-waitgroup", "sync-once", "atomic", "race-detector"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["golang"],

  objectives: [
    "Identify race conditions arising from unprotected concurrent read/write operations",
    "Apply `sync.Mutex` and `sync.RWMutex` to lock and protect shared variables",
    "Coordinate goroutine lifecycles using `sync.WaitGroup` to wait for task completions",
    "Implement thread-safe runtime initializations using `sync.Once`",
    "Utilize the Go race detector (`-race` compiler flag) to find and fix concurrency bugs"
  ],

  theory: `<h3>Unsafe Shared Memory</h3>
<p>While Go encourages communication via channels, sharing variables among goroutines is common (e.g., in-memory caches, configuration records, statistics counters). Unprotected concurrent access where at least one goroutine writes to a memory location causes a <strong>data race</strong>, leading to unpredictable program state, memory corruption, and silent bugs.</p>

<h3>Locks: sync.Mutex & sync.RWMutex</h3>
<p>The <code>sync</code> package provides mutual exclusion locks. <code>sync.Mutex</code> guarantees that only one goroutine can access a critical block at a time. For read-heavy datasets, <code>sync.RWMutex</code> allows concurrent read locks (<code>RLock</code>) but requires exclusive write locks (<code>Lock</code>).</p>
<pre><code class="language-go">type SafeCounter struct {
    mu    sync.Mutex
    value int
}

func (c *SafeCounter) Inc() {
    c.mu.Lock()
    defer c.mu.Unlock() // Ensure unlock runs when leaving the method
    c.value++
}
</code></pre>

<h3>sync.WaitGroup & sync.Once</h3>
<p>A <code>sync.WaitGroup</code> blocks execution until a collection of goroutines finishes. You increment the counter via <code>Add()</code>, declare completion using <code>Done()</code>, and suspend the execution context with <code>Wait()</code>.</p>
<p><code>sync.Once</code> guarantees that a function (typically initialization routines) is executed exactly once, no matter how many goroutines invoke it concurrently, preventing repeated configuration loads.</p>

<h3>The Go Race Detector</h3>
<p>Go includes a powerful dynamic analysis tool to find data races. Enabling the <code>-race</code> flag during compilation/test execution instruments binaries to log runtime conflicts:</p>
<pre><code class="language-bash">go test -race ./...
go run -race main.go
</code></pre>
<p><em>Always</em> run unit tests with the race detector enabled during CI pipelines to capture bugs before deploying to production.</p>`,

  exercises: [
    {
      title: "Concurrent Cache Implementation",
      description: "Build a thread-safe Cache structure: `type Cache struct { data map[string]string }` exposing methods `Get(key string) string` and `Set(key, value string)` using a `sync.RWMutex` to protect read/write boundaries.",
      hint: "Use `RLock()` for the Get method and `Lock()` for the Set method, ensuring you call `Unlock()` via defer."
    },
    {
      title: "Thread-Safe Config Loader",
      description: "Write a function `GetConfig() *Config` that initializes a global config struct exactly once using `sync.Once`, simulating a heavy database read.",
      hint: "Call `once.Do(func() { ... })` to wrap your setup logic securely."
    }
  ],

  resources: [
    { title: "Go sync package documentation", url: "https://pkg.go.dev/sync", type: "official" },
    { title: "Introducing the Go Race Detector", url: "https://go.dev/blog/race-detector", type: "official" },
    { title: "Effective Go: Sharing State", url: "https://go.dev/doc/effective_go#sharing", type: "official" }
  ],

  quiz: [
    {
      question: "Which lock type is optimized for structures that receive frequent reads and infrequent updates?",
      options: [
        "sync.Mutex",
        "sync.WaitGroup",
        "sync.RWMutex",
        "atomic.Value"
      ],
      answer: 2,
      explanation: "`sync.RWMutex` allows multiple concurrent readers to hold read locks without blocking each other, but requires exclusive access when a writer requests a write lock, boosting performance in read-heavy applications."
    },
    {
      question: "What is the consequence of failing to call `wg.Done()` for every goroutine tracked by a WaitGroup?",
      options: [
        "The compiler will fail to build the binary",
        "Go automatically calls it after a 30-second timeout",
        "The call to `wg.Wait()` blocks indefinitely, causing a deadlock crash at runtime",
        "The WaitGroup counter resets to zero"
      ],
      answer: 2,
      explanation: "If the WaitGroup counter does not reach zero because a goroutine failed to report completion via `Done()`, calling `Wait()` blocks execution forever, triggering a deadlock warning and thread freeze."
    }
  ]
};
