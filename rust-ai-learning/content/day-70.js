// ═══════════════════════════════════════════════════════════════
// DAY 70 — Project: End-to-End LLM Engineering Portfolio Project
// Phase 5, Week 14 | Saturday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 70, phase: 5, week: 14,
  weekday: "Saturday",
  type: "project",
  title: "PROJECT 28: LLM Engineering Capstone — Intelligent Document Q&A System",
  shortTitle: "LLM Engineering Capstone",
  description: "Build a production-ready Intelligent Document Q&A system combining: advanced RAG, multi-agent orchestration, PII protection, semantic caching, full observability, and an evaluation framework.",
  topics: ["intelligent-qa", "advanced-rag", "multi-agent-rag", "semantic-caching", "langfuse", "presidio", "ragas"],
  estimatedTime: "5 hours",
  difficulty: "expert",
  techPills: ["python", "ai", "llm", "docker"],

  project: {
    icon: "🧠",
    num: 28,
    title: "Intelligent Document Q&A System",
    requirements: [
      "Document ingestion pipeline: support PDF, DOCX, HTML, and plain text; chunk with semantic chunking (not fixed-size splitting)",
      "Advanced RAG: hybrid search (BM25 + vector), query rewriting, HyDE (Hypothetical Document Embeddings), and cross-encoder reranking",
      "Multi-agent orchestration: a Router agent decides between RAG answer, web search, or calculator based on query type",
      "PII protection: Presidio redaction on all inputs and outputs with audit logging",
      "Semantic cache: 30% cache hit rate target for repeated similar queries",
      "Full observability: Langfuse traces for every request, RAGAS evaluation on 20 held-out questions",
      "Rate limiting: 10K tokens/hour per user with Redis-backed token bucket"
    ],
    deliverables: [
      "A FastAPI service with endpoints: POST /ingest (upload document), POST /query (ask question), GET /eval (run RAGAS evaluation), GET /metrics (cost/cache/latency dashboard)",
      "A Streamlit UI: document upload, chat interface, source citations with highlighted passages, 'Why this answer?' explanation button",
      "A RAGAS evaluation report: faithfulness, answer_relevancy, context_precision, context_recall across 20 domain-specific questions",
      "A Langfuse dashboard screenshot showing: trace tree of a complex multi-hop query, cost breakdown by operation, latency percentiles",
      "A 500-word engineering write-up: key design decisions, tradeoffs made, what you would improve next"
    ],
    steps: [
      "pip install fastapi langchain chromadb rank-bm25 sentence-transformers presidio-analyzer presidio-anonymizer ragas langfuse redis streamlit pymupdf python-docx",
      "Build SemanticChunker using sentence-transformers: split text at semantic breakpoints (cosine distance between consecutive sentence embeddings > 0.7 threshold)",
      "Implement hybrid search: BM25 retrieval (top-20) + vector retrieval (top-20) → deduplicate → cross-encoder reranking (top-5)",
      "Add HyDE: for each query, ask GPT-4o-mini to generate a hypothetical answer, then retrieve using the hypothetical answer as the search query",
      "Build Router agent: classify query as 'document_qa' | 'web_search' | 'calculation' and route to appropriate sub-agent",
      "Integrate Presidio: redact PII in user queries before vector search, redact PII in LLM responses before returning to client",
      "Implement SemanticCache with ChromaDB: check if query has similarity > 0.95 with any cached query before making LLM call",
      "Add Redis rate limiter: 10K tokens/hour per user_id using token bucket algorithm with Lua script atomicity",
      "Instrument with Langfuse: trace each request with spans for: routing, retrieval, reranking, caching check, LLM call, PII redaction",
      "Run RAGAS evaluation on 20 held-out questions and generate evaluation report",
      "Build Streamlit UI with: file uploader, chat interface, source citation cards, cost display per query"
    ]
  },

  theory: `<h3>Semantic Chunking vs Fixed-Size Chunking</h3>
<p>Fixed-size chunking (split at 500 tokens) is simple but semantically destructive — it can split a paragraph mid-sentence, break apart a code block, or merge unrelated concepts. Semantic chunking splits at natural semantic boundaries by measuring the cosine distance between consecutive sentence embeddings. When the embedding distance spikes, a new chunk begins.</p>

<pre><code class="language-python">from sentence_transformers import SentenceTransformer
import numpy as np

model = SentenceTransformer("all-MiniLM-L6-v2")

def semantic_chunk(text: str, threshold: float = 0.3, min_chunk_size: int = 100) -> list[str]:
    """
    Split text at semantic boundaries.
    threshold: cosine distance above which a new chunk begins (0.3 = conservative, 0.5 = aggressive)
    """
    sentences = [s.strip() for s in text.split(". ") if len(s.strip()) > 20]
    if len(sentences) < 2:
        return [text]
    
    embeddings = model.encode(sentences)
    
    # Compute cosine distance between consecutive sentence embeddings
    distances = []
    for i in range(len(embeddings) - 1):
        sim = np.dot(embeddings[i], embeddings[i+1]) / (
            np.linalg.norm(embeddings[i]) * np.linalg.norm(embeddings[i+1])
        )
        distances.append(1.0 - sim)   # Distance = 1 - similarity
    
    # Find split points where distance exceeds threshold
    split_points = [i+1 for i, d in enumerate(distances) if d > threshold]
    
    # Build chunks
    chunks, start = [], 0
    for split in split_points:
        chunk = ". ".join(sentences[start:split])
        if len(chunk) >= min_chunk_size:
            chunks.append(chunk)
        start = split
    
    # Last chunk
    if start < len(sentences):
        chunks.append(". ".join(sentences[start:]))
    
    return chunks or [text]   # Fallback to full text if no splits found</code></pre>

<h3>HyDE: Hypothetical Document Embeddings</h3>
<pre><code class="language-python">from openai import OpenAI

client = OpenAI()

def hyde_retrieve(query: str, vector_store, top_k: int = 5) -> list[str]:
    """
    HyDE retrieval: generate a hypothetical answer, then retrieve using it.
    Improves retrieval for abstract or indirect queries.
    """
    # Step 1: Generate a hypothetical (possibly incorrect) answer
    hypothetical_answer = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{
            "role": "user",
            "content": f"Write a concise, technically accurate paragraph that would answer this question: {query}"
        }],
        max_tokens=200,
    ).choices[0].message.content
    
    # Step 2: Embed the hypothetical answer (not the original query)
    hyp_embedding = client.embeddings.create(
        model="text-embedding-3-small",
        input=hypothetical_answer,
    ).data[0].embedding
    
    # Step 3: Retrieve documents most similar to the hypothetical answer
    results = vector_store.query(query_embeddings=[hyp_embedding], n_results=top_k)
    return results["documents"][0]

# Why HyDE works: A hypothetical answer is semantically closer to the
# answer documents in the corpus than the original query.
# Example: Query "why does quantum tunneling happen?" → HyDE generates
# "Quantum tunneling occurs because quantum particles exist as probability
# waves and can penetrate barriers with non-zero probability even when
# classical physics predicts they should be reflected."
# This hypothetical answer is more similar to the relevant physics textbook
# passages than the original question.</code></pre>

<h3>Cross-Encoder Reranking</h3>
<pre><code class="language-python">from sentence_transformers import CrossEncoder

# Cross-encoder: jointly encodes query+document for more accurate relevance
# Slower than bi-encoder (must process each query-doc pair), but much more accurate
reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")

def rerank(query: str, documents: list[str], top_k: int = 5) -> list[str]:
    """Rerank documents by query relevance using cross-encoder."""
    pairs = [(query, doc) for doc in documents]
    scores = reranker.predict(pairs)   # Returns relevance score for each (query, doc) pair
    ranked = sorted(zip(scores, documents), reverse=True)
    return [doc for _, doc in ranked[:top_k]]

def hybrid_retrieve_and_rerank(query: str, bm25_corpus: list[str],
                                vector_store, top_k: int = 5) -> list[str]:
    """Full hybrid retrieval pipeline: BM25 + vector + reranking."""
    from rank_bm25 import BM25Okapi
    
    # BM25 retrieval
    tokenised = [doc.lower().split() for doc in bm25_corpus]
    bm25 = BM25Okapi(tokenised)
    bm25_scores = bm25.get_scores(query.lower().split())
    bm25_top = [bm25_corpus[i] for i in np.argsort(bm25_scores)[-20:][::-1]]
    
    # Vector retrieval
    query_emb = client.embeddings.create(
        model="text-embedding-3-small", input=query
    ).data[0].embedding
    vector_results = vector_store.query(query_embeddings=[query_emb], n_results=20)
    vector_top = vector_results["documents"][0]
    
    # Merge and deduplicate
    combined = list({doc: None for doc in bm25_top + vector_top}.keys())
    
    # Rerank with cross-encoder
    return rerank(query, combined, top_k=top_k)</code></pre>`,

  exercises: [
    {
      title: "Complete the Streamlit Q&A Interface",
      description: "Build the Streamlit frontend for the Document Q&A system. The UI should have: (1) Sidebar: document upload (drag-and-drop for PDF/DOCX), list of ingested documents with page count and token count, current user's token budget remaining. (2) Main area: chat interface with user/AI bubbles, each AI response shows: the answer, below it a 'Sources' expander showing the top-3 retrieved passages with the source document and page number highlighted in yellow using st.markdown with HTML spans, a 'Cost' badge showing tokens used and USD cost. (3) A 'Why this answer?' button that calls a separate LLM to generate a chain-of-thought explanation of how the context supported the answer. Make the UI visually polished with custom CSS.",
      hint: "For source highlighting, use: highlighted = passage.replace(query_keyword, f'<span style=\"background:yellow\">{query_keyword}</span>'). For the token budget display, poll the Redis counter every 5 seconds: st.empty().metric('Tokens remaining', remaining). The 'Why this answer?' explanation can reuse the same LLM call pattern but with a meta-prompt: 'Given this context and this answer, explain step-by-step which specific sentences in the context support each claim in the answer.'"
    },
    {
      title: "Run and Interpret RAGAS Evaluation",
      description: "Create a 20-question evaluation set for your Document Q&A system: write 20 questions that span: (a) direct lookups (5 questions where the answer is verbatim in a document), (b) inference questions (5 questions requiring combining 2 document passages), (c) out-of-scope questions (5 questions whose answers are NOT in any document — the system should say so), (d) multi-hop questions (5 questions requiring 3+ document passages). Run RAGAS. Analyse: which question types have the lowest faithfulness? Which have the lowest context_recall? For the 3 worst-performing questions, manually inspect the retrieved context and diagnose why the system failed. Write a 300-word analysis with specific improvement recommendations for each failure mode.",
      hint: "For out-of-scope questions, check if the system correctly refuses: faithfulness should be high (it's not hallucinating) but answer_relevancy may be low if the refusal is verbose. For multi-hop failures, the issue is usually context_recall < 0.5 (retriever didn't find all relevant passages). Fix: increase retrieval top_k, or implement a follow-up retrieval step conditioned on the first retrieved passage."
    }
  ],

  resources: [
    { title: "Advanced RAG Techniques — Pinecone", url: "https://www.pinecone.io/learn/advanced-rag-techniques/", type: "article" },
    { title: "HyDE Paper — Hypothetical Document Embeddings", url: "https://arxiv.org/abs/2212.10496", type: "article" },
    { title: "RAGAS Documentation", url: "https://docs.ragas.io/en/stable/", type: "official" },
    { title: "Cross-Encoders for Reranking — SBERT", url: "https://www.sbert.net/examples/applications/cross-encoder/README.html", type: "official" },
    { title: "Streamlit Documentation", url: "https://docs.streamlit.io/", type: "official" },
    { title: "BM25 Algorithm Explained", url: "https://en.wikipedia.org/wiki/Okapi_BM25", type: "article" },
    { title: "LlamaIndex — Retrieval Documentation", url: "https://docs.llamaindex.ai/en/stable/module_guides/querying/retriever/", type: "official" },
    { title: "ChromaDB Documentation", url: "https://docs.trychroma.com/", type: "official" },
    { title: "LangChain — Q&A over Documents", url: "https://python.langchain.com/docs/tutorials/rag/", type: "official" },
    { title: "sentence-transformers Documentation", url: "https://sbert.net/", type: "official" }
  ],

  quiz: [
    {
      question: "In hybrid retrieval (BM25 + vector search), what types of queries does each method excel at, and why is their combination superior to either alone?",
      options: [
        "BM25 is better for long documents; vector search is better for short documents",
        "BM25 excels at keyword-exact matching (product codes, technical terms, names); vector search excels at semantic similarity (paraphrase retrieval, concept matching). Hybrid combines these strengths: BM25 catches exact keyword matches that vector search misses, while vector search finds semantically similar passages that BM25 misses due to vocabulary mismatch",
        "BM25 is faster and vector search is more accurate — hybrid takes the BM25 speed with vector accuracy",
        "BM25 is used for retrieval and vector search is only used for the reranking step"
      ],
      answer: 1,
      explanation: "BM25 is a bag-of-words model: it assigns high scores to documents containing the exact query terms. It excels when users use precise terminology — searching for 'transformer encoder-decoder' will rank documents containing exactly those words. But it fails for vocabulary mismatch: 'automobile' doesn't match 'car'. Vector search uses semantic embeddings: 'automobile' and 'car' are close in embedding space, so semantically similar documents rank high even without keyword overlap. But it can be confused by precise technical identifiers like 'CVE-2024-12345' or product model numbers. Hybrid retrieval (RRF — Reciprocal Rank Fusion is common for merging the ranked lists) consistently outperforms either method alone by 10-25% on standard IR benchmarks. The cross-encoder reranker then picks the best from the combined pool."
    },
    {
      question: "What is the key limitation of semantic caching with cosine similarity, and in which production scenario does it create the most risk?",
      options: [
        "Semantic caching is too slow for production use because embedding computation takes seconds",
        "High cosine similarity doesn't guarantee answer equivalence — 'What was the revenue of Acme Corp in 2023?' and 'What was the revenue of Acme Corp in 2024?' may have >0.95 similarity but require completely different (time-sensitive) answers",
        "Semantic caching violates GDPR because it stores user queries without consent",
        "Semantic caches hit memory limits quickly because embeddings are 1536-dimensional floats"
      ],
      answer: 1,
      explanation: "The most dangerous failure mode: time-sensitive or entity-specific queries that are semantically similar but factually different. 'What is the latest version of PyTorch?' cached from 6 months ago will return a stale answer with high confidence. 'What is Apple's stock price today?' is semantically almost identical to 'What was Apple's stock price yesterday?' but requires different answers. Mitigation strategies: (1) add a TTL (time-to-live) to cache entries — financial/news/time-sensitive answers cached for max 1 hour; (2) include entity fingerprints in the cache key — if the query contains date mentions, version numbers, or company names, treat them as mandatory match keys (not just semantic similarity); (3) lower the threshold to 0.98+ for factual Q&A systems; (4) tag cache entries by domain — real-time data domains bypass the cache entirely."
    }
  ]
};
