// ═══════════════════════════════════════════════════════════════
// DAY 134 — PROJECT 52: Multi-Document RAG System in Go with Qdrant
// Phase 11, Week 27 | Thursday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 134, phase: 11, week: 27,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 52: Multi-Document RAG System in Go with Qdrant",
  shortTitle: "Multi-Doc Go RAG",
  description: "Build an offline RAG engine in Go: concurrently parse documents, generate embeddings, store vector indexes in Qdrant, query context, and synthesize answers.",
  topics: ["langchaingo-rag", "qdrant-vectors", "pdf-parsing", "semantic-search", "concurrency-ingestion"],
  estimatedTime: "5 hours",
  difficulty: "expert",
  techPills: ["golang", "ai"],

  objectives: [
    "Assemble a complete Retrieval-Augmented Generation (RAG) architecture using Go libraries",
    "Parse and chunk document text concurrently using worker pools",
    "Generate text embeddings using OpenAI or local Ollama embedding services",
    "Index vector chunks with metadata inside a local Qdrant instance",
    "Retrieve relevant context, build prompts, and stream model responses in Go"
  ],

  theory: `<h3>RAG Architecture in Go</h3>
<p>Retrieval-Augmented Generation (RAG) optimizes LLM outputs by feeding them relevant facts retrieved from a private vector database. The processing flow consists of two phases:</p>

<pre><code class="language-text">Phase 1: Ingestion (Offline Pipeline)
Documents (PDF/TXT) -> Chunking -> Embeddings Generator -> Qdrant Vector Store

Phase 2: Querying (Runtime Server)
User Query -> Embeddings Generator -> Qdrant ANN Search -> Context Payload -> LLM Prompt -> Answer Stream
</code></pre>

<h3>Ingestion Concurrency in Go</h3>
<p>In massive document ingestion pipelines, Go's concurrency patterns shine. We can spawn worker groups to parse documents, split text into chunks, and call embedding APIs concurrently, saving hours of processing time compared to single-threaded Python scripts.</p>

<h3>Designing the Query Engine</h3>
<p>When a user queries the system, we:</p>
<ol>
  <li>Generate an embedding of the query string</li>
  <li>Query Qdrant for the top 3 closest chunks in the collection</li>
  <li>Concatenate chunk text payloads into a single context string</li>
  <li>Inject the context into a prompt template and stream the LLM completion</li>
</ol>`,

  project: {
    icon: "📚",
    num: 52,
    title: "Document RAG Platform in Go",
    requirements: [
      "A Go application connecting to a local Qdrant container and an Ollama/OpenAI service",
      "Parse raw TXT/Markdown documents, split them into chunks of 500 characters, and generate embeddings concurrently",
      "Store chunks in a Qdrant collection named `rag_docs` alongside source file metadata",
      "A query interface taking console input, fetching context from Qdrant, and printing answers from LLMs in real-time",
      "Context cancellation handles on all vector searches and LLM generation phases"
    ],
    deliverables: [
      "Completed main.go source file integrating ingestion workers, Qdrant indexers, query handlers, and completions",
      "Demonstration console run showing document ingestion metrics, search score logs, and streamed RAG answers"
    ],
    steps: [
      "Create project folder, run `go mod init gorag` and spin up Qdrant using Docker: `docker run -p 6333:6333 -p 6334:6334 qdrant/qdrant`",
      "Pull dependencies: `go get github.com/qdrant/go-client/qdrant`, `github.com/tmc/langchaingo`, and `github.com/google/uuid`",
      "Implement a chunking worker function dividing string payloads at sentence boundaries",
      "Generate embeddings using LangChainGo's `openai.New()` or `ollama.New()`",
      "Write Qdrant indexing logic, packing chunks into `qdrant.PointStruct` slices",
      "Write the query function: fetch top 3 vectors matching query, aggregate payloads",
      "Build prompt: `Answer based on this context: [CONTEXT] \n\n Question: [QUESTION]`",
      "Call model completions passing context, streaming outputs directly to `os.Stdout`",
      "Test with query files and verify answer relevance and latency speed"
    ]
  },

  exercises: [
    {
      title: "Integrate Metadata Filtering",
      description: "Extend your query engine to restrict the search context to specific files (e.g. only matching a user-selected source file name) using Qdrant's gRPC metadata filtering filters.",
      hint: "Add a `qdrant.Filter` check to your Qdrant `SearchPoints` query struct."
    }
  ],

  resources: [
    { title: "Qdrant Vector DB Search Quickstart", url: "https://qdrant.tech/documentation/quickstart/", type: "official" },
    { title: "LangChainGo Vector Stores documentation", url: "https://pkg.go.dev/github.com/tmc/langchaingo/vectorstores", type: "official" }
  ],

  quiz: [
    {
      question: "Which component inside a RAG pipeline is responsible for finding relevant document fragments to answer a user's query?",
      options: [
        "The HTTP Router middleware",
        "The Vector Database performing an ANN (Approximate Nearest Neighbor) similarity search using the query's embedding",
        "The LLM completions endpoint parsing raw parameters",
        "The Docker multi-stage container compiler"
      ],
      answer: 1,
      explanation: "The vector database performs similarity searches (e.g., Cosine similarity) comparing the user's query embedding against stored document embeddings, returning the closest document chunks containing relevant facts."
    }
  ]
};
