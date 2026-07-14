// ═══════════════════════════════════════════════════════════════
// DAY 125 — Clean Architecture & Dependency Injection in Go
// Phase 11, Week 25 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 125, phase: 11, week: 25,
  weekday: "Friday",
  type: "lesson",
  title: "Clean Architecture & Dependency Injection in Go",
  shortTitle: "Clean Architecture",
  description: "Organize large Go codebases: enforce boundary interfaces (repositories/use-cases), automate dependencies using compile-time Google Wire code generator.",
  topics: ["clean-architecture", "dependency-injection", "wire-tool", "repository-pattern", "domain-driven-design"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang"],

  objectives: [
    "Differentiate Clean Architecture layers: Entities, Use Cases, Repositories, and Delivery handlers",
    "Model application domains following strict boundary interfaces",
    "Apply dependency injection (DI) manually to wire up structs on startup",
    "Configure Google Wire to generate dependency injection boilerplate code at compile time",
    "Write mock repository structures to isolate unit test suites from external databases"
  ],

  theory: `<h3>Clean Architecture Layers</h3>
<p>Clean Architecture (or Hexagonal Architecture) decouples business logic from external infrastructures (like databases, frameworks, or web delivery layers). Code is organized in concentric layers with dependency arrows pointing inward:</p>
<ol>
  <li><strong>Domain / Entities</strong>: Enterprise-wide business objects and models (e.g., <code>type User struct</code>). Totally independent of external packages.</li>
  <li><strong>Use Cases / Interactors</strong>: Application-specific business rules and operations (e.g., <code>RegisterUserUseCase</code>). Relies on repository interfaces, not concrete databases.</li>
  <li><strong>Interface Adapters / Repositories</strong>: Data access abstractions, controllers, and API handlers. This layer translates database records or HTTP payloads into domain models.</li>
  <li><strong>Infrastructure / Frameworks</strong>: Concrete database drivers (pgx, sql), routers, and web frameworks.</li>
</ol>

<h3>Manual Dependency Injection (DI)</h3>
<p>DI involves passing dependencies explicitly during initialization, rather than having structs construct them internally. This makes testing simpler since you can inject mock implementations easily:</p>
<pre><code class="language-go">// Repository interface
type UserRepository interface {
    Save(user *User) error
}

// Use case relying on the interface
type RegisterUser struct {
    repo UserRepository // injected dependency
}

func NewRegisterUser(repo UserRepository) *RegisterUser {
    return &RegisterUser{repo: repo}
}
</code></pre>

<h3>Compile-time DI with Google Wire</h3>
<p>Manual wiring becomes tedious in large applications. To avoid the runtime performance penalty and debugging ambiguity of reflection-based DI containers (like Uber FX), the Go community uses **Google Wire**. Wire evaluates provider functions at compile time and writes static wiring boilerplate code. You specify provider sets in a <code>wire.go</code> file:</p>
<pre><code class="language-go">//go:build wireinject
package main

func InitializeApp(dbConn *sql.DB) (*Server, error) {
    wire.Build(NewUserRepository, NewRegisterUser, NewServer)
    return nil, nil
}
</code></pre>
<p>Running `wire` generates a corresponding `wire_gen.go` file with all static initialization wiring compiled.</p>`,

  exercises: [
    {
      title: "Manual Mock Repo Isolation",
      description: "Build a Use Case registering users. Create a `MockUserRepository` structure implementing the database interface using in-memory maps, and write unit tests checking edge registration cases without database calls.",
      hint: "Use mock structures to test errors like 'email already registered' easily."
    },
    {
      title: "Google Wire Scaffold Setup",
      description: "Initialize Google Wire in a test project. Define structure providers for Database, Repository, UseCase, and HTTPHandler, and generate wiring using the `wire` command.",
      hint: "Install the command tool: `go install github.com/google/wire/cmd/wire@latest` before running go generate."
    }
  ],

  resources: [
    { title: "Google Wire DI Tool Guide", url: "https://github.com/google/wire", type: "official" },
    { title: "Clean Architecture in Go (Community Article)", url: "https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html", type: "article" }
  ],

  quiz: [
    {
      question: "Why does Google Wire compile-time DI scale better in production Go apps than dynamic runtime reflection frameworks?",
      options: [
        "Google Wire compiles code into binary WebAssembly",
        "It eliminates runtime reflection penalties and dynamic dependency graph resolution failures by generating standard static Go code checked at compile-time",
        "It operates directly on raw SQL databases",
        "It prevents CPU pipeline branching"
      ],
      answer: 1,
      explanation: "Google Wire runs at compile-time, checking dependencies and writing standard static Go code. This ensures zero runtime overhead, compiles without performance costs, and surfaces missing dependencies as standard compiler errors rather than runtime crashes."
    }
  ]
};
