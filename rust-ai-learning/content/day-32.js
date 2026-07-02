// ═══════════════════════════════════════════════════════════════
// DAY 32 — Vector Databases Deep Dive: FAISS, ChromaDB & Pinecone
// Phase 3, Week 7 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 32, phase: 3, week: 7,
  weekday: "Monday",
  type: "lesson",
  title: "Vector Databases Deep Dive: FAISS, ChromaDB & Pinecone",
  shortTitle: "Vector Databases",
  description: "Master vector similarity search: understand ANN algorithms (HNSW, IVF), benchmark FAISS vs ChromaDB vs Pinecone, implement hybrid search, and choose the right vector store for production.",
  topics: ["faiss", "chromadb", "pinecone", "hnsw", "ann", "similarity-search", "hybrid-search"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Explain vector similarity search and the curse of dimensionality",
    "Implement exact search and approximate nearest neighbour (ANN) with FAISS flat and IVF indexes",
    "Build and query a ChromaDB collection with metadata filtering and hybrid search",
    "Configure a Pinecone index and perform serverless vector search at scale",
    "Benchmark FAISS, Chroma, and Pinecone on throughput, latency, and recall",
    "Implement hybrid search combining dense vector similarity with sparse BM25 keyword matching"
  ],

  theory: `<h3>Why Vector Databases?</h3>
<p>Neural network embeddings convert text, images, and audio into dense vectors (typically 384-1536 dimensions). Finding the nearest neighbours in this high-dimensional space is the core operation of RAG, semantic search, and recommendation systems. Traditional SQL databases don't support this efficiently.</p>

<table class="comparison-table">
  <tr><th>Solution</th><th>Type</th><th>Scale</th><th>Best For</th></tr>
  <tr><td>FAISS</td><td>Library (in-process)</td><td>Up to ~100M vectors</td><td>Research, offline batch</td></tr>
  <tr><td>ChromaDB</td><td>Local/embedded DB</td><td>Up to ~1M vectors</td><td>Development, small prod</td></tr>
  <tr><td>Pinecone</td><td>Managed cloud service</td><td>Billions of vectors</td><td>Production at scale</td></tr>
  <tr><td>Weaviate</td><td>Open-source server</td><td>~100M+ vectors</td><td>Hybrid search, GraphQL</td></tr>
</table>

<h3>FAISS: Facebook AI Similarity Search</h3>
<pre><code class="language-python">import faiss
import numpy as np
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")
DIM = 384

# ─── Index Types ─────────────────────────────────────────────────

# 1. Flat L2 — exact brute force (use for &lt; 10K vectors)
index_flat = faiss.IndexFlatL2(DIM)

# 2. IVF — inverted file index (fast for 100K-10M vectors)
quantizer = faiss.IndexFlatL2(DIM)
index_ivf = faiss.IndexIVFFlat(quantizer, DIM, nlist=100)

# 3. HNSW — hierarchical navigable small world (best recall/speed tradeoff)
index_hnsw = faiss.IndexHNSWFlat(DIM, 32)  # M=32 neighbours

# ─── Build and Search ────────────────────────────────────────────

texts = ["Rust is a systems programming language.",
         "Python is great for data science.",
         "Docker containers simplify deployment.",
         "Transformers revolutionised NLP."]

vectors = model.encode(texts, normalize_embeddings=True).astype("float32")

index_hnsw.add(vectors)
print(f"Index size: {index_hnsw.ntotal} vectors")

# ID mapping (FAISS uses integer indices)
id_to_text = {i: t for i, t in enumerate(texts)}

query = model.encode(["systems language"], normalize_embeddings=True).astype("float32")
D, I = index_hnsw.search(query, k=3)  # Returns (distances, indices)

print("Top 3 results:")
for dist, idx in zip(D[0], I[0]):
    print(f"  [{dist:.4f}] {id_to_text[idx]}")

# Persist
faiss.write_index(index_hnsw, "index.faiss")
loaded = faiss.read_index("index.faiss")</code></pre>

<h3>ChromaDB: Metadata Filtering and Hybrid Search</h3>
<pre><code class="language-python">import chromadb
from chromadb.utils.embedding_functions import SentenceTransformerEmbeddingFunction

client = chromadb.PersistentClient(path="./chroma_store")
ef = SentenceTransformerEmbeddingFunction("all-MiniLM-L6-v2")

collection = client.get_or_create_collection(
    name="docs",
    embedding_function=ef,
    metadata={"hnsw:space": "cosine"},  # Use cosine similarity
)

# Add documents with metadata
collection.add(
    ids=["doc1", "doc2", "doc3", "doc4"],
    documents=texts,
    metadatas=[
        {"source": "rust-book", "chapter": 1, "language": "rust"},
        {"source": "python-docs", "chapter": 5, "language": "python"},
        {"source": "docker-guide", "chapter": 2, "language": "bash"},
        {"source": "attention-paper", "chapter": 0, "language": "python"},
    ]
)

# Query with metadata filter
results = collection.query(
    query_texts=["memory safety"],
    n_results=3,
    where={"language": "rust"},        # Metadata filter
)
print(results["documents"])

# Batch query
results = collection.query(
    query_texts=["fast execution", "deep learning"],
    n_results=2,
)
for i, (docs, dists) in enumerate(zip(results["documents"], results["distances"])):
    print(f"Query {i+1}: {docs}")</code></pre>

<h3>Hybrid Search: Dense + Sparse (BM25)</h3>
<pre><code class="language-python">from langchain_community.retrievers import BM25Retriever
from langchain.retrievers import EnsembleRetriever
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings

# Dense retriever (semantic)
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
vectorstore = Chroma.from_texts(texts, embeddings)
dense_retriever = vectorstore.as_retriever(search_kwargs={"k": 3})

# Sparse retriever (BM25 keyword)
from langchain_core.documents import Document
docs_obj = [Document(page_content=t) for t in texts]
bm25_retriever = BM25Retriever.from_documents(docs_obj)
bm25_retriever.k = 3

# Hybrid: 60% dense + 40% sparse
ensemble = EnsembleRetriever(
    retrievers=[dense_retriever, bm25_retriever],
    weights=[0.6, 0.4]
)

results = ensemble.invoke("systems programming language")
for doc in results:
    print(doc.page_content)</code></pre>

<div class="info-box tip">💡 <strong>HNSW vs IVF:</strong> HNSW (Hierarchical Navigable Small World) has better recall and doesn't require training, but uses more memory (~64 bytes/vector). IVF (Inverted File) requires a training phase but scales to hundreds of millions of vectors. For most RAG systems (&lt;1M chunks), HNSW is the right choice.</div>`,

  resources: [
    { title: "FAISS Documentation", url: "https://faiss.ai/index.html", type: "official" },
    { title: "FAISS GitHub Repository", url: "https://github.com/facebookresearch/faiss", type: "official" },
    { title: "ChromaDB Documentation", url: "https://docs.trychroma.com/", type: "official" },
    { title: "Pinecone Documentation", url: "https://docs.pinecone.io/", type: "official" },
    { title: "ANN Benchmarks", url: "https://ann-benchmarks.com/", type: "article" },
    { title: "BM25Retriever in LangChain", url: "https://python.langchain.com/docs/integrations/retrievers/bm25/", type: "official" },
    { title: "HNSW Paper (Malkov & Yashunin 2016)", url: "https://arxiv.org/abs/1603.09320", type: "paper" },
    { title: "Pinecone Learning Center: Vector Similarity Search", url: "https://www.pinecone.io/learn/vector-similarity/", type: "article" },
    { title: "Qdrant Documentation", url: "https://qdrant.tech/documentation/", type: "official" },
    { title: "Weaviate Documentation", url: "https://weaviate.io/developers/weaviate", type: "official" }
  ],

  exercises: [
    { title: "FAISS index benchmark", description: "Generate 100,000 random 384-dim vectors. Build three FAISS indexes: IndexFlatL2, IndexIVFFlat (nlist=100), and IndexHNSWFlat (M=32). For 1000 queries, measure: average latency (ms), and recall@10 vs the exact flat index. Print a comparison table.", hint: "For recall: compare HNSW/IVF results against FlatL2 ground truth. recall@k = |ANN_results \u2229 exact_results| / k." },
    { title: "ChromaDB metadata search", description: "Build a ChromaDB collection of 50 Python documentation snippets. Add metadata: module, version, type (class/function/method). Implement a search function that accepts both a query and optional metadata filters. Test 5 different query+filter combinations.", hint: "Use collection.query(where={'module': 'os', 'type': 'function'}) to combine semantic and metadata filtering." }
  ],

  quiz: [
    { question: "What is the 'curse of dimensionality' in vector search?", options: ["It means high-dimensional data is slow to store", "In high dimensions, distances between random points become similar, making nearest-neighbour search increasingly difficult", "It prevents GPU acceleration", "It limits index size"], answer: 1, explanation: "As dimensionality increases, the ratio of max/min distances approaches 1 \u2014 all points appear equally distant. This is why ANN algorithms like HNSW use carefully designed graph structures rather than simple distance comparisons to maintain search quality." },
    { question: "What advantage does hybrid search (dense + BM25) have over pure vector search?", options: ["It is always faster", "It combines semantic understanding with exact keyword matching, improving recall for both conceptually similar and lexically specific queries", "It reduces embedding model load", "It works without embeddings"], answer: 1, explanation: "Pure dense search may miss documents containing a specific keyword if the semantic match is weak (e.g., product IDs, names, codes). BM25 catches exact matches. Combining both ensures high recall for both types of queries." }
  ]
};
