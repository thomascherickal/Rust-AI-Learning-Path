export default {
  day: 26, date: "2026-07-13", phase: 2, week: 6, weekday: "Monday",
  type: "project", title: "PROJECT 11: Build a RAG System with LangChain + FAISS",
  shortTitle: "RAG System", difficulty: "advanced",
  estimatedTime: "5 hours", techPills: ["python", "ai"],
  topics: ["rag", "langchain", "faiss", "embeddings", "vector-search", "llm", "retrieval"],
  description: "Build a full Retrieval-Augmented Generation (RAG) system: document ingestion, chunking, embedding, vector search, and LLM-powered Q&A.",

  objectives: [
    "Understand the complete RAG architecture: Document → Chunk → Embed → Index → Retrieve → Generate",
    "Load and split documents with LangChain text splitters",
    "Generate embeddings with sentence-transformers (free) or OpenAI",
    "Build and query a FAISS vector index",
    "Connect retrieval to an LLM with a structured prompt template",
    "Evaluate retrieval quality: precision@k, MRR"
  ],

  theory: `
<h3>RAG Architecture: Why It Matters</h3>
<p>LLMs have a knowledge cutoff and can hallucinate. RAG grounds responses in real documents, enabling: up-to-date answers, citations, domain specialization, and reduced hallucination.</p>

<pre><code class="language-bash">pip install langchain langchain-community langchain-openai
pip install faiss-cpu sentence-transformers tiktoken
pip install pypdf unstructured[md] chromadb
</code></pre>

<pre><code class="language-python">import os
from pathlib import Path
from langchain_community.document_loaders import (
    PyPDFLoader, TextLoader, DirectoryLoader
)
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough, RunnableParallel

# ─── STAGE 1: DOCUMENT LOADING ────────────────────────────────
# Load from multiple sources
loaders = [
    PyPDFLoader("docs/rust_book.pdf"),
    TextLoader("docs/notes.md"),
    DirectoryLoader("docs/", glob="**/*.txt"),
]

all_docs = []
for loader in loaders:
    try:
        all_docs.extend(loader.load())
    except Exception as e:
        print(f"Loader error: {e}")

print(f"Loaded {len(all_docs)} documents")
</code></pre>

<pre><code class="language-python"># ─── STAGE 2: CHUNKING ────────────────────────────────────────
# The most important hyperparameter: chunk_size vs chunk_overlap tradeoff
splitter = RecursiveCharacterTextSplitter(
    chunk_size=512,       # ~400 tokens for most text
    chunk_overlap=64,     # Overlap ensures context is not lost at boundaries
    length_function=len,
    separators=["\n\n", "\n", ". ", " ", ""],  # Try large separators first
)

chunks = splitter.split_documents(all_docs)
print(f"Split into {len(chunks)} chunks")
print(f"Sample chunk: {chunks[0].page_content[:200]}")
print(f"Metadata: {chunks[0].metadata}")

# ─── STAGE 3: EMBEDDINGS ──────────────────────────────────────
# Free option: sentence-transformers (no API key needed)
embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2",  # 22M params, fast
    # Or for better quality: "BAAI/bge-large-en-v1.5"
    model_kwargs={"device": "cpu"},
    encode_kwargs={"normalize_embeddings": True},  # Important for cosine similarity!
)

# Quick embedding test
sample_embed = embeddings.embed_query("What is ownership in Rust?")
print(f"Embedding dimension: {len(sample_embed)}")  # 384 for MiniLM

# ─── STAGE 4: VECTOR INDEX ────────────────────────────────────
# FAISS: Facebook AI Similarity Search — extremely fast local vector DB
vectorstore = FAISS.from_documents(chunks, embeddings)

# Persist to disk
vectorstore.save_local("faiss_index")

# Load from disk
vectorstore = FAISS.load_local("faiss_index", embeddings, allow_dangerous_deserialization=True)
print(f"Index ready: {vectorstore.index.ntotal} vectors")
</code></pre>

<pre><code class="language-python"># ─── STAGE 5: RETRIEVAL + GENERATION ──────────────────────────
retriever = vectorstore.as_retriever(
    search_type="mmr",             # Maximal Marginal Relevance: diverse results
    search_kwargs={"k": 5, "fetch_k": 20, "lambda_mult": 0.7},
)

# Test retrieval
results = retriever.invoke("How does Rust handle memory management?")
for i, doc in enumerate(results):
    print(f"[{i+1}] {doc.page_content[:150]}...")

# ─── STAGE 6: LLM CONNECTION ──────────────────────────────────
# Using OpenAI (needs API key) or local Ollama (free)
from langchain_openai import ChatOpenAI
from langchain_community.llms import Ollama

# Option A: OpenAI
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0, max_tokens=1024)

# Option B: Local Ollama (free!)
# llm = Ollama(model="mistral", temperature=0)

# RAG Prompt Template
rag_prompt = ChatPromptTemplate.from_template("""
You are an expert assistant. Answer the question using ONLY the provided context.
If the context doesn't contain enough information, say "I don't have enough context."
Always cite the source document when possible.

Context:
{context}

Question: {question}

Answer:""")

def format_docs(docs: list) -> str:
    return "\n\n".join(f"[Source: {d.metadata.get('source','?')}]\n{d.page_content}" for d in docs)

# LCEL chain (LangChain Expression Language)
rag_chain = (
    RunnableParallel(
        context=(retriever | format_docs),
        question=RunnablePassthrough(),
    )
    | rag_prompt
    | llm
    | StrOutputParser()
)

# Query the RAG system
question = "What is the borrow checker in Rust and why is it important?"
answer = rag_chain.invoke(question)
print(f"Q: {question}")
print(f"A: {answer}")
</code></pre>

<pre><code class="language-python"># ─── EVALUATION: Retrieval Quality ────────────────────────────
def precision_at_k(retrieved_ids: list, relevant_ids: list, k: int) -> float:
    top_k = retrieved_ids[:k]
    return len(set(top_k) & set(relevant_ids)) / k

def mean_reciprocal_rank(retrieved_ids: list, relevant_ids: set) -> float:
    for rank, doc_id in enumerate(retrieved_ids, 1):
        if doc_id in relevant_ids:
            return 1.0 / rank
    return 0.0

# Build evaluation set (manually annotated)
eval_questions = [
    {
        "question": "What is ownership in Rust?",
        "relevant_chunks": [0, 5, 12],  # chunk indices
    },
]

for q in eval_questions:
    results = vectorstore.similarity_search_with_score(q["question"], k=10)
    retrieved_ids = [i for i, _ in enumerate(results)]
    p_at_5 = precision_at_k(retrieved_ids, q["relevant_chunks"], k=5)
    mrr = mean_reciprocal_rank(retrieved_ids, set(q["relevant_chunks"]))
    print(f"P@5={p_at_5:.2f}, MRR={mrr:.2f}")
</code></pre>
  `,

  project: {
    icon: "🔍",
    num: 11,
    title: "RAG System with LangChain + FAISS",
    requirements: [
      "Document ingestion from at least 2 file types (PDF + text)",
      "RecursiveCharacterTextSplitter with chunk_size=512, overlap=64",
      "Embeddings with sentence-transformers (free) or OpenAI",
      "FAISS vector index persisted to disk",
      "MMR retrieval with k=5 for diverse results",
      "Answer grounded in retrieved context (no hallucination)"
    ],
    deliverables: [
      "Working RAG chatbot that answers questions from your documents",
      "FAISS index saved to disk and loadable",
      "Evaluation report: precision@5 on 10 test questions",
      "Chunk size ablation: test chunk_size=[256, 512, 1024] on same questions",
      "README with: architecture diagram, how to add new documents"
    ],
    steps: [
      "Install all dependencies: langchain, faiss-cpu, sentence-transformers",
      "Prepare at least 3 documents (can use Rust book PDFs or any technical docs)",
      "Load documents and split into chunks",
      "Generate and store embeddings in FAISS",
      "Test retrieval with 5 known questions",
      "Connect to LLM (OpenAI or Ollama)",
      "Build LCEL chain with rag_prompt",
      "Evaluate retrieval with precision@k on a small labeled test set"
    ]
  },

  resources: [
    { title: "LangChain RAG Tutorial", url: "https://python.langchain.com/docs/tutorials/rag/", type: "official" },
    { title: "FAISS Documentation", url: "https://faiss.ai/", type: "official" },
    { title: "sentence-transformers Models", url: "https://www.sbert.net/docs/pretrained_models.html", type: "official" },
    { title: "LCEL (LangChain Expression Language)", url: "https://python.langchain.com/docs/concepts/lcel/", type: "official" },
    { title: "RAG Survey (Gao et al., 2023)", url: "https://arxiv.org/abs/2312.10997", type: "article" },
    { title: "Ollama — Run LLMs Locally (Free)", url: "https://ollama.ai/", type: "tool" }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Hybrid search (dense + sparse BM25)
from langchain_community.retrievers import BM25Retriever
from langchain.retrievers import EnsembleRetriever

# Dense retriever (semantic)
dense_retriever = vectorstore.as_retriever(search_kwargs={"k": 5})

# Sparse retriever (keyword BM25)
bm25_retriever = BM25Retriever.from_documents(chunks, k=5)

# Ensemble: 60% dense, 40% sparse (tune for your domain)
hybrid_retriever = EnsembleRetriever(
    retrievers=[dense_retriever, bm25_retriever],
    weights=[0.6, 0.4],
)

# Test
results = hybrid_retriever.invoke("borrow checker lifetime Rust")
for r in results:
    print(r.page_content[:100])
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Hybrid Search:</strong>
  <ol>
    <li>When does BM25 outperform dense embedding search? Give 2 concrete examples.</li>
    <li>What does the EnsembleRetriever do when both retrievers return the same document?</li>
    <li>The weights [0.6, 0.4] — how would you tune these? What metric would you optimize?</li>
    <li>For a legal document search use case, would you change the ratio? Why?</li>
  </ol>
</div>
  `,

  exercises: [
    {
      title: "Add Conversation Memory",
      description: "Extend the RAG chain to support multi-turn conversations. Store the last 5 exchanges in memory. Include them in the prompt: 'Chat History: {history}'. The model should be able to answer follow-up questions like 'Can you elaborate on point 2?'",
      hint: "from langchain.memory import ConversationBufferWindowMemory. Use RunnableWithMessageHistory from langchain_core."
    },
    {
      title: "Document Freshness Filter",
      description: "Add metadata filtering to FAISS retrieval. Each document chunk should have a 'date' metadata field. Add a retriever filter that only returns chunks dated within the last 6 months. Test with a mix of old and new documents.",
      hint: "FAISS.as_retriever(search_kwargs={'k': 5, 'filter': {'date': {'$gte': cutoff_date}}}). Add dates to metadata when loading documents."
    }
  ],

  quiz: [
    {
      question: "Why is MMR (Maximal Marginal Relevance) retrieval better than simple top-k similarity for RAG?",
      options: [
        "MMR is always faster than top-k retrieval",
        "MMR balances relevance AND diversity — avoiding returning 5 nearly identical chunks, which wastes context window space",
        "MMR uses BM25 keyword search internally",
        "MMR requires no embedding model"
      ],
      answer: 1,
      explanation: "Simple top-k returns the k most similar chunks — but if your document has the same information repeated in 5 places, you get 5 near-duplicate chunks. MMR iteratively selects documents that are relevant but diverse from already-selected documents. This maximizes information density in your context window."
    }
  ]
};
