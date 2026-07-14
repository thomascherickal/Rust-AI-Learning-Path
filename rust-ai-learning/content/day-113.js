// ═══════════════════════════════════════════════════════════════
// DAY 113 — Defer, Panic, Recover & Custom Error Handling in Go
// Phase 11, Week 23 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 113, phase: 11, week: 23,
  weekday: "Wednesday",
  type: "lesson",
  title: "Defer, Panic, Recover & Custom Error Handling in Go",
  shortTitle: "Errors & Panic in Go",
  description: "Learn Go error handling conventions: defer for resource cleanup, panic and recover for exceptions, sentinel errors, and wrapping errors.",
  topics: ["defer", "panic", "recover", "error-interface", "sentinel-errors", "errors-wrap"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["golang"],

  objectives: [
    "Use `defer` to schedule execution of clean-up code (e.g., closing files, releasing locks)",
    "Explain when to use normal error returns versus when a `panic` is appropriate",
    "Apply `recover` inside deferred functions to prevent application crashes from unexpected panic states",
    "Define custom error types by satisfying Go's built-in `error` interface",
    "Wrap and inspect nested errors using `errors.Is` and `errors.As`"
  ],

  theory: `<h3>Defer for Resource Cleanup</h3>
<p>The <code>defer</code> keyword schedules a function call to run immediately before the surrounding function returns. The arguments are evaluated when the defer statement is reached, but the actual execution is deferred. This ensures that file handles, database connections, and locks are cleaned up even if errors occur later in the function block.</p>
<pre><code class="language-go">mu.Lock()
defer mu.Unlock() // unlocks when the function exits
</code></pre>

<h3>Error Handling vs. Exceptions</h3>
<p>Unlike languages that use try-catch Exception blocks, Go returns errors explicitly as values. In Go, errors satisfy the simple built-in <code>error</code> interface:</p>
<pre><code class="language-go">type error interface {
    Error() string
}
</code></pre>
<p>Errors are propagated back through call stacks, encouraging developers to handle failure conditions directly at the site of occurrence.</p>

<h3>Errors Wrapping & Unwrapping</h3>
<p>To add diagnostic context to errors without losing the underlying error details, Go supports error wrapping using <code>fmt.Errorf</code> with the <code>%w</code> verb. You inspect wrapped error structures using the standard <code>errors</code> package:</p>
<pre><code class="language-go">// Wrap an error
return fmt.Errorf("fetching user record: %w", err)

// Inspect error type or value
if errors.Is(err, sql.ErrNoRows) { ... }  // Sentinel check
var dbErr *MyCustomError
if errors.As(err, &dbErr) { ... }          // Type assertion check
</code></pre>

<h3>Panic and Recover</h3>
<p>A <code>panic</code> stops normal execution control flow, executes any deferred functions in the current call stack, and terminates the program with a stack trace. Panics are reserved for unrecoverable errors (e.g., out-of-bounds array access, nil pointer dereferences). You can recover from a panic using the <code>recover()</code> function, which must be called directly inside a deferred function block.</p>
<pre><code class="language-go">func SafeRun() {
    defer func() {
        if r := recover(); r != nil {
            log.Printf("Recovered from panic: %v", r)
        }
    }()
    // Code that might panic
    panic("critical system fail!")
}
</code></pre>`,

  exercises: [
    {
      title: "File Copy with Defer Cleanup",
      description: "Write a function `CopyFile(dstName, srcName string) (written int64, err error)` that copies files, leveraging `defer` to close both files securely.",
      hint: "Make sure you handle file creation and open errors before calling defer, so you don't call Close on nil file pointers."
    },
    {
      title: "Custom Sentinel Errors",
      description: "Define a custom error type `ValidationError` implementing the error interface. Add fields to track which field failed and use `errors.As` to inspect a validation error returned by a parser.",
      hint: "Define `type ValidationError struct { Field string; Msg string }` and implement `func (e ValidationError) Error() string` method."
    }
  ],

  resources: [
    { title: "Defer, Panic, and Recover Blog Post", url: "https://go.dev/blog/defer-panic-and-recover", type: "official" },
    { title: "Working with Errors in Go 1.13", url: "https://go.dev/blog/go1.13-errors", type: "official" },
    { title: "Effective Go: Defer", url: "https://go.dev/doc/effective_go#defer", type: "official" }
  ],

  quiz: [
    {
      question: "Which function is used to catch a panic, and where must it be declared?",
      options: [
        "catch(), inside a standard if-else statement block",
        "recover(), called inside a deferred function block",
        "panic.Recover(), at the very beginning of the main function",
        "errcheck(), inside a compiler macro flag configuration"
      ],
      answer: 1,
      explanation: "`recover()` stops panics, restoring normal program execution. However, it only works if called directly from a deferred function. If called during normal execution, it does nothing and returns nil."
    },
    {
      question: "How should you verify if a returned error matches a specific sentinel error?",
      options: [
        "Using `err == sentinelErr` (since nested wrapping can bypass simple equality checks, prefer `errors.Is(err, sentinelErr)`)",
        "By comparing string values: `err.Error() == sentinelErr.Error()`",
        "Using the type switch mechanism: `switch err.(type)`",
        "By calling the unwrap method manually in a loop"
      ],
      answer: 0,
      explanation: "`errors.Is` traverses the error wrapping tree, checking if any nested error matches the target sentinel value, making it more robust than a direct `==` equality test."
    }
  ]
};
