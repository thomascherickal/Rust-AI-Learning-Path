// ═══════════════════════════════════════════════════════════════
// DAY 143 — PROJECT 55: Decentralized Federated RAG Mesh — Part 2
// Phase 12, Week 29 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 143, phase: 12, week: 29,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 55: Decentralized Federated RAG Mesh — Part 2: Local pgvector Embeddings",
  shortTitle: "pgvector Indexer",
  description: "Capstone 3 Continued: Configure node-local database stores using pgvector, enabling semantic indexing of local documents and similarity searches on incoming query fragments.",
  topics: ["pgvector-go", "local-vector-store", "semantic-search", "distributed-indexing"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang", "ai", "database"],

  objectives: [
    "Configure local PostgreSQL instances equipped with the `pgvector` extension",
    "Model document schema tables storing text chunks, source metadata, and high-dimensional vectors",
    "Interact with database vectors using Go SQL drivers and `pgvector-go` types",
    "Generate and insert document embeddings using local Ollama API endpoints",
    "Develop parameterized SQL queries executing cosine distance similarity searches against local tables"
  ],

  theory: `<h3>Local Vector Storage for P2P Nodes</h3>
<p>Each node in the federated RAG mesh needs a local database to store text chunks and vector embeddings. Relational databases equipped with vector search extensions (like PostgreSQL with <strong>pgvector</strong>) are ideal here. This setup lets each node manage its data using a standard, lightweight relational engine while running Approximate Nearest Neighbor (ANN) searches locally.</p>

<h3>Go pgvector Integration</h3>
<p>The <code>github.com/pgvector/pgvector-go</code> library maps Go float slices to PostgreSQL vector parameters. It supports various vector distance metrics: Cosine Distance (<code><=></code>), L2 Distance (<code><-></code>), and Inner Product (<code><#></code>).</p>`,

  project: {
    icon: "🗄️",
    num: 55,
    title: "Decentralized RAG Mesh: Local pgvector DB",
    requirements: [
      "A local PostgreSQL instance running with the `pgvector` extension active",
      "Model a `documents` table in Go containing fields: ID, Content, SourcePath, and Embedding (vector type)",
      "A Go indexer script that parses files, calls a local Ollama model to get embeddings, and inserts them into the table",
      "A search function executing cosine similarity queries: `SELECT content, embedding <=> $1 FROM documents ORDER BY ... LIMIT 3`",
      "Safely handle SQL transaction rollbacks and database connection pool tuning parameters"
    ],
    deliverables: [
      "Completed main.go source file implementing DB setups, document chunk indexing, and similarity searches",
      "Test document outputs showing closest matches and similarity score values returned from the database query"
    ],
    steps: [
      "Start a local Postgres container: `docker run --name pgvector -e POSTGRES_PASSWORD=secret -p 5432:5432 -d ankane/pgvector`",
      "Verify connection and run SQL: `CREATE EXTENSION IF NOT EXISTS vector;`",
      "In Go, initialize connection pools: `db, err := sql.Open(\"pgx\", \"postgres://postgres:secret@localhost:5432/postgres\")`",
      "Define the `documents` table schema and run migrations",
      "Write parser: read local text files, split them into chunks of 300 characters, query Ollama `nomic-embed-text` embeddings, and cast them to `pgvector.NewVector(embeddings)`",
      "Write SQL INSERT statement using placeholders to write chunks into the database",
      "Test search: query the DB with a mock search vector, print matching records, and display cosine similarity scores"
    ]
  },

  exercises: [
    {
      title: "Add IVFFlat or HNSW Index",
      description: "Optimize search performance inside your postgres table: write SQL migration statements adding an HNSW index to the vector column.",
      hint: "Use `CREATE INDEX ON documents USING hnsw (embedding vector_cosine_ops);` query formats."
    }
  ],

  resources: [
    { title: "pgvector Go Library Reference", url: "https://github.com/pgvector/pgvector-go", type: "official" },
    { title: "Ollama Embedding Models Documentation", url: "https://ollama.com/library/nomic-embed-text", type: "official" }
  ],

  quiz: [
    {
      question: "Which pgvector operator performs Cosine Distance queries in PostgreSQL?",
      options: [
        "<->",
        "<=>",
        "<#>",
        "+"
      ],
      answer: 1,
      explanation: "In pgvector, `<=>` computes Cosine Distance, `<->` calculates Euclidean (L2) Distance, and `<#>` calculates Negative Inner Product."
    }
  ]
};
