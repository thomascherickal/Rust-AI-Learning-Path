export default {
  day: 40, date: "2026-07-31", phase: 2, week: 8, weekday: "Friday",
  type: "lesson", title: "AI Code Reading Lab 2: Dissect a Production RAG Pipeline",
  shortTitle: "AI Code Reading #2", difficulty: "advanced",
  estimatedTime: "3 hours", techPills: ["python", "ai"],
  topics: ["rag-architecture", "production-code", "code-review", "ai-patterns", "architecture-decisions"],
  description: "Deeply analyze a production-grade RAG pipeline — understand every design decision, identify potential failure modes, and propose improvements.",

  objectives: [
    "Apply the 5-step code reading framework to a production RAG system",
    "Identify the 8 main failure modes of RAG systems",
    "Understand advanced RAG techniques: re-ranking, query expansion, HyDE",
    "Trace data flow from user query to final answer",
    "Write a code review with specific, actionable improvements",
    "Benchmark and profile a RAG pipeline end-to-end"
  ],

  theory: `
<h3>Advanced RAG: Production-Grade Implementation</h3>
<p>This is a real production RAG pipeline. Apply the 5-step reading framework and identify every design decision.</p>

<pre><code class="language-python">"""
Production RAG Pipeline — Read this code critically!
Source: Adapted from real production systems
"""
import asyncio, logging, hashlib
from functools import lru_cache
from typing import Optional
from dataclasses import dataclass, field
from langchain_community.vectorstores import Qdrant
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain.retrievers import ContextualCompressionRetriever
from langchain.retrievers.document_compressors import CrossEncoderReranker
from langchain_community.cross_encoders import HuggingFaceCrossEncoder

logger = logging.getLogger(__name__)

@dataclass
class RAGConfig:
    # Retrieval
    embedding_model: str = "text-embedding-3-small"
    reranker_model:  str = "cross-encoder/ms-marco-MiniLM-L-6-v2"
    top_k_retrieve:  int = 20     # Initial retrieval — over-retrieve
    top_k_rerank:    int = 5      # After re-ranking — return these to LLM
    mmr_lambda:      float = 0.7  # MMR diversity weight

    # Generation
    llm_model:       str = "gpt-4o-mini"
    temperature:     float = 0.0  # Always 0 for factual RAG!
    max_tokens:      int = 1024
    context_budget:  int = 3000   # Max chars of context

    # Cache
    cache_ttl_secs:  int = 3600   # 1 hour response cache

class ProductionRAG:
    def __init__(self, vectorstore: Qdrant, config: RAGConfig = RAGConfig()):
        self.cfg = config
        self._response_cache: dict[str, str] = {}

        # Embeddings — shared between retrieval and HyDE
        self.embeddings = OpenAIEmbeddings(model=config.embedding_model)

        # Base retriever with MMR
        base_retriever = vectorstore.as_retriever(
            search_type="mmr",
            search_kwargs={"k": config.top_k_retrieve, "lambda_mult": config.mmr_lambda}
        )

        # Re-ranker: cross-encoder is slower but much more accurate than bi-encoder
        reranker = CrossEncoderReranker(
            model=HuggingFaceCrossEncoder(model_name=config.reranker_model),
            top_n=config.top_k_rerank,
        )
        self.retriever = ContextualCompressionRetriever(
            base_compressor=reranker,
            base_retriever=base_retriever,
        )

        # Generation LLM
        self.llm = ChatOpenAI(
            model=config.llm_model,
            temperature=config.temperature,
            max_tokens=config.max_tokens,
        )

        # Prompts
        self.rag_prompt = ChatPromptTemplate.from_messages([
            ("system", """You are a precise, factual assistant.
RULES:
1. Answer ONLY using the provided context. Never use prior knowledge.
2. If the context doesn't contain the answer, say: "The provided context doesn't contain information about this."
3. Always cite your source: [Source: {source}]
4. Be concise. Use bullet points for lists.

Context:
{context}"""),
            ("human", "{question}"),
        ])

        self.query_expansion_prompt = ChatPromptTemplate.from_messages([
            ("system", "Generate 3 alternative phrasings of the user's question. Return as a newline-separated list."),
            ("human", "{question}"),
        ])

    def _cache_key(self, question: str) -> str:
        return hashlib.md5(question.encode()).hexdigest()

    async def _expand_query(self, question: str) -> list[str]:
        """Multi-query retrieval: expand question to catch more relevant docs."""
        chain = self.query_expansion_prompt | self.llm | StrOutputParser()
        result = await chain.ainvoke({"question": question})
        alternatives = [q.strip() for q in result.split("\n") if q.strip()]
        return [question] + alternatives[:2]  # Original + 2 alternatives

    def _format_context(self, docs: list) -> str:
        """Budget context tokens to avoid LLM context overflow."""
        context_parts = []
        total_chars = 0

        for doc in docs:
            content = doc.page_content.strip()
            source = doc.metadata.get("source", "unknown")
            entry = f"[Source: {source}]\n{content}"

            if total_chars + len(entry) > self.cfg.context_budget:
                logger.warning(f"Context budget reached at {total_chars} chars")
                break

            context_parts.append(entry)
            total_chars += len(entry)

        return "\n\n---\n\n".join(context_parts)

    async def query(self, question: str, use_cache: bool = True) -> dict:
        """Full async RAG pipeline with caching and query expansion."""
        # Check cache
        cache_key = self._cache_key(question)
        if use_cache and cache_key in self._response_cache:
            logger.info(f"Cache hit for: {question[:50]}")
            return {"answer": self._response_cache[cache_key], "cached": True}

        try:
            # 1. Query expansion
            queries = await self._expand_query(question)
            logger.debug(f"Expanded to {len(queries)} queries")

            # 2. Retrieve with all queries, deduplicate by content hash
            all_docs = []
            seen_hashes = set()
            for q in queries:
                docs = await asyncio.get_event_loop().run_in_executor(
                    None, self.retriever.invoke, q
                )
                for doc in docs:
                    h = hashlib.md5(doc.page_content.encode()).hexdigest()
                    if h not in seen_hashes:
                        seen_hashes.add(h)
                        all_docs.append(doc)

            if not all_docs:
                return {"answer": "No relevant information found in the knowledge base.", "cached": False}

            # 3. Format context
            context = self._format_context(all_docs)

            # 4. Generate
            chain = self.rag_prompt | self.llm | StrOutputParser()
            answer = await chain.ainvoke({"question": question, "context": context, "source": "knowledge base"})

            # 5. Cache and return
            self._response_cache[cache_key] = answer
            return {
                "answer": answer,
                "sources": [d.metadata.get("source") for d in all_docs[:5]],
                "num_docs": len(all_docs),
                "cached": False,
            }

        except Exception as e:
            logger.error(f"RAG pipeline error: {e}", exc_info=True)
            raise
</code></pre>

<h3>RAG Failure Mode Analysis</h3>
<table class="comparison-table">
  <tr><th>Failure Mode</th><th>Symptom</th><th>Fix</th></tr>
  <tr><td>Retrieval miss</td><td>Relevant docs not returned</td><td>Query expansion, hybrid search</td></tr>
  <tr><td>Hallucination</td><td>Facts not in context</td><td>Faithfulness check, strict prompt</td></tr>
  <tr><td>Context stuffing</td><td>LLM ignores middle context</td><td>Context budget, re-ranking</td></tr>
  <tr class="highlight"><td>Semantic loss</td><td>Bad chunking cuts concepts</td><td>Larger chunks, structure-aware split</td></tr>
  <tr><td>Query-doc mismatch</td><td>Question vs fact format differ</td><td>HyDE: embed answer, not question</td></tr>
  <tr><td>Stale knowledge</td><td>Outdated information returned</td><td>Metadata date filtering</td></tr>
  <tr><td>No attribution</td><td>User can't verify sources</td><td>Explicit citation in prompt</td></tr>
  <tr><td>Cache staleness</td><td>Cached wrong answer served</td><td>TTL + invalidation strategy</td></tr>
</table>
  `,

  resources: [
    { title: "Advanced RAG Survey (2024)", url: "https://arxiv.org/abs/2312.10997", type: "article" },
    { title: "HyDE — Hypothetical Document Embeddings", url: "https://arxiv.org/abs/2212.10496", type: "article" },
    { title: "Cross-Encoder Re-ranking (MS-MARCO)", url: "https://huggingface.co/cross-encoder/ms-marco-MiniLM-L-6-v2", type: "tool" },
    { title: "Qdrant Documentation", url: "https://qdrant.tech/documentation/", type: "official" },
    { title: "LangChain ContextualCompressionRetriever", url: "https://python.langchain.com/docs/how_to/contextual_compression/", type: "official" }
  ],

  exercises: [
    {
      title: "Implement HyDE",
      description: "Hypothetical Document Embeddings: instead of embedding the query, use an LLM to generate a hypothetical answer, then embed THAT for retrieval. Implement hyde_retrieve(question) and compare retrieval quality vs direct query embedding on 20 test questions.",
      hint: "hyde_prompt = 'Write a brief paragraph that would answer: {question}'. Embed the generated paragraph, not the original question."
    },
    {
      title: "End-to-End Latency Profiling",
      description: "Add timing instrumentation to every step in ProductionRAG.query(): query expansion, retrieval, re-ranking, context formatting, LLM generation. Run 50 queries and report: P50/P95/P99 latency, and which step contributes most to total latency.",
      hint: "Use time.perf_counter() before and after each step. Store timings in a dict returned with the response."
    }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Self-RAG — model decides when to retrieve
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
import re

class SelfRAG:
    """Model first decides IF retrieval is needed, then retrieves."""
    def __init__(self, retriever, llm_model="gpt-4o-mini"):
        self.retriever = retriever
        self.llm = ChatOpenAI(model=llm_model, temperature=0)

    def _needs_retrieval(self, question: str) -> bool:
        """Ask the LLM: does this question require factual lookup?"""
        prompt = f"""Does answering this question require looking up specific facts, data, or documents?
Question: {question}
Reply with YES or NO only."""
        response = self.llm.invoke(prompt).content.strip().upper()
        return response == "YES"

    def _is_answer_supported(self, answer: str, docs: list) -> bool:
        """Validate answer is grounded in retrieved docs."""
        context = "\n".join(d.page_content[:200] for d in docs)
        prompt = f"Is this answer supported by the context? YES or NO.\nContext: {context}\nAnswer: {answer}"
        return self.llm.invoke(prompt).content.strip().upper() == "YES"

    def answer(self, question: str) -> dict:
        if not self._needs_retrieval(question):
            # Answer from parametric knowledge
            answer = self.llm.invoke(question).content
            return {"answer": answer, "retrieved": False}

        docs = self.retriever.invoke(question)
        context = "\n".join(d.page_content for d in docs)
        prompt = f"Answer using context:\n{context}\n\nQuestion: {question}"
        answer = self.llm.invoke(prompt).content
        supported = self._is_answer_supported(answer, docs)
        return {"answer": answer, "retrieved": True, "grounded": supported}
</code></pre>
<div class="info-box note">
  <strong>AI Code Reading Lab — Analyze This Code:</strong>
  <ol>
    <li><strong>Architecture Map:</strong> Draw the data flow. How many LLM calls happen for a simple factual question? For a complex one?</li>
    <li><strong>Shape Tracing:</strong> What type does docs contain? What is the format of each doc?</li>
    <li><strong>Hyperparameter Analysis:</strong> The retrieval decision is binary (YES/NO) — what happens for borderline questions?</li>
    <li><strong>Training Assumptions:</strong> Self-RAG assumes the model can accurately judge "retrieval needed" — is this reliable?</li>
    <li><strong>Failure Mode Hunt:</strong> What happens if _is_answer_supported gives a wrong answer? What's the failure mode?</li>
    <li><strong>Proposed Improvement:</strong> How would you make the retrieval decision more nuanced (e.g., confidence levels)?</li>
  </ol>
</div>
  `,

  quiz: [
    {
      question: "Why does the production RAG use a cross-encoder re-ranker AFTER bi-encoder retrieval, rather than using the cross-encoder for initial retrieval?",
      options: [
        "Cross-encoders require GPU, bi-encoders don't",
        "Cross-encoders compare query+document jointly (more accurate) but are O(n) — too slow for 100K+ documents. Bi-encoders pre-compute document embeddings (O(1) retrieval) then cross-encoder scores just the top-20 candidates.",
        "Cross-encoders can't produce embeddings",
        "Bi-encoders have better recall, cross-encoders have better precision"
      ],
      answer: 1,
      explanation: "Bi-encoders (BERT-based embedding models) encode query and document independently. At query time, you just compute query embedding and do approximate nearest neighbor search — O(log n). Cross-encoders take (query, document) as joint input — much more accurate but must process each document at query time — O(n). The hybrid: retrieve 20 candidates fast with bi-encoder, re-rank 20 accurately with cross-encoder. Best of both worlds."
    },
    {
      question: "What is the 'lost in the middle' problem with LLM context windows?",
      options: [
        "LLMs can't process contexts longer than 2048 tokens",
        "Attention models give more weight to information at the beginning and end of context — documents in the middle are often ignored, even if most relevant",
        "Longer contexts always produce longer answers",
        "LLMs lose formatting information in the middle of responses"
      ],
      answer: 1,
      explanation: "Research shows LLMs have a U-shaped attention pattern: they strongly attend to text at the start and end of context, but underweight the middle. For RAG: if your most relevant document is chunk 7 of 10, the model may effectively ignore it. Mitigations: put most relevant chunks at start/end, use models with better long-context attention, or limit context size."
    }
  ]
};
