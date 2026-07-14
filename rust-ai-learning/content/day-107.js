// ═══════════════════════════════════════════════════════════════
// DAY 107 — Go Syntax, Basic Types, Control Flow & Functions
// Phase 11, Week 22 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 107, phase: 11, week: 22,
  weekday: "Tuesday",
  type: "lesson",
  title: "Go Syntax, Basic Types, Control Flow & Functions",
  shortTitle: "Go Syntax & Types",
  description: "Master basic Go syntax: variable declarations, standard types, control flow structures, and writing functions with multiple return values.",
  topics: ["syntax", "types", "control-flow", "functions", "multiple-returns"],
  estimatedTime: "4 hours",
  difficulty: "beginner",
  techPills: ["golang"],

  objectives: [
    "Identify the differences between implicit variable declarations (:=) and explicit declarations (var)",
    "Differentiate numeric types, strings, booleans, and zero-value defaults in Go",
    "Construct loop structures using Go's single keyword: 'for' (simulating standard, while, and infinite loops)",
    "Write conditional blocks using if-else structures with inline variable declarations",
    "Design functions that return multiple values, and handle potential errors cleanly"
  ],

  theory: `<h3>Variable Declarations & Types</h3>
<p>Go supports both explicit and implicit variable initialization. Inside functions, the short declaration syntax <code>:=</code> lets the compiler infer the variable's type. Variables declared without initial values receive their type's default <strong>zero value</strong> (e.g., <code>0</code> for integers, <code>""</code> for strings, <code>false</code> for booleans, and <code>nil</code> for pointers/slices/maps).</p>
<pre><code class="language-go">var a int = 10     // Explicit declaration
b := "hello"       // Implicit, type string inferred
var c float64      // Zero value initialized to 0.0
</code></pre>

<h3>Go Control Flow: The Single Loop Keyword</h3>
<p>In Go, there is only one looping primitive: <code>for</code>. There are no <code>while</code> or <code>do-while</code> keywords. The single <code>for</code> keyword serves multiple loop patterns by omitting clauses:</p>
<pre><code class="language-go">// Standard three-clause loop
for i := 0; i &lt; 10; i++ { ... }

// Conditional loop (equivalent to a 'while' loop)
for x &lt; 100 { ... }

// Infinite loop
for { ... }
</code></pre>

<h3>If-Else with Inline Statements</h3>
<p>Go allows an optional initialization statement to run before checking the boolean condition. Any variables created in this initialization block are scoped exclusively to the if/else blocks.</p>
<pre><code class="language-go">if val, err := queryDB(); err != nil {
    // val and err are accessible here
    log.Println(err)
} else {
    // val is accessible here
    fmt.Println(val)
}
// val and err are NOT accessible here
</code></pre>

<h3>Functions & Multiple Return Values</h3>
<p>Go functions support returning multiple parameters. This capability is deeply integrated with Go's error propagation paradigm: functions return the desired result alongside a potential error value, forcing developers to deal with failures immediately.</p>
<pre><code class="language-go">func divide(a, b float64) (float64, error) {
    if b == 0 {
        return 0, fmt.Errorf("division by zero")
    }
    return a / b, nil
}
</code></pre>`,

  exercises: [
    {
      title: "Fibonacci Sequence Generator",
      description: "Write a function `fibonacci(n int) ([]int, error)` that generates the first N numbers of the Fibonacci sequence. The function should return an error if N is negative.",
      hint: "Create a slice initialized with the base values `[0, 1]` and append new values using a simple `for` loop."
    },
    {
      title: "FizzBuzz with Multiple Returns",
      description: "Implement a function `fizzbuzz(n int) (string, bool)` returning the Fizz/Buzz/FizzBuzz string and a boolean indicating whether the number matched any condition.",
      hint: "Use inline if declarations and switch statements to test modulo operations."
    }
  ],

  resources: [
    { title: "A Tour of Go: Flow Control", url: "https://go.dev/tour/flowcontrol/1", type: "official" },
    { title: "Effective Go: Variables & Declarations", url: "https://go.dev/doc/effective_go#variables", type: "official" },
    { title: "Go Syntax Reference Guide", url: "https://go.dev/ref/spec", type: "official" }
  ],

  quiz: [
    {
      question: "Which loop constructs does Go support natively?",
      options: [
        "for, while, and do-while loops",
        "only the 'for' loop keyword (which can be configured to act as while or infinite loops)",
        "for loops and foreach loops",
        "only recursion models (no loop keywords exist)"
      ],
      answer: 1,
      explanation: "Go intentionally limits loop design to the single keyword `for`. By modifying the clauses, it covers standard iteration, conditional checks (while loops), and infinite processing pipelines, reducing language syntax overhead."
    },
    {
      question: "What is the zero value of an uninitialized string variable in Go?",
      options: [
        "nil",
        "undefined",
        "An empty string (\"\")",
        "\"nil\""
      ],
      answer: 2,
      explanation: "Go initializes uninitialized variables to their zero value. For string variables, the zero value is the empty string `\"\"`."
    }
  ]
};
