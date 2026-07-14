// ═══════════════════════════════════════════════════════════════
// DAY 106 — PROJECT 41: Go Dev Environment & Tooling
// Phase 11, Week 22 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 106, phase: 11, week: 22,
  weekday: "Monday",
  type: "project",
  title: "PROJECT 41: Go Dev Environment & Tooling",
  shortTitle: "Go Env & Tooling",
  description: "Set up the Go development environment, understand modules and workspaces, configure golangci-lint, and dockerize a basic Go application.",
  topics: ["go-toolchain", "go-modules", "docker", "golangci-lint", "workspaces"],
  estimatedTime: "4 hours",
  difficulty: "beginner",
  techPills: ["golang", "docker"],

  objectives: [
    "Configure a fully working Go development workspace, verified with basic compilation",
    "Understand the purpose and structure of go.mod and go.sum for dependency management",
    "Use Go workspaces (go.work) to manage multi-module developments locally",
    "Configure golangci-lint to enforce formatting and catch common static bugs",
    "Write a multi-stage Dockerfile that builds a minimal production Go binary"
  ],

  theory: `<h3>Introduction to Go Toolchain</h3>
<p>Unlike languages that rely on external packaging managers or separate build systems, Go includes its entire suite of developer tools natively: compilers, package runners, test runners, code formatters, and dependency tracking are all built into the <code>go</code> binary. A key design principle of Go is simplicity and standardization — there is one official formatting style, one package structure, and one tool for building code.</p>

<h3>Go Modules (` + "`go.mod`" + `)</h3>
<p>Dependencies in Go are managed using <strong>Modules</strong>. A module is a collection of related packages released together. The root of a module contains a <code>go.mod</code> file specifying the module's path and dependencies, alongside a <code>go.sum</code> file listing SHA-256 checksums of imported modules to guarantee build reproducibility and security.</p>
<pre><code class="language-go">// Example go.mod file
module github.com/username/myproject

go 1.21

require (
    github.com/google/uuid v1.4.0
)
</code></pre>

<h3>Multi-Module Workspaces (` + "`go.work`" + `)</h3>
<p>When developing multiple modules together (e.g., a shared core library module and a web service module), Go uses workspaces. Running <code>go work init [modules...]</code> creates a <code>go.work</code> file which signals to the Go toolchain that packages from local directories should satisfy import statements rather than fetching published modules online.</p>

<h3>Go Dockerization: Multi-stage Build Pattern</h3>
<p>Go compiles into a single, self-contained static binary. Therefore, production Docker images do not need the Go SDK, compiler, or source files. We use multi-stage builds to compile the app in a Go environment, then copy the compiled binary into a minimal scratch or alpine image. This yields tiny container images (frequently <20MB) with an extremely small security attack surface.</p>`,

  project: {
    icon: "🐹",
    num: 41,
    title: "Go Dev Environment & Tooling Setup",
    requirements: [
      "A Go workspace folder containing two distinct local modules: a 'mathutils' library and an 'app' binary module",
      "The 'app' module must import and use a function from the local 'mathutils' module via a go.work file",
      "Configure a golangci-lint configuration file (.golangci.yml) in the project root",
      "A multi-stage Dockerfile building the app module into a minimal alpine image"
    ],
    deliverables: [
      "Completed directory containing: go.work, mathutils/go.mod, mathutils/math.go, app/go.mod, app/main.go, .golangci.yml, and Dockerfile",
      "Console output showing the app compiling and running, plus output from golangci-lint showing zero errors"
    ],
    steps: [
      "Install Go (v1.20+) and check version via command-line: `go version`",
      "Create project structure: directories mathutils/ and app/ in a parent workspace directory",
      "Initialize both modules: run `go mod init mathutils` inside mathutils/ and `go mod init app` inside app/",
      "Create a basic library function in mathutils/math.go (e.g., `Add(a, b int) int`)",
      "Initialize a workspace in the root: `go work init ./mathutils ./app`",
      "Write app/main.go to import 'mathutils' and call its exported Add function",
      "Create a standard `.golangci.yml` linting configuration enabling errcheck, staticcheck, and govet linters",
      "Write a multi-stage Dockerfile using `golang:alpine` for build stage and `alpine:latest` for target stage",
      "Build and run the Docker container to verify the static binary runs correctly"
    ]
  },

  exercises: [
    {
      title: "Introduce a Dependency from GitHub",
      description: "Initialize third-party packages. Add the popular package `github.com/google/uuid` to the app module, generate a UUID in main.go, and run `go mod tidy` to clean and update the go.mod and go.sum files.",
      hint: "Make sure you run `go get github.com/google/uuid` inside the app/ directory, then tidy with `go mod tidy` so the build cache registers the module."
    }
  ],

  resources: [
    { title: "Go Modules Reference", url: "https://go.dev/doc/modules/managing-dependencies", type: "official" },
    { title: "Go Workspaces Wiki", url: "https://go.dev/doc/tutorial/workspaces", type: "official" },
    { title: "golangci-lint Documentation", url: "https://golangci-lint.run/", type: "tool" },
    { title: "Dockerizing Go Applications", url: "https://docs.docker.com/language/golang/build-images/", type: "official" }
  ],

  quiz: [
    {
      question: "What is the primary role of the `go.sum` file in Go projects?",
      options: [
        "It acts as a lockfile tracking local compile cache paths",
        "It maintains cryptographic checksums of external modules to guarantee dependencies have not been modified or compromised since initialization",
        "It holds metadata tags for runtime reflection packages",
        "It determines execution flags for compiler optimizations"
      ],
      answer: 1,
      explanation: "Go modules use the `go.sum` file to record SHA-256 hashes of all dependency versions downloaded. During builds, Go verifies downloaded sources against these signatures to ensure they have not been secretly modified (e.g., via MITM or modified repositories), guaranteeing reproducible and secure builds."
    }
  ]
};
