// ═══════════════════════════════════════════════════════════════
// DAY 127 — Go Web Frameworks (Gin/Fiber/Echo) & GORM/Ent ORMs
// Phase 11, Week 26 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 127, phase: 11, week: 26,
  weekday: "Tuesday",
  type: "lesson",
  title: "Go Web Frameworks (Gin/Fiber/Echo) & GORM/Ent ORMs",
  shortTitle: "Go Frameworks & ORMs",
  description: "Explore the Go HTTP ecosystem: compare Gin and Fiber routing engines, model relational data, and perform database migrations with GORM and Ent.",
  topics: ["gin-framework", "fiber-framework", "gorm", "ent-orm", "orm-schema-modeling"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["golang"],

  objectives: [
    "Compare design trade-offs of Go web frameworks (Gin, Fiber, and Echo)",
    "Implement request routing, parameter bindings, and JSON validations in Gin or Fiber",
    "Model data schemas and configure automatic migrations using GORM",
    "Design type-safe entity schemas and query relationships using the Ent framework",
    "Perform database mutations (create, read, update, delete) using GORM models"
  ],

  theory: `<h3>Go Web Frameworks</h3>
<p>While Go's standard library is powerful, frameworks add validation, routing speed, and boilerplate handles for production APIs:</p>
<ul>
  <li><strong>Gin</strong>: High-performance, lightweight web framework using a custom HttpRouter engine. Leverages traditional HTTP handlers.</li>
  <li><strong>Fiber</strong>: Express-like API built on top of Fasthttp (a zero-allocation HTTP engine). Extremely fast, but breaks standard library ` + "`net/http`" + ` compatibility.</li>
  <li><strong>Echo</strong>: Minimalist HTTP engine featuring high extensibility, optimized for REST API building.</li>
</ul>

<h3>Object-Relational Mapping (ORM) in Go</h3>
<p>ORMs translate relational database tables into Go structs and automate queries:</p>
<ul>
  <li><strong>GORM</strong>: The most popular, feature-rich ORM in Go. Uses reflection to build SQL queries dynamically at runtime. It includes auto-migrations, hooks, and pre-loading relationships.</li>
  <li><strong>Ent</strong>: A modern entity framework developed by Facebook. Ent uses code generation to construct a type-safe, graph-based API. Graph structures and queries are checked at compile time, eliminating reflection costs.</li>
</ul>

<h3>GORM Example</h3>
<pre><code class="language-go">type User struct {
    gorm.Model
    Name  string
    Email string `gorm:"uniqueIndex"`
}

db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
db.AutoMigrate(&User{}) // Auto-create tables

// Create
db.Create(&User{Name: "Alice", Email: "alice@example.com"})

// Read
var user User
db.First(&user, "name = ?", "Alice")
</code></pre>`,

  exercises: [
    {
      title: "Gin + GORM CRUD API",
      description: "Build a minimal Book management REST API in Gin, storing books (Title, Author) in PostgreSQL using GORM.",
      hint: "Configure a global DB instance, initialize connections inside `init()`, and query GORM objects inside Gin handler contexts: `c.JSON(200, books)`."
    },
    {
      title: "Ent Type-Safe Schema Configuration",
      description: "Initialize an Ent entity schema for `User` and `Post` (one-to-many relationship), run `ent generate`, and write a script that queries all posts belonging to a user.",
      hint: "Read Ent documentation on edges. Run `go run -mod=mod entgo.io/ent/cmd/ent new User Post` to scaffold schemas."
    }
  ],

  resources: [
    { title: "Gin Web Framework Guide", url: "https://gin-gonic.com/en/docs/", type: "official" },
    { title: "GORM Official Documentation", url: "https://gorm.io/docs/", type: "official" },
    { title: "Ent Entity Framework Documentation", url: "https://entgo.io/", type: "official" }
  ],

  quiz: [
    {
      question: "What is a primary difference between the Ent ORM and the GORM database mapping framework?",
      options: [
        "GORM is compile-time type-safe, while Ent is reflection-based",
        "Ent uses compile-time code generation to provide a type-safe graph-like API, whereas GORM uses runtime reflection to map structs to tables dynamically",
        "GORM only works with SQLite databases",
        "Ent doesn't support transactions"
      ],
      answer: 1,
      explanation: "Ent relies on code generation from schema definitions, producing a fully type-safe graph API where query syntax errors are checked at compile time. GORM relies on struct field tags and reflection at runtime, which is simpler to set up but less safe."
    }
  ]
};
