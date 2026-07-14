// ═══════════════════════════════════════════════════════════════
// DAY 110 — Methods, Interfaces & Object-Oriented Patterns in Go
// Phase 11, Week 22 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 110, phase: 11, week: 22,
  weekday: "Friday",
  type: "lesson",
  title: "Methods, Interfaces & Object-Oriented Patterns in Go",
  shortTitle: "Methods & Interfaces",
  description: "Master Go's approach to polymorphism: custom methods on structures, implicit interface satisfaction, and composition via struct embedding.",
  topics: ["methods", "interfaces", "struct-embedding", "polymorphism", "implicit-satisfaction"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["golang"],

  objectives: [
    "Write custom methods for Go structs, explaining value vs. pointer receivers",
    "Define Go interfaces and understand how types satisfy them implicitly (without an 'implements' keyword)",
    "Apply struct embedding to implement composition patterns, avoiding inheritance hierarchies",
    "Design extensible code utilizing interfaces as function and method parameter contracts",
    "Perform type assertions and type switch controls to identify underlying concrete types from interface references"
  ],

  theory: `<h3>Methods in Go</h3>
<p>Methods are functions declared with a special receiver argument. Receivers can be value-based or pointer-based:</p>
<ul>
  <li><strong>Value Receivers</strong> receive a copy of the structure. Changing values inside the method does not affect the original caller.</li>
  <li><strong>Pointer Receivers</strong> receive a reference to the struct. Modifying struct values updates the caller's memory directly. Always use pointer receivers if you need to mutate state, or if the struct contains large datasets to avoid copying overhead.</li>
</ul>
<pre><code class="language-go">type Circle struct {
    Radius float64
}

// Value receiver
func (c Circle) Area() float64 {
    return 3.14159 * c.Radius * c.Radius
}

// Pointer receiver
func (c *Circle) Scale(factor float64) {
    c.Radius *= factor
}
</code></pre>

<h3>Implicit Interfaces</h3>
<p>Interfaces in Go are set of method signatures. There is no <code>implements</code> keyword. A type satisfies an interface implicitly simply by implementing all of its declared methods. This facilitates decoupled architectures and mock testing.</p>
<pre><code class="language-go">type Reader interface {
    Read() (string, error)
}

type File struct {
    Name string
}

// File satisfies Reader implicitly
func (f File) Read() (string, error) {
    return "file content", nil
}
</code></pre>

<h3>Composition via Struct Embedding</h3>
<p>Go has no class inheritance. Instead, it promotes composition. Placing a type anonymously inside a struct embeds its fields and methods, making them directly available on the container structure.</p>
<pre><code class="language-go">type Person struct {
    Name string
}

type Employee struct {
    Person // Embedded struct
    Salary float64
}

// Methods from Person are automatically promoted to Employee
emp := Employee{Person: Person{Name: "Bob"}, Salary: 50000}
fmt.Println(emp.Name) // "Bob" accessed directly
</code></pre>`,

  exercises: [
    {
      title: "Shape Interface & Polymorphic Area Calculator",
      description: "Define a `Shape` interface with an `Area() float64` method. Implement the shape interface for a `Rectangle` and a `Circle`, and write a function `TotalArea(shapes []Shape) float64` that computes their aggregated size.",
      hint: "Create the shapes interface, write standard methods for the structures, and range over the slice to aggregate output."
    },
    {
      title: "Logger Decorator Pattern",
      description: "Create a `Logger` interface with a `Log(msg string)` method. Embed a basic logger into an `EventLogger` struct, adding prefix formatting before logging.",
      hint: "Use composition to extend logging capability without rewriting string functions."
    }
  ],

  resources: [
    { title: "Go Interfaces Reference", url: "https://go.dev/tour/methods/9", type: "official" },
    { title: "Effective Go: Interfaces & Receivers", url: "https://go.dev/doc/effective_go#interfaces", type: "official" },
    { title: "Composition Over Inheritance in Go", url: "https://golangbot.com/structs-instead-of-classes/", type: "article" }
  ],

  quiz: [
    {
      question: "How does a type in Go announce that it implements a specific interface?",
      options: [
        "By writing: `type MyType struct implements MyInterface`",
        "It does not announce it; Go uses implicit satisfaction where if MyType implements all methods declared in MyInterface, it automatically satisfies it",
        "By registering the type inside the main package init() function",
        "By calling the typecast interface binder tool"
      ],
      answer: 1,
      explanation: "Go interfaces are satisfied implicitly. This design eliminates explicit boilerplate bindings. As long as a concrete type's method set encompasses the methods defined by an interface, it can be passed anywhere that interface is required."
    },
    {
      question: "When should you prefer a pointer receiver over a value receiver for a struct method?",
      options: [
        "Only when the struct has primitive integer fields",
        "When the method needs to modify the receiver struct itself, or to avoid copying a large struct on every call",
        "Value receivers should never be used because they are slower in all cases",
        "Pointers are only for microservices and API gateways"
      ],
      answer: 1,
      explanation: "Pointer receivers allow methods to mutate the underlying struct data, and they avoid copying struct fields into memory on every function call (crucial for large structures)."
    }
  ]
};
