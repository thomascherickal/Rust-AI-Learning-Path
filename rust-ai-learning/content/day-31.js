// ═══════════════════════════════════════════════════════════════
// DAY 31 — PROJECT 13: Multi-Document RAG System with LangChain & ChromaDB
// Phase 3, Week 7 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 31, phase: 3, week: 7,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 13: Multi-Document RAG System with LangChain & ChromaDB",
  shortTitle: "Multi-Doc RAG System",
  description: "Build a production-grade Retrieval-Augmented Generation system: ingest multiple document types, embed with sentence-transformers, store in ChromaDB, and answer questions with source citations.",
  topics: ["rag", "retrieval", "chromadb", "langchain", "embeddings", "document-loading", "chunking"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Load and process multiple document formats (PDF, DOCX, Markdown, HTML) with LangChain loaders",
    "Apply text chunking strategies: recursive character splitting with overlap",
    "Generate embeddings with sentence-transformers (local, no API key needed)",
    "Store and query embeddings in ChromaDB with metadata filtering",
    "Build a RAG chain with context retrieval, prompt assembly, and LLM answer generation",
    "Evaluate retrieval quality with RAGAS metrics: faithfulness, answer relevancy, context precision"
  ],

  theory: `<h3>RAG Architecture</h3>
<pre><code class="language-bash">Documents (PDF, MD, DOCX)
    |
[Document Loaders]
    |
[Text Splitter] — chunk_size=512, overlap=50
    |
[Embedding Model] — sentence-transformers/all-MiniLM-L6-v2
    |
[ChromaDB Vector Store]
    |
Query -&gt; [Retriever] -&gt; Top-K chunks
    |
[RAG Chain] -&gt; LLM (GPT-4o-mini / Ollama)
    |
Answer + Source Citations</code></pre>

<h3>1. Document Loading and Chunking</h3>
<pre><code class="language-python">from langchain_community.document_loaders import (
    PyPDFLoader, UnstructuredMarkdownLoader,
    DirectoryLoader, TextLoader
)
from langchain.text_splitter import RecursiveCharacterTextSplitter
from pathlib import Path

def load_documents(docs_dir: str) -&gt; list:
    loaders = [
        DirectoryLoader(docs_dir, glob="**/*.pdf",  loader_cls=PyPDFLoader),
        DirectoryLoader(docs_dir, glob="**/*.md",   loader_cls=UnstructuredMarkdownLoader),
        DirectoryLoader(docs_dir, glob="**/*.txt",  loader_cls=TextLoader),
    ]
    docs = []
    for loader in loaders:
        try:
            docs.extend(loader.load())
        except Exception as e:
            print(f"Warning: {e}")
    print(f"Loaded {len(docs)} documents")
    return docs

def chunk_documents(docs, chunk_size=512, overlap=50):
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=overlap,
        separators=["

", "
", ". ", " ", ""],
        length_function=len,
    )
    chunks = splitter.split_documents(docs)
    print(f"Split into {len(chunks)} chunks")
    return chunks</code></pre>

<h3>2. ChromaDB Vector Store</h3>
<pre><code class="language-python">import chromadb
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings

# Local embedding model — no API key needed
embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2",
    model_kwargs={"device": "cpu"},
    encode_kwargs={"normalize_embeddings": True},
)

PERSIST_DIR = "./chroma_db"

def build_vectorstore(chunks):
    vectorstore = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=PERSIST_DIR,
        collection_name="rag_docs",
    )
    print(f"ChromaDB populated: {vectorstore._collection.count()} vectors")
    return vectorstore

def load_vectorstore():
    return Chroma(
        persist_directory=PERSIST_DIR,
        embedding_function=embeddings,
        collection_name="rag_docs",
    )

# Similarity search with metadata filter
def search(vectorstore, query: str, k=5, source_filter: str = None):
    filter_dict = {"source": source_filter} if source_filter else None
    results = vectorstore.similarity_search_with_score(
        query, k=k, filter=filter_dict
    )
    return [(doc, score) for doc, score in results]</code></pre>

<h3>3. RAG Chain</h3>
<pre><code class="language-python">from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough
from langchain_openai import ChatOpenAI

RAG_PROMPT = ChatPromptTemplate.from_messages([
    ("system", '''You are a helpful AI assistant. Answer questions ONLY based on the provided context.
If the answer is not in the context, say "I don't have information about that."
Always cite your sources by mentioning the document name.

Context:
{context}'''),
    ("human", "{question}"),
])

def format_docs(docs):
    return "

---

".join(
        f"Source: {doc.metadata.get('source', 'unknown')}
{doc.page_content}"
        for doc in docs
    )

def build_rag_chain(vectorstore, llm_model="gpt-4o-mini"):
    retriever = vectorstore.as_retriever(search_kwargs={"k": 4})
    llm = ChatOpenAI(model=llm_model, temperature=0)

    chain = (
        {"context": retriever | format_docs, "question": RunnablePassthrough()}
        | RAG_PROMPT
        | llm
        | StrOutputParser()
    )
    return chain

def ask(chain, question: str):
    print(f"
Q: {question}")
    print("A:", chain.invoke(question))</code></pre>

<h3>4. Evaluation with RAGAS</h3>
<pre><code class="language-python">from ragas import evaluate
from ragas.metrics import faithfulness, answer_relevancy, context_precision
from datasets import Dataset

# Build evaluation dataset
eval_data = {
    "question": ["What is BERT?", "How does RAG work?"],
    "answer": [],        # Model answers
    "contexts": [],      # Retrieved contexts (list of lists)
    "ground_truth": ["BERT is a transformer encoder model...", "RAG retrieves..."],
}

for q in eval_data["question"]:
    docs = vectorstore.similarity_search(q, k=4)
    ctx = [d.page_content for d in docs]
    ans = chain.invoke(q)
    eval_data["answer"].append(ans)
    eval_data["contexts"].append(ctx)

dataset = Dataset.from_dict(eval_data)
results = evaluate(dataset, metrics=[faithfulness, answer_relevancy, context_precision])
print(results.to_pandas())</code></pre>

<div class="info-box important">⚠️ <strong>Chunk Size Matters:</strong> Too-large chunks (>1000 chars) include irrelevant context, reducing precision. Too-small chunks (&lt;100 chars) miss complete thoughts, reducing faithfulness. 400-600 chars with 10% overlap is a good starting point for most documents.</div>`,

  project: {
    icon: "\ud83d\udcda",
    num: 13,
    title: "Multi-Document RAG System with LangChain & ChromaDB",
    requirements: ["Document loader supporting PDF, Markdown, and TXT formats",
        "RecursiveCharacterTextSplitter with configurable chunk_size and overlap",
        "ChromaDB persisted vector store with sentence-transformers embeddings",
        "LCEL RAG chain returning answers with source citations",
        "RAGAS evaluation on 5+ test questions"],
    deliverables: ["Working RAG system querying a local document collection",
        "RAGAS evaluation table showing faithfulness, relevancy, precision",
        "Chunking strategy comparison (3 chunk sizes) with RAGAS scores",
        "CLI script: python rag.py ask 'Your question here'"],
    steps: ["pip install langchain chromadb ragas sentence-transformers pypdf",
        "Collect 5+ documents (PDFs or markdown) on a topic you know well",
        "Implement load_documents() and chunk_documents()",
        "Build and persist the ChromaDB vectorstore with HuggingFace embeddings",
        "Implement build_rag_chain() with the RAG prompt template",
        "Test: ask 5 questions and inspect retrieved source citations",
        "Build RAGAS evaluation dataset and run evaluate()",
        "Compare chunking strategies: 256/512/1024 with RAGAS metrics"]
  },

  resources: [
    { title: "LangChain RAG Tutorial", url: "https://python.langchain.com/docs/tutorials/rag/", type: "official" },
    { title: "ChromaDB Documentation", url: "https://docs.trychroma.com/", type: "official" },
    { title: "RAGAS Evaluation Framework", url: "https://docs.ragas.io/", type: "official" },
    { title: "sentence-transformers Documentation", url: "https://www.sbert.net/", type: "official" },
    { title: "LangChain Document Loaders", url: "https://python.langchain.com/docs/integrations/document_loaders/", type: "official" },
    { title: "RecursiveCharacterTextSplitter Docs", url: "https://python.langchain.com/api_reference/text_splitters/character/langchain_text_splitters.character.RecursiveCharacterTextSplitter.html", type: "official" },
    { title: "LangChain ChromaDB Integration", url: "https://python.langchain.com/docs/integrations/vectorstores/chroma/", type: "official" },
    { title: "Retrieval-Augmented Generation Paper (Lewis et al. 2020)", url: "https://arxiv.org/abs/2005.11401", type: "paper" },
    { title: "HuggingFace Sentence Transformers Models", url: "https://huggingface.co/sentence-transformers", type: "official" },
    { title: "LangChain Retrieval Concepts", url: "https://python.langchain.com/docs/concepts/retrieval/", type: "official" }
  ],

  exercises: [
    { title: "Evaluate chunking strategies", description: "Build the same RAG system with three different chunk sizes: 256, 512, and 1024 characters (same overlap ratio: 10%). For the same 5 questions, compare RAGAS faithfulness and context_precision scores. Which chunk size wins?", hint: "Run evaluate() three times with different vectorstores. Use the same LLM and retrieval k=4 for fair comparison." },
    { title: "Add metadata filtering", description: "Extend the RAG system to accept a --source flag that restricts retrieval to chunks from a specific document. Verify that `candle-cli embed --compare` only returns chunks from that document.", hint: "Use vectorstore.as_retriever(search_kwargs={'k': 4, 'filter': {'source': source_name}}). Metadata is set from the loader's source field." }
  ],

  quiz: [
    { question: "Why is chunk overlap important in RAG text splitting?", options: ["It reduces storage costs", "It ensures sentences/concepts split across chunk boundaries still appear in at least one chunk, preventing loss of context", "It speeds up retrieval", "It reduces embedding model load"], answer: 1, explanation: "If a key sentence is split exactly at the chunk boundary, both chunks would have incomplete information. Overlap (typically 10-20% of chunk_size) ensures such sentences appear fully in at least one chunk." },
    { question: "What does RAGAS 'faithfulness' measure in a RAG system?", options: ["How fast the retrieval is", "Whether the generated answer is grounded in (supported by) the retrieved context, not hallucinated", "How relevant the retrieved documents are", "The accuracy of the embedding model"], answer: 1, explanation: "Faithfulness measures hallucination: does the LLM's answer contain only claims that are supported by the retrieved context? A score of 1.0 means everything stated can be traced back to the retrieved documents." }
  ]
};
