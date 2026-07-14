// ═══════════════════════════════════════════════════════════════
// DAY 120 — Go Reflection, Generics & Metaprogramming
// Phase 11, Week 24 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 120, phase: 11, week: 24,
  weekday: "Friday",
  type: "lesson",
  title: "Go Reflection, Generics & Metaprogramming",
  shortTitle: "Reflection & Generics",
  description: "Deep dive into dynamic Go: inspect structures via reflection, build reusable structures with Generics (type parameters/constraints), and compile-time code generation.",
  topics: ["reflect-package", "generics-type-params", "type-constraints", "any-interface", "code-generation"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang"],

  objectives: [
    "Explain when to use reflection (dynamic inspection) versus generics (compile-time safety)",
    "Use Go's `reflect` package to inspect struct fields, read tags, and call methods dynamically",
    "Define type parameters and custom type constraints using generics",
    "Implement reusable data structures (e.g., generic stacks or concurrent maps)",
    "Use `go generate` combined with tools like `stringer` to automate code generation"
  ],

  theory: `<h3>Generics: Compile-Time Safety</h3>
<p>Introduced in Go 1.18, **Generics** enable writing functions and data structures that operate on a range of types, avoiding interface conversion runtime costs and code duplication. Generics use type parameters enclosed in square brackets <code>[T any]</code>:</p>
<pre><code class="language-go">// Generic Slice filter function
func Filter[T any](slice []T, predicate func(T) bool) []T {
    var result []T
    for _, v := range slice {
        if predicate(v) {
            result = append(result, v)
        }
    }
    return result
}
</code></pre>
<p>You can define <strong>Type Constraints</strong> to restrict types allowed (e.g., using <code>comparable</code> for map keys, or custom interfaces defining numeric types):</p>
<pre><code class="language-go">type Number interface {
    int | int64 | float64
}
</code></pre>

<h3>Reflection: Dynamic Runtime Inspection</h3>
<p>The <code>reflect</code> package allows program inspection and modification based on dynamic types. Reflection trades compile-time safety and performance for flexibility, and is the engine behind JSON parsers and SQL drivers. The two main types are <code>reflect.Type</code> (variables' types) and <code>reflect.Value</code> (variables' actual values):</p>
<pre><code class="language-go">t := reflect.TypeOf(myStruct)
v := reflect.ValueOf(myStruct)

for i := 0; i &lt; t.NumField(); i++ {
    field := t.Field(i)
    val := v.Field(i)
    fmt.Printf("Field: %s, Tag: %s, Value: %v\n", field.Name, field.Tag.Get("json"), val)
}
</code></pre>

<h3>Metaprogramming & Code Generation</h3>
<p>Go minimizes runtime overhead by promoting compile-time code generation. Prefixing files with <code>//go:generate &lt;command&gt;</code> tells the compiler to run code generators when you execute <code>go generate ./...</code> (e.g., converting integer constants into printable enum strings using `stringer`).</p>`,

  exercises: [
    {
      title: "Generic Stack Implementation",
      description: "Design a generic `Stack[T any]` structure with methods `Push(val T)`, `Pop() (T, error)`, and `Len() int` using slices.",
      hint: "Remember to lock with a Mutex if you plan to access the stack from concurrent goroutines."
    },
    {
      title: "Reflection Struct Printer",
      description: "Write a function `PrintStructTags(s any)` that dynamically parses any struct using reflection, and logs field names along with custom tags.",
      hint: "Check `reflect.TypeOf(s).Kind()` to verify the input is actually a struct before analyzing fields."
    }
  ],

  resources: [
    { title: "An Introduction to Generics in Go", url: "https://go.dev/blog/intro-generics", type: "official" },
    { title: "The Laws of Reflection in Go", url: "https://go.dev/blog/laws-of-reflection", type: "official" },
    { title: "Go Generate Code Automation Guide", url: "https://go.dev/blog/generate", type: "official" }
  ],

  quiz: [
    {
      question: "What is a primary benefit of using Generics over interfaces with empty typings (any) in data structures?",
      options: [
        "Generics compile directly into Python scripts",
        "Generics enforce compile-time type safety, eliminating type assertions and interface allocation overheads",
        "Generics bypass runtime GC sweeps",
        "Generics can only be used on strings"
      ],
      answer: 1,
      explanation: "Using empty interfaces (`any`) requires casting values back using type assertions at runtime, adding performance overhead and risks of runtime panics. Generics check types at compile-time, producing optimized and safe execution pipelines."
    },
    {
      question: "Which keyword constraint is pre-declared by Go to restrict types to those supporting comparison operators (== and !=)?",
      options: [
        "any",
        "comparable",
        "ordered",
        "numeric"
      ],
      answer: 1,
      explanation: "The `comparable` constraint is built into Go's compiler. It restricts type parameters to those that can serve as keys in maps or work with standard equality checks."
    }
  ]
};
