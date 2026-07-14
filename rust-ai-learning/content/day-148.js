// ═══════════════════════════════════════════════════════════════
// DAY 148 — PROJECT 57: Autonomous Agentic IDE Copilot — Part 1
// Phase 12, Week 30 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 148, phase: 12, week: 30,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 57: Autonomous Agentic IDE Copilot — Part 1: AST Parser & LSP Integration",
  shortTitle: "LSP AST Parser",
  description: "Begin Capstone 5: Write a high-performance LSP-compatible client in Go, wrapping a Rust-based AST compiler tree parser to extract code scopes.",
  topics: ["ast-parsing", "lsp-protocol", "rust-ast-analyzer", "code-tokens"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang", "rust"],

  objectives: [
    "Design AST tree parsing utilities using Rust `syn` and `quote` packages",
    "Interact with Language Server Protocol (LSP) servers over JSON-RPC channels",
    "Construct a Go-based LSP client querying diagnostic alerts and document updates",
    "Extract code context structures (functions, structs, variables) dynamically",
    "Optimize communication speeds between Go and Rust AST utilities"
  ],

  theory: `<h3>Language Server Protocol (LSP)</h3>
<p>The Language Server Protocol (LSP) standardizes editor-tool communication. Rather than editors writing custom code parsers for every language, LSP servers run in the background, communicating over JSON-RPC. They analyze files, returning diagnostics (compilation errors), auto-complete suggestions, and code symbols (definition locations).</p>

<h3>AST Parsing with Rust</h3>
<p>To analyze code structures (like identifying the lines of a target function), we construct an Abstract Syntax Tree (AST). Rust's <code>syn</code> and <code>proc-macro2</code> libraries allow parsing source code into structured tokens, making it easy to analyze code syntax programmatically.</p>`,

  project: {
    icon: "⚙️",
    num: 57,
    title: "Autonomous IDE Agent: LSP & AST Plane",
    requirements: [
      "A Rust library using `syn` to parse Rust source code and extract all defined function blocks and struct names",
      "A Go command-line tool that launches an LSP server (e.g. `gopls` or `rust-analyzer`) and connects over stdin/stdout using JSON-RPC",
      "Send document synchronization requests: announce document changes and read diagnostic compilations",
      "Query definitions: resolve the exact line numbers of target code tokens",
      "Interface the Go orchestrator and the Rust AST parser using CGO or RPC calls"
    ],
    deliverables: [
      "Rust source code (`parser.rs`) compiling into a shared object or queried over IPC",
      "Go reverse client source code (`lsp_client.go`) managing JSON-RPC connections",
      "JSON log outputs showing extracted code scopes and active compiler diagnostics"
    ],
    steps: [
      "Create project folder, structure `rust_ast/` and `go_client/`",
      "In `rust_ast/Cargo.toml`, add dependencies: `syn`, `quote`, `proc-macro2`",
      "Write parser code using `syn::parse_file` to print struct names and function boundaries",
      "In `go_client/`, write the JSON-RPC connector: launch a child process (`exec.Command(\"gopls\")`) and redirect stdin/stdout pipes",
      "Implement the `initialize` handshake message payload",
      "Implement the `textDocument/didOpen` notification to load active file contents",
      "Verify the client receives diagnostic messages (e.g. warnings, compiler errors) returned by the LSP server"
    ]
  },

  exercises: [
    {
      title: "Add Hover Documentation Query",
      description: "Extend your Go LSP client to support the `textDocument/hover` method, returning the documentation string of the token under the active cursor.",
      hint: "Format parameter positions (`line`, `character` index coordinates) inside the JSON-RPC request."
    }
  ],

  resources: [
    { title: "Language Server Protocol Specification", url: "https://microsoft.github.io/language-server-protocol/specifications/lsp/3.17/specification/", type: "official" },
    { title: "syn: Rust Parser for Source Code", url: "https://docs.rs/syn/latest/syn/", type: "official" }
  ],

  quiz: [
    {
      question: "Which transport and message payload formats does the LSP standard use for client-server communication?",
      options: [
        "gRPC and Protobuf",
        "JSON-RPC over stdin/stdout or socket streams",
        "HTTP/2 and XML",
        "FlatBuffers over UDP"
      ],
      answer: 1,
      explanation: "LSP uses JSON-RPC 2.0 payloads. Communication is typically handled via stdin/stdout pipes of the spawned server process, or over standard TCP socket connections."
    }
  ]
};
