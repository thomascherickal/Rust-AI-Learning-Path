// ═══════════════════════════════════════════════════════════════
// DAY 78 — Lesson: RAG with Local Models
// Phase 7, Week 16 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 78, phase: 7, week: 16,
  weekday: "Wednesday",
  type: "lesson",
  title: "RAG with Local Models: Private Knowledge Bases & Offline AI",
  shortTitle: "Local RAG Systems",
  description: "Build fully local RAG systems: local embeddings with nomic-embed-text, ChromaDB on-disk storage, Ollama for generation, and offline-capable document Q&A for privacy-sensitive enterprise deployments.",
  topics: ["local-embeddings", "chromadb-persistence", "offline-rag", "nomic-embed", "document-qa", "pgvector"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["python", "ai"],

  objectives: [
    "Build a fully offline RAG pipeline: local embeddings (nomic-embed-text via Ollama), persistent ChromaDB, and local generation (Ollama/llama.cpp)",
    "Compare embedding models on retrieval quality: nomic-embed-text vs mxbai-embed-large vs all-MiniLM — measure NDCG and MRR on a local test set",
    "Implement pgvector for production local RAG: set up PostgreSQL + pgvector extension, store embeddings in SQL, query with approximate nearest neighbours",
    "Build a document processing pipeline that handles: PDF (PyMuPDF), DOCX (python-docx), HTML (BeautifulSoup), Markdown, and plain text — with metadata extraction (author, date, page)",
    "Implement query routing in local RAG: detect if a question can be answered from the local knowledge base; if not, optionally fall back to cloud API",
    "Measure and optimise local RAG performance: profile embedding time, retrieval time, and generation time to find the bottleneck"
  ],

  theory: `<h3>1. The Fully Local RAG Stack</h3>
<pre><code class="language-python">
# Full local RAG stack — zero external API calls
#
# Documents (PDF/DOCX/etc)
#      ↓
# Document Processor (extract + chunk)
#      ↓
# Local Embedder (nomic-embed-text via Ollama)
#      ↓
# Vector Store (ChromaDB on disk OR pgvector)
#      ↓ (retrieval)
# User Question → Local Embedder → Similarity Search → Top-K Chunks
#                                                           ↓
#                                                 Context Assembler
#                                                           ↓
#                                          Local LLM (Ollama / llama.cpp)
#                                                           ↓
#                                                       Response
</code></pre>

<h3>2. Complete Local RAG Implementation</h3>
<pre><code class="language-python">from pathlib import Path
from typing import Optional
import chromadb
import httpx
import json

# ── Local Embedder via Ollama ────────────────────────────────────────────
class OllamaEmbedder:
    def __init__(self, model: str = "nomic-embed-text", base_url: str = "http://localhost:11434"):
        self.model    = model
        self.base_url = base_url
    
    def embed(self, text: str) -> list[float]:
        response = httpx.post(
            f"{self.base_url}/api/embeddings",
            json={"model": self.model, "prompt": text},
            timeout=30.0,
        ).json()
        return response["embedding"]
    
    def embed_batch(self, texts: list[str]) -> list[list[float]]:
        return [self.embed(t) for t in texts]   # Serial — Ollama doesn't batch embeds

# ── Document Processors ───────────────────────────────────────────────────
class DocumentProcessor:
    def process(self, file_path: Path) -> list[dict]:
        """Returns list of {content: str, metadata: dict} chunks."""
        suffix = file_path.suffix.lower()
        if suffix == ".pdf":
            return self._process_pdf(file_path)
        elif suffix in (".docx", ".doc"):
            return self._process_docx(file_path)
        elif suffix in (".html", ".htm"):
            return self._process_html(file_path)
        elif suffix in (".md", ".txt"):
            return self._process_text(file_path)
        raise ValueError(f"Unsupported file type: {suffix}")
    
    def _process_pdf(self, path: Path) -> list[dict]:
        import fitz   # PyMuPDF
        doc = fitz.open(path)
        chunks = []
        for page_num, page in enumerate(doc):
            text = page.get_text()
            if text.strip():
                for chunk in self._split_text(text):
                    chunks.append({
                        "content": chunk,
                        "metadata": {
                            "source":   str(path),
                            "filename": path.name,
                            "page":     page_num + 1,
                            "type":     "pdf",
                        }
                    })
        return chunks
    
    def _process_docx(self, path: Path) -> list[dict]:
        from docx import Document
        doc = Document(path)
        text = "\n".join(para.text for para in doc.paragraphs if para.text.strip())
        return [{"content": c, "metadata": {"source": str(path), "type": "docx"}}
                for c in self._split_text(text)]
    
    def _process_html(self, path: Path) -> list[dict]:
        from bs4 import BeautifulSoup
        html = path.read_text(encoding="utf-8")
        soup = BeautifulSoup(html, "html.parser")
        for tag in soup(["script", "style", "nav", "footer"]):
            tag.decompose()
        text = soup.get_text(separator="\n")
        return [{"content": c, "metadata": {"source": str(path), "type": "html"}}
                for c in self._split_text(text)]
    
    def _process_text(self, path: Path) -> list[dict]:
        text = path.read_text(encoding="utf-8")
        return [{"content": c, "metadata": {"source": str(path), "type": "text"}}
                for c in self._split_text(text)]
    
    def _split_text(self, text: str, chunk_size: int = 300, overlap: int = 50) -> list[str]:
        """Split text into overlapping word chunks."""
        words  = text.split()
        chunks = []
        i = 0
        while i < len(words):
            chunk = " ".join(words[i:i+chunk_size])
            if chunk.strip():
                chunks.append(chunk)
            i += chunk_size - overlap
        return chunks

# ── Persistent Vector Store ────────────────────────────────────────────────
class LocalVectorStore:
    def __init__(self, persist_directory: str = "./chroma_db"):
        self.client     = chromadb.PersistentClient(path=persist_directory)
        self.collection = self.client.get_or_create_collection(
            name="documents",
            metadata={"hnsw:space": "cosine"},   # Cosine similarity
        )
        self.embedder = OllamaEmbedder()
    
    def add_documents(self, chunks: list[dict]) -> int:
        """Add document chunks to the vector store."""
        import uuid
        texts     = [c["content"]  for c in chunks]
        metas     = [c["metadata"] for c in chunks]
        ids       = [str(uuid.uuid4()) for _ in chunks]
        embeddings = self.embedder.embed_batch(texts)
        
        self.collection.add(
            documents=embeddings,   # Store embeddings (not raw text — Chroma term is confusing)
            embeddings=embeddings,
            documents=texts,        # Store raw text for retrieval
            metadatas=metas,
            ids=ids,
        )
        return len(chunks)
    
    def search(self, query: str, n_results: int = 5) -> list[dict]:
        query_emb = self.embedder.embed(query)
        results   = self.collection.query(
            query_embeddings=[query_emb],
            n_results=n_results,
            include=["documents", "metadatas", "distances"],
        )
        return [
            {"content": doc, "metadata": meta, "distance": dist}
            for doc, meta, dist in zip(
                results["documents"][0],
                results["metadatas"][0],
                results["distances"][0],
            )
        ]

# ── Local RAG Query Engine ─────────────────────────────────────────────────
class LocalRAGEngine:
    def __init__(self, vector_store: LocalVectorStore, llm_model: str = "phi4-mini"):
        self.vector_store = vector_store
        self.llm_model    = llm_model
        self.ollama_url   = "http://localhost:11434"
    
    def query(self, question: str, n_context_chunks: int = 4) -> dict:
        # Retrieve relevant context
        results = self.vector_store.search(question, n_results=n_context_chunks)
        
        if not results or results[0]["distance"] > 0.5:
            # No relevant context found — answer from model knowledge or refuse
            context = "No relevant documents found in the knowledge base."
        else:
            context = "\n\n---\n".join([
                f"[Source: {r['metadata'].get('filename', 'unknown')}, "
                f"Page {r['metadata'].get('page', 'N/A')}]\n{r['content']}"
                for r in results
            ])
        
        prompt = f"""Answer the question using ONLY the provided context.
If the context doesn't contain enough information, say "I don't have enough information in the knowledge base to answer this."

Context:
{context}

Question: {question}

Answer:"""
        
        # Call local LLM via Ollama
        response = httpx.post(
            f"{self.ollama_url}/api/chat",
            json={
                "model": self.llm_model,
                "messages": [{"role": "user", "content": prompt}],
                "stream": False,
            },
            timeout=60.0,
        ).json()
        
        answer = response["message"]["content"]
        
        return {
            "answer":   answer,
            "sources":  [r["metadata"] for r in results],
            "context_used": context[:500] + "..." if len(context) > 500 else context,
        }</code></pre>

<h3>3. pgvector: Production-Grade Local RAG</h3>
<pre><code class="language-python">import psycopg2
import numpy as np

# Setup: CREATE EXTENSION vector; in PostgreSQL
# pip install psycopg2-binary pgvector

def setup_pgvector_schema(conn) -> None:
    """Create the embeddings table with pgvector support."""
    with conn.cursor() as cur:
        cur.execute("CREATE EXTENSION IF NOT EXISTS vector")
        cur.execute("""
            CREATE TABLE IF NOT EXISTS document_chunks (
                id        SERIAL PRIMARY KEY,
                content   TEXT NOT NULL,
                embedding vector(768),   -- nomic-embed-text dim=768
                metadata  JSONB,
                created_at TIMESTAMP DEFAULT NOW()
            )
        """)
        # HNSW index for fast approximate nearest neighbor search
        cur.execute("""
            CREATE INDEX IF NOT EXISTS embedding_hnsw_idx
            ON document_chunks USING hnsw (embedding vector_cosine_ops)
            WITH (m=16, ef_construction=64)
        """)
    conn.commit()

def pgvector_search(conn, query_embedding: list[float], n: int = 5) -> list[dict]:
    """Search for similar chunks using cosine distance."""
    with conn.cursor() as cur:
        cur.execute("""
            SELECT content, metadata, 1 - (embedding <=> %s::vector) AS similarity
            FROM document_chunks
            ORDER BY embedding <=> %s::vector
            LIMIT %s
        """, (query_embedding, query_embedding, n))
        return [
            {"content": row[0], "metadata": row[1], "similarity": row[2]}
            for row in cur.fetchall()
        ]</code></pre>`,

  exercises: [
    {
      title: "Build a Local Knowledge Base for Your Domain",
      description: "Choose a domain (company docs, research papers, technical manuals, or your own notes). Collect 20-50 documents across formats (PDF, DOCX, Markdown). Build the local RAG pipeline: (1) process all documents with DocumentProcessor, (2) embed with nomic-embed-text via Ollama, (3) store in ChromaDB with persistence, (4) build a CLI query interface: python rag.py query 'what is the refund policy?'. Measure: total indexing time, average embedding time per chunk, retrieval latency for 20 test queries. Compare retrieval quality (manual 1-5 score per query) for: nomic-embed-text, mxbai-embed-large:latest, and all-minilm (all available via Ollama). Which embedding model gives the best quality for your domain?",
      hint: "Pull embedding models: ollama pull nomic-embed-text; ollama pull mxbai-embed-large. Both are available via the Ollama /api/embeddings endpoint with different model names. For the CLI: use argparse with subcommands: 'ingest' (process documents) and 'query' (ask questions). Store the ChromaDB persist_directory as a config value in a config.yaml so the same DB is used between CLI invocations."
    },
    {
      title: "Implement Query Routing: Local vs Cloud Fallback",
      description: "Build a QueryRouter that: (1) first attempts to answer from the local knowledge base, (2) computes a 'confidence score' based on the top-retrieved chunk similarity (>0.7 = high confidence, 0.5-0.7 = medium, <0.5 = low), (3) for high confidence: answer using local LLM + retrieved context, (4) for medium confidence: answer using local LLM but add a disclaimer 'This may be incomplete', (5) for low confidence: route to GPT-4o-mini with the same context (or without context for general questions), (6) log every routing decision with: query, confidence, route (local/cloud), latency, cost (cloud only). Over 50 test queries, report: what % went local vs cloud? What was the average latency and cost per query? What types of questions consistently go to cloud?",
      hint: "Confidence score = max(similarity_scores_from_chroma). ChromaDB returns cosine distances (0=identical, 2=opposite), convert to similarity: similarity = 1 - distance. threshold 0.3 in cosine distance space ≈ 0.7 similarity. For the routing log, use a CSV file with pandas: pd.DataFrame(routing_log).to_csv('routing_log.csv'). Analysis: questions about specific local company info should go local; questions about general world knowledge or requiring complex reasoning should go cloud."
    }
  ],

  resources: [
    { title: "ChromaDB Documentation", url: "https://docs.trychroma.com/", type: "official" },
    { title: "pgvector — Vector Extension for PostgreSQL", url: "https://github.com/pgvector/pgvector", type: "tool" },
    { title: "nomic-embed-text — Local Embedding Model", url: "https://ollama.com/library/nomic-embed-text", type: "tool" },
    { title: "PyMuPDF Documentation", url: "https://pymupdf.readthedocs.io/", type: "official" },
    { title: "BEIR — Retrieval Benchmark", url: "https://github.com/beir-cellar/beir", type: "tool" },
    { title: "PrivateGPT — Privacy-First Local AI", url: "https://github.com/zylon-ai/private-gpt", type: "tool" },
    { title: "Ollama Embedding Models Documentation", url: "https://ollama.com/blog/embedding-models", type: "official" },
    { title: "LangChain — Local RAG Tutorial", url: "https://python.langchain.com/docs/tutorials/local_rag/", type: "official" },
    { title: "LlamaIndex — Local Models Guide", url: "https://docs.llamaindex.ai/en/stable/module_guides/models/llms/", type: "official" },
    { title: "PostgreSQL pgvector — Getting Started", url: "https://github.com/pgvector/pgvector#getting-started", type: "article" }
  ],

  quiz: [
    {
      question: "ChromaDB uses HNSW (Hierarchical Navigable Small World) for approximate nearest neighbor search. Why is approximate rather than exact search preferred for production RAG?",
      options: [
        "HNSW is only approximate because ChromaDB doesn't support exact search",
        "Exact nearest neighbor search in high-dimensional spaces (768D, 1536D) requires computing distances to all stored vectors, making it O(N × D) and too slow for large knowledge bases. HNSW builds a multi-layer graph structure enabling O(log N) search with 95-99% recall — the rare missed relevant document has negligible impact on answer quality",
        "Approximate search is used because embedding models are inherently approximate, making exact search unnecessary",
        "HNSW is preferred because it uses less memory than exact search methods"
      ],
      answer: 1,
      explanation: "The curse of dimensionality makes exact kNN extremely slow at scale: for 1M documents with 768-dimensional embeddings, computing the distance from a query to all 1M embeddings requires 1M × 768 = 768M multiplications per query. At ~100 queries/second for a production system, that's 77B multiplications/second. HNSW avoids this by building a graph where similar vectors are connected, allowing the search to 'navigate' to the correct region without visiting all nodes. The approximation quality (recall@10) is typically 95-99%, meaning 1-5% of truly relevant documents are missed — acceptable for RAG since the model can still generate correct answers from the remaining top-3 chunks. The tradeoff: HNSW requires more memory and build time, but query time is O(log N) instead of O(N)."
    }
  ]
};
