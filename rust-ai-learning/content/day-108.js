// ═══════════════════════════════════════════════════════════════
// DAY 108 — Pointers, Structs, Arrays, Slices & Maps in Go
// Phase 11, Week 22 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 108, phase: 11, week: 22,
  weekday: "Wednesday",
  type: "lesson",
  title: "Pointers, Structs, Arrays, Slices & Maps in Go",
  shortTitle: "Data Structures in Go",
  description: "Understand Go's data containers: pointers, custom structs, arrays, dynamic slices, key-value maps, and memory allocations.",
  topics: ["pointers", "structs", "arrays", "slices", "maps", "memory-layout"],
  estimatedTime: "4 hours",
  difficulty: "beginner",
  techPills: ["golang"],

  objectives: [
    "Explain the role of pointers (*) and address-of operators (&) in memory management and function arguments",
    "Model nested domain structures using custom struct definitions and type keywords",
    "Compare fixed-size arrays with dynamic slices, analyzing backing arrays and capacity resizing",
    "Utilize make() and append() functions to allocate and expand slices efficiently",
    "Perform insert, search, delete, and existence checks on Go maps"
  ],

  theory: `<h3>Pointers in Go</h3>
<p>Like C and Rust, Go supports pointers, allowing you to pass references to variables rather than copying their values. However, Go has <strong>no pointer arithmetic</strong> (unless using the unsafe package), which prevents common memory manipulation exploits. The <code>&</code> operator fetches a variable's address, and the <code>*</code> operator dereferences it to read or modify the underlying value.</p>

<h3>Arrays vs. Slices</h3>
<p>An array has a fixed size defined at compile-time (e.g., <code>[5]int</code>). A slice (e.g., <code>[]int</code>) is a dynamic, flexible window into a backing array. Structurally, a slice header contains three parts: a pointer to the backing array, a length (number of elements currently in the slice), and a capacity (number of elements the backing array can hold before reallocation).</p>
<pre><code class="language-go">// Slice declaration and initialization
s := make([]int, 0, 10)  // len=0, cap=10 allocated
s = append(s, 1, 2, 3)   // len=3, cap=10

// Creating slices from arrays
arr := [5]int{10, 20, 30, 40, 50}
subSlice := arr[1:4]     // contains [20, 30, 40], len=3, cap=4
</code></pre>

<h3>Maps: Key-Value Collections</h3>
<p>Maps are hash table implementations in Go. Declared using <code>map[KeyType]ValueType</code>, maps must be allocated via the <code>make()</code> function before insertion. Checking key existence uses the 'comma ok' syntax:</p>
<pre><code class="language-go">// Initialize map
scores := make(map[string]int)
scores["Alice"] = 95

// Lookup and check existence
score, ok := scores["Bob"]
if !ok {
    fmt.Println("Bob not found")
}

// Delete key
delete(scores, "Alice")
</code></pre>

<h3>Structs: Custom Schemas</h3>
<p>Structs group fields together under a single type identifier. Go does not have classes; structs are the primary structure representing domain data models.</p>
<pre><code class="language-go">type User struct {
    ID    int
    Name  string
    Email string
}
</code></pre>`,

  exercises: [
    {
      title: "Unique Element Extractor",
      description: "Write a function `unique(elements []string) []string` that filters duplicates from a slice of strings using a map.",
      hint: "Use a map as a set, where the map key is the string and the value is a boolean or empty struct `struct{}`."
    },
    {
      title: "Modify Struct via Pointer",
      description: "Create a struct `Employee` with field `Salary`. Write a function `GiveRaise(emp *Employee, amount float64)` to update the employee's salary in-place.",
      hint: "Accept a pointer parameter so modifications persist outside the function's scope."
    }
  ],

  resources: [
    { title: "A Tour of Go: More Types", url: "https://go.dev/tour/moretypes/1", type: "official" },
    { title: "Go Slices: Usage and Internals", url: "https://go.dev/blog/slices-intro", type: "official" },
    { title: "Effective Go: Allocation with make() and new()", url: "https://go.dev/doc/effective_go#allocation_make", type: "official" }
  ],

  quiz: [
    {
      question: "What happens when you append to a slice whose length equals its capacity?",
      options: [
        "Go throws a runtime panic: 'slice out of bounds'",
        "Go allocates a new, larger backing array (usually doubling the capacity), copies the existing elements over, and updates the slice header",
        "The compiler throws a compilation error",
        "Go automatically wraps around and overwrites the first element"
      ],
      answer: 1,
      explanation: "When a slice capacity is exceeded, Go allocates a new, larger backing array, copies the existing items, adds the new element, and returns a new slice pointing to the new memory chunk."
    },
    {
      question: "Which of the following is correct regarding map access in Go?",
      options: [
        "Accessing a missing key returns `nil` for all value types",
        "Accessing a missing key throws a runtime crash",
        "Accessing a missing key returns the zero value of the map's value type; existence can be checked using the 'comma ok' syntax",
        "Maps automatically insert missing keys on access"
      ],
      answer: 2,
      explanation: "Go maps do not crash or return nil if a key is missing; instead, they return the zero value of the value type. To check if a key actually exists, use the multi-value assignment check: `val, ok := myMap[key]`."
    }
  ]
};
