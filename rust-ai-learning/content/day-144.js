// ═══════════════════════════════════════════════════════════════
// DAY 144 — PROJECT 55: Decentralized Federated RAG Mesh — Part 3
// Phase 12, Week 29 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 144, phase: 12, week: 29,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 55: Decentralized Federated RAG Mesh — Part 3: Distributed Retrieval & Candle LLM",
  shortTitle: "Decentralized RAG",
  description: "Capstone 3 Final Stage: Implement federated search routing across the P2P mesh, and synthesize the aggregate context using a local Candle LLM written in Rust.",
  topics: ["distributed-retrieval", "candle-inference", "rust-candle", "federated-rag"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["rust", "golang", "ai", "candle"],

  objectives: [
    "Assemble the distributed query routing engine in Go",
    "Broadcast vector search queries across libp2p stream channels to neighbor nodes",
    "Consolidate local and remote nearest neighbor match lists using score ranking algorithms",
    "Develop a Rust-based local inference service using the Candle framework to execute model calculations",
    "Generate answers by feeding query prompts and retrieved context payloads to the Rust service"
  ],

  theory: `<h3>Federated Vector Queries</h3>
<p>In the final phase of Capstone 3, we wire together the libp2p network layer (from Day 142) and the local pgvector database stores (from Day 143) to implement distributed querying. When a node receives a query, it:</p>
<ol>
  <li>Computes the query embedding and performs a local pgvector search.</li>
  <li>Concurrently broadcasts the query vector over libp2p streams to all connected neighbor peers.</li>
  <li>Each peer runs a local pgvector query and returns its top matches.</li>
  <li>The initiating node collects and ranks all retrieved chunks by distance score.</li>
  <li>It routes the aggregated context to a local **Rust Candle** service to synthesize the final answer.</li>
</ol>`,

  project: {
    icon: "🏆",
    num: 55,
    title: "Decentralized RAG Mesh: Distributed Query & Inference Engine",
    requirements: [
      "Integrate libp2p communication and pgvector database searches into a unified Go binary",
      "Write a distributed search protocol: query vectors are sent over libp2p stream channels, and JSON responses return matches",
      "Consolidate and rank retrieved chunks using distance scores, selecting the top 3 matches",
      "Build a Rust-native inference service using Candle to run completions on a local quantized model (e.g. Qwen-2)",
      "Verify the system retrieves and answers queries based on context documents stored on remote nodes"
    ],
    deliverables: [
      "Go source code (`query.go`) implementing P2P query routing and response ranking",
      "Rust source code (`main.rs`) for the Candle model inference service",
      "Console execution logs showing: User query -> P2P broadcast -> Node B/C return remote matches -> Rust Candle generates final answer"
    ],
    steps: [
      "In the Go project, define a gRPC or custom libp2p stream handler named `/query/1.0.0`",
      "When a query arrives, write the query vector to a byte slice and send it over active peer streams",
      "Implement the query response collector: rank results using a priority queue based on distance scores",
      "In the Rust sub-project, add dependencies: `candle-core`, `candle-transformers` to Cargo.toml",
      "Write Rust code to load a quantized model (e.g., Qwen-2 GGUF) and implement a simple HTTP or gRPC completion socket",
      "In Go, make an HTTP call to the Rust Candle service, passing the aggregated context and query prompt",
      "Launch three nodes locally, seed documents on Node B, execute a query on Node A, and verify Node A retrieves context from Node B and synthesizes the correct answer"
    ]
  },

  exercises: [
    {
      title: "Add Query Cache Layer",
      description: "Extend your query engine: implement a local cache mapping search strings to previously aggregated contexts, bypassing P2P broadcasts if a matching query is repeated within 5 minutes.",
      hint: "Use a thread-safe map protected by a sync.RWMutex, or use an in-memory cache library."
    }
  ],

  resources: [
    { title: "Candle: Rust ML Framework Documentation", url: "https://github.com/huggingface/candle", type: "official" },
    { title: "Decentralized Query Protocols with libp2p", url: "https://libp2p.io/", type: "official" }
  ],

  quiz: [
    {
      question: "What is a primary advantage of running model inference using the Rust Candle framework instead of Python-based PyTorch in production edge nodes?",
      options: [
        "Candle only runs on cloud GCP platforms",
        "It compiles into a single static binary with a minimal memory footprint and zero external Python runtime dependencies, making it ideal for resource-constrained edge deployments",
        "Candle translates models to JavaScript automatically",
        "Candle is faster because it does not support GPU execution"
      ],
      answer: 1,
      explanation: "Candle is a minimalist, pure-Rust ML framework. It allows building self-contained inference binaries that run without Python environment setups, reducing memory footprints and simplifying edge deployments."
    }
  ]
};
