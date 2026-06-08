export default {
  day: 28, date: "2026-07-15", phase: 2, week: 6, weekday: "Wednesday",
  type: "lesson", title: "AI Engineering: Vector Databases Deep Dive",
  shortTitle: "Vector Databases", difficulty: "intermediate",
  estimatedTime: "3 hours", techPills: ["python", "ai"],
  topics: ["pinecone", "weaviate", "chroma", "embeddings", "semantic-search", "ann", "hnsw"],
  description: "Master vector databases — the backbone of modern AI applications. Compare FAISS, ChromaDB, Weaviate, and Pinecone.",
  objectives: [
    "Understand vector similarity search algorithms: exact, HNSW, IVF",
    "Build a ChromaDB database with metadata filtering",
    "Use Weaviate for multi-modal vector search",
    "Compare performance: latency, recall, index build time",
    "Implement hybrid search: dense + sparse vectors",
    "Design a production vector DB architecture"
  ],
  theory: `
<h3>Vector Search: The Algorithms</h3>
<pre><code class="language-python">import chromadb
from chromadb.utils import embedding_functions
import numpy as np
import time

# ─── CHROMADB — Best for Local Dev ────────────────────────────
client = chromadb.PersistentClient(path="./chroma_db")

# Create collection with embedding function
ef = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name="all-MiniLM-L6-v2"
)
collection = client.get_or_create_collection(
    name="documents",
    embedding_function=ef,
    metadata={"hnsw:space": "cosine"}  # cosine | l2 | ip
)

# Add documents with metadata
collection.add(
    documents=[
        "Rust ownership ensures memory safety without GC",
        "Python async is based on cooperative multitasking",
        "BERT uses bidirectional transformers for NLP",
        "PyTorch autograd computes gradients automatically",
        "Solana uses Proof of History for fast consensus",
    ],
    metadatas=[
        {"topic": "rust", "difficulty": "intermediate", "date": "2026-01-01"},
        {"topic": "python", "difficulty": "intermediate", "date": "2026-01-02"},
        {"topic": "ml", "difficulty": "advanced", "date": "2026-01-03"},
        {"topic": "pytorch", "difficulty": "intermediate", "date": "2026-01-04"},
        {"topic": "blockchain", "difficulty": "advanced", "date": "2026-01-05"},
    ],
    ids=["doc1", "doc2", "doc3", "doc4", "doc5"]
)

print(f"Collection size: {collection.count()}")

# ─── SEMANTIC SEARCH ──────────────────────────────────────────
results = collection.query(
    query_texts=["memory management without garbage collection"],
    n_results=3,
    include=["documents", "distances", "metadatas"]
)
for doc, dist, meta in zip(results["documents"][0], results["distances"][0], results["metadatas"][0]):
    print(f"  [{dist:.4f}] {doc[:80]}")
    print(f"    Topic: {meta['topic']}, Difficulty: {meta['difficulty']}")

# ─── FILTERED SEARCH ──────────────────────────────────────────
filtered = collection.query(
    query_texts=["automatic differentiation"],
    n_results=3,
    where={"difficulty": {"$eq": "intermediate"}},  # Only intermediate docs
)
print("\nFiltered results:", filtered["documents"][0])
</code></pre>

<h3>Production Architecture Comparison</h3>
<table class="comparison-table">
  <tr><th>Database</th><th>Best For</th><th>Scaling</th><th>Hosting</th></tr>
  <tr><td>FAISS</td><td>Local dev, research, <100M vecs</td><td>Single machine</td><td>Self-hosted</td></tr>
  <tr><td>ChromaDB</td><td>Prototyping, dev, small production</td><td>Single-node</td><td>Self-hosted</td></tr>
  <tr class="highlight"><td>Weaviate</td><td>Multi-modal, complex queries</td><td>Horizontal</td><td>Cloud/Self</td></tr>
  <tr><td>Pinecone</td><td>Serverless, managed production</td><td>Auto-scale</td><td>Managed SaaS</td></tr>
  <tr><td>Qdrant</td><td>High perf, Rust-native, filterable</td><td>Horizontal</td><td>Cloud/Self</td></tr>
  <tr><td>pgvector</td><td>Existing Postgres, simple use case</td><td>Postgres scaling</td><td>Self-hosted</td></tr>
</table>

<pre><code class="language-python"># ─── WEAVIATE — Multi-modal Search ────────────────────────────
import weaviate

client = weaviate.connect_to_local()  # or weaviate.connect_to_wcs(...)

# Schema with vectorizer
client.collections.create(
    "Article",
    properties=[
        weaviate.classes.config.Property(name="title", data_type=weaviate.classes.config.DataType.TEXT),
        weaviate.classes.config.Property(name="content", data_type=weaviate.classes.config.DataType.TEXT),
        weaviate.classes.config.Property(name="category", data_type=weaviate.classes.config.DataType.TEXT),
    ],
    vectorizer_config=weaviate.classes.config.Configure.Vectorizer.text2vec_transformers(),
)

collection = client.collections.get("Article")

# Batch import (much faster than one-by-one)
with collection.batch.dynamic() as batch:
    for item in articles:
        batch.add_object(item)

# Hybrid search (semantic + BM25)
results = collection.query.hybrid(
    query="neural network training",
    alpha=0.75,        # 0=BM25 only, 1=vector only, 0.75=mostly semantic
    limit=5,
    return_metadata=weaviate.classes.query.MetadataQuery(score=True)
)
client.close()
</code></pre>
  `,
  resources: [
    { title: "ChromaDB Documentation", url: "https://docs.trychroma.com/", type: "official" },
    { title: "Weaviate Documentation", url: "https://weaviate.io/developers/weaviate", type: "official" },
    { title: "Qdrant Documentation", url: "https://qdrant.tech/documentation/", type: "official" },
    { title: "Pinecone Documentation", url: "https://docs.pinecone.io/", type: "official" },
    { title: "HNSW Algorithm Paper", url: "https://arxiv.org/abs/1603.09320", type: "article" },
    { title: "pgvector — Postgres Vector Extension", url: "https://github.com/pgvector/pgvector", type: "tool" }
  ],
  exercises: [
    { title: "ANN Benchmark", description: "Compare retrieval quality and speed between FAISS (flat exact), FAISS (HNSW), and ChromaDB on the same 50K Wikipedia embeddings. Measure: queries/second, recall@10 vs exact search, memory usage.", hint: "Download wikipedia-22-12 embeddings from HuggingFace Datasets. Use time.perf_counter() for latency." },
    { title: "Multi-modal Image+Text Search", description: "Build a ChromaDB collection that stores both image embeddings (CLIP) and text descriptions. Given a text query, find the most similar images. Test with 100 images from the COCO dataset.", hint: "Use openai/clip-vit-base-patch32 from transformers. Embed images and text into the same 512-dim space." }
  ],
  aiCode: `
<pre><code class="language-python"># AI-generated: Adaptive chunking based on document structure
import re
from langchain.text_splitter import TextSplitter
from typing import List

class StructureAwareTextSplitter(TextSplitter):
    def split_text(self, text: str) -> List[str]:
        # Split on markdown headers first
        sections = re.split(r'(?=^#{1,3} )', text, flags=re.MULTILINE)
        chunks = []
        for section in sections:
            if len(section) <= self._chunk_size:
                chunks.append(section.strip())
            else:
                # Fall back to sentence splitting for long sections
                sentences = re.split(r'(?<=[.!?])\s+', section)
                current = ""
                for sent in sentences:
                    if len(current) + len(sent) < self._chunk_size:
                        current += " " + sent
                    else:
                        if current: chunks.append(current.strip())
                        current = sent
                if current: chunks.append(current.strip())
        return [c for c in chunks if len(c) > 20]  # Filter tiny chunks
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis:</strong>
  <ol>
    <li>This splitter respects markdown headers. Why does this improve retrieval quality vs RecursiveCharacterTextSplitter?</li>
    <li>The minimum chunk length is 20 characters — what gets filtered out? Is this the right threshold?</li>
    <li>For code documentation (Rust/Python API docs), how would you modify this to keep function signatures + docstrings together?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "Why does HNSW (Hierarchical Navigable Small World) dominate production vector search?",
    options: [
      "It uses GPU acceleration by default",
      "It builds a multi-layer graph where upper layers provide long-range connections and lower layers provide precise connections — enabling logarithmic search time with >95% recall",
      "It compresses vectors to use less memory",
      "It supports exact search unlike other ANN algorithms"
    ],
    answer: 1,
    explanation: "HNSW is the dominant ANN algorithm because it achieves logarithmic query time (O(log N)) with controllable recall (typically >95%). The multi-layer graph mimics skip lists: top layers navigate quickly to the right region, bottom layers find precise neighbors. Most production vector DBs (Weaviate, Qdrant, Pinecone) use HNSW or variants."
  }]
};
