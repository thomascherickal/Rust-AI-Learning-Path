// ═══════════════════════════════════════════════════════════════
// DAY 89 — Project: Final Capstone — AI Showcase Application
// Phase 8, Week 18 | Thursday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 89, phase: 8, week: 18,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 34: Final Capstone — AI Showcase Application",
  shortTitle: "Final Capstone Project",
  description: "Build your final capstone project: a showcase AI application that demonstrates the full breadth of skills from this 90-day course — fine-tuning, RAG, agents, local deployment, evaluation, and production serving.",
  topics: ["capstone", "full-stack-ai", "project-showcase", "deployment", "evaluation"],
  estimatedTime: "5 hours",
  difficulty: "expert",
  techPills: ["python", "rust", "ai", "docker"],

  project: {
    icon: "🏆",
    num: 34,
    title: "AI Showcase Application",
    requirements: [
      "Choose a domain you're passionate about (options: developer tools, healthcare, education, finance, creative writing, or legal)",
      "The application must demonstrate at least 5 of: RAG, fine-tuning, agents, local LLM, semantic cache, evaluation framework, multi-modal, guardrails, observability",
      "A production-quality codebase: proper error handling, tests, type hints, logging, and documentation",
      "A live public demo (HuggingFace Spaces or Render) that anyone can use without setup",
      "An evaluation report: RAGAS or custom benchmark results demonstrating the system's quality",
      "A comprehensive README: architecture diagram, design decisions, benchmarks, and deployment instructions"
    ],
    deliverables: [
      "A public GitHub repository with all source code, tests, and documentation",
      "A live demo accessible at a public URL — no login required",
      "A technical blog post (800+ words) describing what you built, why, and the key engineering decisions",
      "A 3-minute demo video (Loom) showing the full user journey and key features",
      "A model card (if you fine-tuned a model) published on HuggingFace Hub"
    ],
    steps: [
      "Choose your domain and write a 1-paragraph product brief: 'I'm building X for Y users to accomplish Z. The key technical challenge is W.'",
      "Design the system architecture on paper: data flow, key components, API contracts between components",
      "Set up the project: create GitHub repo, configure dev environment, write requirements.txt, add pre-commit hooks (black, mypy, ruff)",
      "Build the core pipeline: document ingestion → embedding → vector store → retrieval → generation",
      "Add intelligence: fine-tuned model or LoRA adapter, agentic routing, or multi-modal capability",
      "Add production features: semantic caching, rate limiting, input/output guardrails, PII redaction",
      "Add observability: Langfuse tracing for every request, RAGAS evaluation on 20 test cases",
      "Write tests: unit tests for document processing, integration test for the RAG pipeline, end-to-end test for the API",
      "Build the UI: Gradio (fast) or Streamlit (more flexible) — deploy to HuggingFace Spaces",
      "Write the blog post, record the demo video, and publish the model card if applicable"
    ]
  },

  theory: `<h3>Choosing Your Capstone Domain</h3>
<p>The best capstone project is one you'd actually use or one that clearly signals value to your target employer. Here are 5 pre-designed capstone concepts with their technical requirements:</p>

<table class="comparison-table">
  <tr><th>Concept</th><th>Core Tech</th><th>Complexity</th><th>Demo Appeal</th></tr>
  <tr><td>Code Review AI</td><td>CodeGemma fine-tune + RAG over your codebase + Agents</td><td>High</td><td>Very High (engineers love this)</td></tr>
  <tr><td>Medical Q&A (Privacy-First)</td><td>Local LLM + RAG + PII redaction + medical guardrails</td><td>High</td><td>High (unique privacy angle)</td></tr>
  <tr><td>Research Paper Explainer</td><td>RAG + fine-tuned SLM + multi-modal (image understanding)</td><td>Medium</td><td>High (researchers love this)</td></tr>
  <tr><td>Legal Contract Analyser</td><td>Fine-tune + RAG + agents + structured output</td><td>High</td><td>High (non-engineers understand value)</td></tr>
  <tr><td>Learning Path Generator</td><td>Agents + RAG + fine-tune + personalisation</td><td>Medium</td><td>Very High (meta-demonstrator)</td></tr>
</table>

<h3>Technical Excellence Checklist</h3>
<pre><code class="language-python"># Every production-quality AI application needs:

# 1. Proper error handling with specific error types
class RAGError(Exception): pass
class RetrievalError(RAGError): pass
class GenerationError(RAGError): pass

# 2. Type hints throughout
from typing import Optional
def retrieve(query: str, n: int = 5) -> list[dict[str, str]]: ...

# 3. Logging (not print)
import logging
logger = logging.getLogger(__name__)
logger.info("Retrieved %d chunks for query: %s...", len(results), query[:50])

# 4. Config management (not hardcoded values)
from pydantic import BaseSettings
class Settings(BaseSettings):
    ollama_url: str = "http://localhost:11434"
    llm_model:  str = "phi4-mini"
    embed_model: str = "nomic-embed-text"
    class Config:
        env_file = ".env"

settings = Settings()

# 5. Tests
import pytest
def test_retrieval_returns_relevant_chunks():
    store = LocalVectorStore()
    store.add_documents([{"content": "Python is a programming language.", "metadata": {}}])
    results = store.search("What is Python?", n_results=1)
    assert len(results) == 1
    assert "Python" in results[0]["content"]

# 6. Async for I/O-bound operations
async def process_query(query: str) -> dict:
    tasks = [retrieve_docs(query), check_cache(query)]
    docs, cached = await asyncio.gather(*tasks)
    if cached:
        return cached
    return await generate_answer(query, docs)

# 7. Graceful degradation
def safe_embed(text: str) -> list[float] | None:
    try:
        return embedder.embed(text)
    except httpx.ConnectError:
        logger.warning("Ollama unavailable — falling back to keyword search")
        return None   # Caller handles None by using BM25 instead</code></pre>

<h3>Writing the Architecture Section of Your README</h3>
<pre><code class="language-markdown">## Architecture

### System Overview

\`\`\`
User Query
    │
    ▼
┌─────────────────────┐
│   Input Guardrail   │ ← PII detection (Presidio)
│   Jailbreak Check   │ ← Embedding-based classifier
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│   Semantic Cache    │ ← ChromaDB similarity lookup (threshold: 0.95)
│   (Cache Hit: 40%)  │ ← Average cache hit rate in production testing
└────────┬────────────┘
         │ Cache Miss
         ▼
┌─────────────────────┐
│   Query Rewriter    │ ← phi4-mini: expands query with synonyms/context
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│   Hybrid Retrieval  │ ← BM25 (top-20) + Vector (top-20) → dedup
│   + Reranking       │ ← cross-encoder/ms-marco reranks to top-5
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│   Local LLM         │ ← Phi-4-mini (fine-tuned) via Ollama
│   (Context Window)  │ ← 4096 tokens, streamed response
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│  Output Guardrail   │ ← PII redaction, medical disclaimer injection
└────────┬────────────┘
         │
         ▼
    Response + Sources
\`\`\`

### Key Design Decisions

| Decision | Option Chosen | Alternative | Why |
|----------|--------------|-------------|-----|
| LLM | Phi-4-mini (local) | GPT-4o (cloud) | Privacy requirement — data stays local |
| Vector DB | ChromaDB | Pinecone | No cloud dependency, persistent on disk |
| Retrieval | Hybrid BM25+vector | Vector only | BM25 handles exact term matches better |
| Reranking | cross-encoder | bi-encoder | 15% better NDCG@5 at 50ms latency cost |</code></pre>`,

  exercises: [
    {
      title: "Build Your Capstone Application End-to-End",
      description: "Complete your chosen capstone project. Required milestones by hour: (0-1h) Project setup, requirements.txt, repository structure. (1-2h) Core RAG or fine-tuning pipeline implemented. (2-3h) UI built and running locally. (3-4h) At least 2 production features added (caching, guardrails, observability, evaluation). (4-5h) Deployed to HuggingFace Spaces or Render, tests written, README complete. Submit: GitHub repo link, live demo URL. Evaluate your own project against the technical excellence checklist — mark each item as done or planned.",
      hint: "The most common time sink: over-engineering the data pipeline. Start with the simplest version that works: PyMuPDF for PDFs, fixed-size 300-word chunks, nomic-embed-text for embeddings, ChromaDB in-memory. You can improve chunking and retrieval after the demo works. For HuggingFace Spaces deployment: if your app uses local models, use the cloud API version for the demo (GPT-4o-mini for generation, text-embedding-3-small for embeddings). Spaces can't run Ollama, but your local version with Ollama is still part of the project — just show it in the video."
    },
    {
      title: "Run a Final Evaluation and Publish Results",
      description: "Before calling your capstone complete: (1) Create a test set of 20 questions covering your application's scope — include easy, medium, and hard cases. (2) Run RAGAS evaluation on all 20 questions — record faithfulness, answer_relevancy, context_precision, context_recall. (3) Run your baseline (without any fine-tuning or caching improvements) on the same 20 questions. (4) Create a comparison table showing improvement over baseline for each RAGAS metric. (5) Identify the 3 worst-performing test cases and diagnose why they failed. (6) Add the evaluation results to your README and your blog post. (7) Publish the evaluation data as a JSON file in your GitHub repo so readers can reproduce your results.",
      hint: "For the baseline comparison: use the same retrieval pipeline but replace your fine-tuned model with the base model (no LoRA). This isolates the impact of fine-tuning. For the evaluation JSON format: {\"test_cases\": [{\"question\": str, \"ground_truth\": str, \"model_answer\": str, \"ragas_scores\": {}}], \"aggregate\": {}}. This format is reusable — anyone can load it and reproduce your evaluation. A published evaluation with real numbers (not 'I tested it and it works well') is a strong differentiator when presenting your portfolio to hiring managers."
    }
  ],

  resources: [
    { title: "RAGAS Documentation — Evaluation Framework", url: "https://docs.ragas.io/", type: "official" },
    { title: "HuggingFace Spaces — Free AI Demo Hosting", url: "https://huggingface.co/docs/hub/spaces", type: "official" },
    { title: "Gradio Documentation", url: "https://www.gradio.app/docs/", type: "official" },
    { title: "Pydantic Settings — Configuration Management", url: "https://docs.pydantic.dev/latest/concepts/pydantic_settings/", type: "official" },
    { title: "pytest Documentation", url: "https://docs.pytest.org/en/stable/", type: "official" },
    { title: "pre-commit — Git Hooks for Code Quality", url: "https://pre-commit.com/", type: "tool" },
    { title: "Docker Compose Documentation", url: "https://docs.docker.com/compose/", type: "official" },
    { title: "GitHub Actions Documentation", url: "https://docs.github.com/en/actions", type: "official" },
    { title: "FastAPI Documentation", url: "https://fastapi.tiangolo.com/", type: "official" },
    { title: "Awesome README — Curated Examples", url: "https://github.com/matiassingers/awesome-readme", type: "github" }
  ],

  quiz: [
    {
      question: "You're demoing your capstone project to a hiring manager in a 30-minute technical interview. You have 10 minutes for the demo. What is the most effective way to structure those 10 minutes?",
      options: [
        "Spend the first 7 minutes explaining the architecture, then 3 minutes showing the UI",
        "Start with the live demo immediately (2 min of showing it working), then walk through 2-3 key engineering decisions and why you made them (5 min), then show the evaluation results (2 min) — leading with the tangible output creates engagement before diving into technical depth",
        "Run through all the features in the UI (10 minutes) to maximize what they see",
        "Show the code first (5 min) to demonstrate your technical depth, then demo the UI (5 min)"
      ],
      answer: 1,
      explanation: "Hiring managers are pattern matching: 'Can this person build things?' and 'Do they think clearly about engineering trade-offs?' The optimal structure addresses both. Starting with the live demo (it works!) immediately establishes credibility — before any technical explanation, they see the thing running. Then 'the 2-3 engineering decisions' section is the highest signal part of any technical presentation: what problem did you face? what options did you consider? why did you choose this approach? what would you change with more time? This demonstrates architectural thinking, which is what separates junior from senior engineers. Evaluation results at the end show rigor — you didn't just build it, you measured it. Starting with architecture diagrams (option A) is backwards — it front-loads the least engaging part."
    }
  ]
};
