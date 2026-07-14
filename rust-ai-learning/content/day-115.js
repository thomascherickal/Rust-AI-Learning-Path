// ═══════════════════════════════════════════════════════════════
// DAY 115 — Go Modules, Package Structure & Testing Foundations
// Phase 11, Week 23 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 115, phase: 11, week: 23,
  weekday: "Friday",
  type: "lesson",
  title: "Go Modules, Package Structure & Testing Foundations",
  shortTitle: "Modules & Testing",
  description: "Configure proper Go package layout, hide logic using internal packages, write table-driven unit tests, and measure speed using standard benchmarks.",
  topics: ["module-design", "internal-packages", "testing-package", "table-driven-tests", "benchmarking"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["golang"],

  objectives: [
    "Design standard Go package layouts (e.g., cmd/ and pkg/ internal structural pattern)",
    "Protect and isolate modules using Go's `internal` folder compilation rules",
    "Write unit tests using Go's built-in `testing` package",
    "Structure table-driven test cases to clean up test suites and improve coverage",
    "Author performance benchmarks to measure execution speeds and heap allocations"
  ],

  theory: `<h3>Go Package Layout Guidelines</h3>
<p>While Go doesn't enforce a rigid directory structure, the community has evolved a widely accepted layout for medium-to-large projects:</p>
<ul>
  <li><code>cmd/</code>: Entrypoints for application binaries. Each binary lives in a subdirectory (e.g., <code>cmd/server/main.go</code>).</li>
  <li><code>pkg/</code>: Reusable public libraries which can be imported by other projects.</li>
  <li><code>internal/</code>: Private application packages. Go's compiler strictly prevents external modules from importing anything located inside an <code>internal/</code> folder.</li>
</ul>

<h3>Testing Foundations in Go</h3>
<p>Testing is a first-class citizen in Go. Any file named with a <code>_test.go</code> suffix is skipped during normal runs but executed by <code>go test</code>. Test functions must import the standard <code>testing</code> package and match specific signatures:</p>
<pre><code class="language-go">// math_test.go
func TestAdd(t *testing.T) {
    got := Add(2, 3)
    if got != 5 {
        t.Errorf("Add(2, 3) = %d; want 5", got)
    }
}
</code></pre>

<h3>Table-Driven Tests Pattern</h3>
<p>Table-driven tests are the standard way to write clean test suites in Go. You define a slice of anonymous structs representing input values and expected outputs, then range over them using `t.Run()` to execute subtests:</p>
<pre><code class="language-go">tests := []struct {
    name     string
    a, b, want int
}{
    {"positive", 2, 3, 5},
    {"negative", -1, -1, -2},
    {"zero", 0, 0, 0},
}

for _, tt := range tests {
    t.Run(tt.name, func(t *testing.T) {
        if got := Add(tt.a, tt.b); got != tt.want {
            t.Errorf("Add() = %d, want %d", got, tt.want)
        }
    })
}
</code></pre>

<h3>Writing Performance Benchmarks</h3>
<p>Benchmarks let you measure execution times and allocations. Benchmark functions start with <code>Benchmark</code> and accept a <code>*testing.B</code> receiver. They must loop exactly <code>b.N</code> times to let the testing tool calculate statistics:</p>
<pre><code class="language-go">func BenchmarkAdd(b *testing.B) {
    for i := 0; i &lt; b.N; i++ {
        Add(2, 3)
    }
}
</code></pre>
<p>Run benchmarks using: <code>go test -bench=. -benchmem</code>.</p>`,

  exercises: [
    {
      title: "Table-Driven Test for a Parser",
      description: "Write a function `ParseAge(str string) (int, error)` that converts strings to integers and validates that age is positive (0-120). Add a table-driven test suite validating multiple success and failure inputs.",
      hint: "Verify both returned values (age, error) for each test case, and use helper functions to assert error matches."
    },
    {
      title: "Benchmark String Concatenation",
      description: "Create two benchmarks: one concatenating strings using standard `+` operator, and another using `strings.Builder`. Compare speed and memory allocations.",
      hint: "Run `go test -bench=. -benchmem` to analyze allocations/op metrics."
    }
  ],

  resources: [
    { title: "How to Write Go Code (Testing)", url: "https://go.dev/doc/code#Testing", type: "official" },
    { title: "Table-Driven Tests Wiki", url: "https://github.com/golang/go/wiki/TableDrivenTests", type: "official" },
    { title: "Standard Go Project Layout", url: "https://github.com/golang-standards/project-layout", type: "official" }
  ],

  quiz: [
    {
      question: "What unique compilation rule applies to folders named `internal` in Go?",
      options: [
        "They are compiled into static libraries automatically",
        "They can only contain test files",
        "Their code is private; they can only be imported by packages within the same parent directory tree",
        "They are ignored during production builds"
      ],
      answer: 2,
      explanation: "Go compilers enforce directory access. Any packages located inside an `internal` folder can only be imported by packages that share the parent directory of that `internal` folder, hiding private code structures from foreign modules."
    },
    {
      question: "Why must benchmarking loops run exactly `b.N` times?",
      options: [
        "It is needed for garbage collection runs",
        "The Go testing framework automatically dynamically scales `b.N` to run the loop for a long enough time (typically 1 second) to get a stable, statistically significant sample",
        "It is a placeholder replaced by the compiler with 100",
        "It prevents infinite locks"
      ],
      answer: 1,
      explanation: "The testing framework runs the benchmark multiple times with increasing values of `b.N` until the function runs long enough to evaluate precise average timing and allocation statistics."
    }
  ]
};
