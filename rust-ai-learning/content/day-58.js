// ═══════════════════════════════════════════════════════════════
// DAY 58 — PROJECT 25: Production AI Application with Multiple Design Patterns
// Phase 4, Week 12 | Wednesday | 6 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 58, phase: 4, week: 12,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 25: Production AI Application with Multiple Design Patterns",
  shortTitle: "AI Patterns in Practice",
  description: "Build a production-grade AI Research Assistant combining Router, Fallback, Self-Critique, and Guardrails patterns with full observability via Langfuse — a robust multi-model system with PII protection, Pydantic output schemas, and per-request distributed tracing.",
  topics: ["router-pattern-impl", "fallback-chain", "self-critique-loop", "guardrails-impl", "structured-output", "observability"],
  estimatedTime: "6 hours",
  difficulty: "expert",
  techPills: ["python", "ai"],

  objectives: [
    "Design a multi-layer AI application architecture combining multiple patterns (Router → RAG → Generate → Self-Critique → Guardrails → Structured Output)",
    "Implement LiteLLM multi-provider fallback with claude-haiku as primary and gpt-4o-mini as fallback, handling rate limits and timeouts transparently",
    "Build a lightweight intent router that classifies queries into research, factual, and calculation tracks using a fast LLM call",
    "Implement a Self-Critique loop with configurable max iterations and a confidence threshold for early termination",
    "Integrate Microsoft Presidio for PII detection on user inputs as a pre-flight input guardrail",
    "Define a Pydantic ResearchResponse schema enforced via instructor for guaranteed structured output",
    "Instrument every pattern step as a Langfuse span with token counts, latency, and model-used metadata for full observability"
  ],

  theory: `<h3>Application Architecture: The Research Assistant</h3>
<p>This project builds a production Research Assistant API that answers complex questions by combining multiple AI design patterns in a single request pipeline. The key insight is that each pattern addresses a specific failure mode: the Router prevents expensive model calls for simple queries; the RAG provides grounding context; the Self-Critique catches hallucinations; the Guardrails enforce safety; and Structured Output ensures the response is machine-parseable.</p>

<p>Full request pipeline (ASCII architecture):</p>
<pre><code>User Request
     │
     ▼
[Input Guardrail: Presidio PII Detection]
     │ (422 if PII found)
     ▼
[Router: lightweight LLM intent classification]
     │
  ┌──┴──────────────────┐
  │ research │ factual  │ calculation
  ▼          ▼          ▼
[ChromaDB RAG] [KB lookup] [Python eval]
  │             │           │
  └──────┬──────┘           │
         ▼                  │
[LLM Generate — LiteLLM with Fallback]
         │
         ▼
[Self-Critique Loop (max 2 iterations)]
         │
         ▼
[Output Guardrail: RAGAS faithfulness check]
         │
         ▼
[instructor: enforce ResearchResponse schema]
         │
         ▼
  Structured JSON Response</code></pre>

<h3>Implementation Stack</h3>
<p>Each component was chosen for production readiness and interoperability:</p>
<ul>
  <li><strong>FastAPI</strong>: async-first HTTP framework; supports BackgroundTasks for shadow logging</li>
  <li><strong>LiteLLM</strong>: provider-agnostic LLM client; handles fallbacks, retries, and rate limiting</li>
  <li><strong>ChromaDB</strong>: in-process vector DB; zero-infrastructure for local dev, swappable for Pinecone in prod</li>
  <li><strong>instructor</strong>: patches LiteLLM to enforce Pydantic models via function calling</li>
  <li><strong>Presidio</strong>: Microsoft's PII detection; runs locally, no data leaves your infra</li>
  <li><strong>Langfuse</strong>: open-source LLM observability; traces every span with tokens, latency, model</li>
</ul>

<h3>Router Implementation</h3>
<p>The router makes a fast, cheap LLM call to classify the intent. It uses a constrained output (forcing the model to respond with exactly one word from a controlled vocabulary) to make classification reliable and parseable without a Pydantic model.</p>

<pre><code class="language-python"># app/patterns/router.py
import litellm
from enum import Enum

class QueryTrack(str, Enum):
    RESEARCH = "research"    # Multi-step research requiring RAG
    FACTUAL = "factual"      # Quick factual lookup — no RAG needed
    CALCULATION = "calculation"  # Mathematical computation
    GENERAL = "general"      # Fallback for unclassified queries

CLASSIFICATION_PROMPT = """Classify this query into exactly one category.
Categories: research, factual, calculation, general
Reply with ONLY the category word, nothing else.

Query: {query}"""

def classify_query(query: str) -> QueryTrack:
    """Classify query using a fast cheap model call"""
    try:
        response = litellm.completion(
            model="gpt-4o-mini",
            messages=[{"role": "user",
                       "content": CLASSIFICATION_PROMPT.format(query=query)}],
            max_tokens=10,   # Only needs one word
            temperature=0,   # Deterministic classification
        )
        classification = response.choices[0].message.content.strip().lower()
        return QueryTrack(classification)
    except (ValueError, Exception):
        return QueryTrack.GENERAL  # Safe fallback</code></pre>

<h3>Self-Critique Loop with Convergence Detection</h3>
<p>The Self-Critique loop runs for a maximum of 2 iterations to prevent runaway costs. Each iteration produces a confidence score; if confidence exceeds the threshold after the first revision, the loop exits early. This bounded iteration pattern is critical — without it, an adversarial query could force expensive loops.</p>

<pre><code class="language-python"># app/patterns/self_critique.py
import litellm
from dataclasses import dataclass

@dataclass
class CritiqueResult:
    final_answer: str
    iterations: int
    final_confidence: float
    critique_history: list[dict]

MAX_ITERATIONS = 2
CONFIDENCE_THRESHOLD = 0.85

CRITIQUE_PROMPT = """You are evaluating an answer for accuracy and completeness.

Question: {question}
Context: {context}
Answer: {answer}

Evaluate the answer and respond in this exact format:
CONFIDENCE: [0.0-1.0]
ISSUES: [list specific factual errors or gaps, or 'none']
IMPROVED_ANSWER: [the improved answer, or 'unchanged' if confidence >= 0.85]"""

def self_critique_loop(question: str, context: str, initial_answer: str) -> CritiqueResult:
    current_answer = initial_answer
    history = []

    for iteration in range(MAX_ITERATIONS):
        response = litellm.completion(
            model="claude-haiku-4-5",  # Critique with primary model
            fallbacks=["gpt-4o-mini"],
            messages=[{"role": "user", "content": CRITIQUE_PROMPT.format(
                question=question, context=context, answer=current_answer
            )}]
        ).choices[0].message.content

        # Parse structured critique response
        lines = response.strip().split("\n")
        confidence = float(lines[0].replace("CONFIDENCE:", "").strip())
        issues = lines[1].replace("ISSUES:", "").strip()
        improved = lines[2].replace("IMPROVED_ANSWER:", "").strip()

        history.append({"iteration": iteration + 1, "confidence": confidence,
                         "issues": issues})

        if confidence >= CONFIDENCE_THRESHOLD or improved.lower() == "unchanged":
            return CritiqueResult(current_answer, iteration + 1, confidence, history)

        current_answer = improved  # Use improved answer for next iteration

    return CritiqueResult(current_answer, MAX_ITERATIONS,
                          history[-1]["confidence"] if history else 0.5, history)</code></pre>

<h3>PII Detection with Microsoft Presidio</h3>
<p>Presidio is a production-grade PII detection library from Microsoft. It detects 20+ entity types (names, emails, phone numbers, SSNs, credit cards) using a combination of rule-based and NLP-based recognisers. Running it locally means user data never leaves your infrastructure.</p>

<pre><code class="language-python"># app/patterns/guardrails.py
from presidio_analyzer import AnalyzerEngine
from presidio_anonymizer import AnonymizerEngine
from fastapi import HTTPException

analyzer = AnalyzerEngine()
anonymizer = AnonymizerEngine()

PII_ENTITIES = [
    "PERSON", "EMAIL_ADDRESS", "PHONE_NUMBER",
    "CREDIT_CARD", "US_SSN", "IP_ADDRESS"
]

def check_input_pii(text: str, anonymize: bool = False) -> str:
    """Returns sanitised text, or raises 422 if PII found and anonymize=False"""
    results = analyzer.analyze(text=text, entities=PII_ENTITIES, language="en")

    if not results:
        return text  # No PII found, pass through unchanged

    if anonymize:
        # Replace PII with placeholders: "John Smith" → "<PERSON>"
        anonymized = anonymizer.anonymize(text=text, analyzer_results=results)
        return anonymized.text
    else:
        entities_found = [r.entity_type for r in results]
        raise HTTPException(
            status_code=422,
            detail=f"Input contains PII: {entities_found}. "
                   "Please remove personal information before submitting."
        )</code></pre>

<h3>Pydantic Output Schema with instructor</h3>
<p>instructor patches LiteLLM to enforce Pydantic models through OpenAI's function calling mechanism. The model is constrained to return JSON matching the schema exactly — any deviation triggers an automatic retry with the validation error as feedback to the model.</p>

<pre><code class="language-python"># app/models.py
from pydantic import BaseModel, Field
from typing import List

class ResearchResponse(BaseModel):
    answer: str = Field(description="The main answer to the research question")
    confidence: float = Field(ge=0.0, le=1.0,
                               description="Confidence score from the self-critique loop")
    sources: List[str] = Field(description="Document titles or URLs used as context",
                                min_length=0, max_length=10)
    critique_iterations: int = Field(ge=1, le=3,
                                      description="Number of self-critique iterations performed")
    query_track: str = Field(description="Which routing track handled this query")
    model_used: str = Field(description="The LLM model that generated the final answer")</code></pre>

<h3>Langfuse Observability: Tracing Every Pattern Step</h3>
<p>Langfuse provides OpenTelemetry-compatible tracing for LLM applications. Each pattern step becomes a span within a root trace, enabling you to measure latency per step, token cost per step, and identify which pattern contributes most to response time or cost.</p>

<pre><code class="language-python"># app/main.py (excerpt — tracing integration)
from langfuse import Langfuse
from langfuse.decorators import observe, langfuse_context
import time

langfuse = Langfuse()  # Reads LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY from env

@observe()  # Creates a root trace for the entire /research request
async def research_handler(query: str, user_id: str) -> ResearchResponse:
    # Each @observe()-decorated function becomes a span in the trace

    # Step 1: PII check — sub-span
    with langfuse_context.update_current_observation(name="pii_check"):
        clean_query = check_input_pii(query)

    # Step 2: Route — sub-span with routing metadata
    with langfuse_context.update_current_observation(name="router",
            metadata={"query_length": len(query)}):
        track = classify_query(clean_query)
        langfuse_context.update_current_observation(output=track.value)

    # Step 3: RAG retrieval — sub-span
    with langfuse_context.update_current_observation(name="rag_retrieval"):
        context = retrieve_context(clean_query) if track == QueryTrack.RESEARCH else ""

    # Step 4: LLM generation — sub-span (LiteLLM integration auto-logs tokens)
    initial_answer = generate_answer(clean_query, context, track)

    # Step 5: Self-critique — sub-span with iteration count
    critique_result = self_critique_loop(clean_query, context, initial_answer)
    langfuse_context.update_current_observation(
        metadata={"critique_iterations": critique_result.iterations}
    )

    return ResearchResponse(
        answer=critique_result.final_answer,
        confidence=critique_result.final_confidence,
        sources=[], critique_iterations=critique_result.iterations,
        query_track=track.value, model_used="claude-haiku-4-5"
    )</code></pre>`,

  project: {
    icon: "🤖",
    num: 25,
    title: "Production AI Application with Multiple Design Patterns",
    requirements: [
      "FastAPI application with a /research POST endpoint accepting query (str) and user_id (str)",
      "LiteLLM configured with claude-haiku-4-5 as primary and gpt-4o-mini as fallback; timeout=15s; num_retries=2",
      "ChromaDB collection pre-indexed with 50+ research paper abstracts (can be synthetic or from arXiv)",
      "Router classifying queries to research/factual/calculation tracks using a fast gpt-4o-mini call",
      "Self-Critique loop with MAX_ITERATIONS=2 and CONFIDENCE_THRESHOLD=0.85",
      "Presidio PII detection on all inputs; returns 422 if PERSON, EMAIL_ADDRESS, or PHONE_NUMBER detected",
      "ResearchResponse Pydantic model with answer, confidence, sources, critique_iterations, query_track, model_used fields",
      "Langfuse traces visible in local Langfuse UI (docker-compose up -d from langfuse/langfuse) with spans for each pattern step"
    ],
    deliverables: [
      "app/main.py — FastAPI application with /research endpoint and /health endpoint",
      "app/patterns/router.py — QueryTrack enum and classify_query() function",
      "app/patterns/self_critique.py — CritiqueResult dataclass and self_critique_loop() function",
      "app/patterns/guardrails.py — check_input_pii() using Presidio",
      "app/patterns/rag.py — ChromaDB setup, document indexing, retrieve_context() function",
      "app/models.py — ResearchResponse Pydantic schema",
      "scripts/index_documents.py — script to load 50+ abstracts into ChromaDB",
      "Load test results in load_test_results.txt: 10 concurrent users, p50/p95/p99 latency (use locust or k6)"
    ],
    steps: [
      "Set up project structure: poetry init, install fastapi uvicorn litellm chromadb instructor presidio-analyzer presidio-anonymizer langfuse",
      "Write scripts/index_documents.py to generate 50 synthetic research abstracts and index them in ChromaDB with text-embedding-3-small",
      "Implement app/patterns/rag.py: ChromaDB client, collection creation, retrieve_context() that returns top-3 chunks",
      "Implement app/patterns/router.py: classify_query() using gpt-4o-mini with temperature=0 and max_tokens=10",
      "Implement app/patterns/guardrails.py: check_input_pii() using Presidio AnalyzerEngine with the 6 PII entity types",
      "Implement app/patterns/self_critique.py: bounded loop with CritiqueResult dataclass, max 2 iterations",
      "Wire everything together in app/main.py with @observe() decorators for Langfuse tracing; test with uvicorn",
      "Start local Langfuse (docker-compose) and verify traces appear in the UI with correct span hierarchy",
      "Write a test script: POST 5 test queries (2 research, 2 factual, 1 with PII) and verify expected responses",
      "Run load test: locust -f locustfile.py --users 10 --spawn-rate 2 --run-time 60s; record p99 latency"
    ]
  },

  exercises: [
    {
      title: "Add Ensemble Pattern for Answer Quality",
      description: "Add an optional ensemble mode to the /research endpoint (triggered by query param ?ensemble=true). When enabled, run the query through both claude-haiku-4-5 and gpt-4o-mini in parallel using asyncio.gather(). Then use RAGAS faithfulness metric (or a simpler approach: ask a judge LLM 'Which answer is better supported by the context?') to pick the winner. Log which model won to Langfuse as a metric.",
      hint: "Use asyncio.gather(*[generate_async(q, c, model) for model in ['claude-haiku-4-5', 'gpt-4o-mini']]) to run in parallel. For judge LLM: 'Given context: {context} Answer A: {a} Answer B: {b} Which is better supported? Reply A or B.' Log winner=judge_response to langfuse_context."
    },
    {
      title: "Implement Redis Cache for Identical Queries",
      description: "Add Redis caching to the /research endpoint. Normalise the query (lowercase, strip punctuation, sort words alphabetically for fuzzy deduplication — or use exact match for simplicity). Hash the normalised query with SHA-256. Check Redis before running the pattern pipeline; return cached ResearchResponse if found. Store results in Redis with a 1-hour TTL. Add a Cache-Control: max-age=3600 header to cached responses. Report cache hit rate in the /health endpoint.",
      hint: "Use redis-py: r = redis.Redis(); key = 'research:' + hashlib.sha256(normalised_query.encode()).hexdigest(); cached = r.get(key). Store JSON: r.setex(key, 3600, response.model_dump_json()). Deserialise: ResearchResponse.model_validate_json(cached). Track hits/misses in a global counter dict."
    },
    {
      title: "Add Reflection Pattern: Follow-up Question Generation",
      description: "After the Self-Critique produces a final answer, add a Reflection step that generates 3 follow-up questions the user should consider. Add a follow_up_questions: List[str] field to ResearchResponse. The reflection call should use the fast model (gpt-4o-mini) since it is a creative generation task, not a reasoning task. Add it as a Langfuse span named 'reflection'. Measure the token cost of this step and log it.",
      hint: "Add to self_critique.py or create app/patterns/reflection.py. Prompt: 'Given this question and answer, generate 3 insightful follow-up questions. Reply as a JSON array of strings.' Use instructor to parse List[str]. The reflection step adds ~200 tokens — log this to Langfuse as usage.total_tokens."
    }
  ],

  resources: [
    { title: "LiteLLM Documentation — Fallbacks and Routing", url: "https://docs.litellm.ai/docs/routing", type: "official" },
    { title: "Langfuse Python SDK", url: "https://langfuse.com/docs/sdk/python", type: "official" },
    { title: "Microsoft Presidio PII Detection", url: "https://microsoft.github.io/presidio/", type: "official" },
    { title: "RAGAS — Retrieval Augmented Generation Assessment", url: "https://docs.ragas.io/en/latest/", type: "tool" },
    { title: "instructor Library", url: "https://python.useinstructor.com/", type: "tool" },
    { title: "ChromaDB Quickstart", url: "https://docs.trychroma.com/getting-started", type: "official" },
    { title: "FastAPI Background Tasks", url: "https://fastapi.tiangolo.com/tutorial/background-tasks/", type: "official" },
    { title: "OpenTelemetry Python Documentation", url: "https://opentelemetry.io/docs/languages/python/", type: "official" },
    { title: "Pydantic Documentation — Data Validation", url: "https://docs.pydantic.dev/latest/", type: "official" },
    { title: "Guardrails AI Documentation", url: "https://docs.guardrailsai.com/", type: "official" }
  ],

  quiz: [
    {
      question: "Why does the Self-Critique loop in this project have MAX_ITERATIONS=2 rather than running until confidence >= threshold?",
      options: [
        "Two iterations is the minimum required for instructor to validate the Pydantic schema",
        "More than 2 iterations of self-critique has been shown to degrade quality due to overthinking",
        "Unbounded loops create unpredictable latency and cost; capping at 2 iterations bounds worst-case token spend to 3x the initial generation cost while capturing most quality improvement",
        "The LiteLLM fallback system only supports 2 retry attempts"
      ],
      answer: 2,
      explanation: "Bounding iterations is critical for production cost and latency control. Each critique-revise iteration costs roughly as many tokens as the initial generation. Without a cap, an adversarial or ambiguous query could trigger runaway iteration. Research shows that most quality improvement from self-critique happens in the first iteration; subsequent iterations have diminishing returns and sometimes introduce new errors (overthinking). MAX_ITERATIONS=2 gives the benefit of one revision while keeping costs bounded."
    },
    {
      question: "What happens when Presidio's AnalyzerEngine detects a PERSON entity in the user's query?",
      options: [
        "The query is automatically anonymised before being sent to the LLM",
        "The application raises a 422 Unprocessable Entity HTTP exception, blocking the request from reaching the LLM",
        "The PERSON entity is replaced with [REDACTED] in the Langfuse trace but not in the LLM call",
        "Presidio blocks the request at the network level before it reaches FastAPI"
      ],
      answer: 1,
      explanation: "With anonymize=False (the default in this implementation), detecting any PII entity raises an HTTPException(status_code=422). This is a hard block — the query never reaches the Router, RAG, or LLM. The 422 status code is semantically correct: the request body is syntactically valid JSON but semantically unprocessable due to the policy violation. The alternative (anonymize=True) would replace 'John Smith' with '<PERSON>' and pass the anonymised query through — appropriate when PII substitution preserves query meaning."
    },
    {
      question: "In Langfuse, what is the correct relationship between a 'trace' and a 'span'?",
      options: [
        "A span contains multiple traces; each trace represents one LLM call",
        "A trace represents the entire /research request lifecycle; spans are child observations within that trace representing individual pattern steps (router, rag, critique, etc.)",
        "Traces and spans are interchangeable terms in Langfuse",
        "A trace represents a single LLM call; spans aggregate multiple traces for cost reporting"
      ],
      answer: 1,
      explanation: "Langfuse follows OpenTelemetry conventions: a trace is the top-level container for a complete operation (one /research API request). Spans are child observations within that trace, each representing a logical step: pii_check, router, rag_retrieval, generation, self_critique, reflection. This hierarchy enables you to answer 'which step is causing our p99 latency spike?' by drilling into the trace's span timeline. The @observe() decorator creates the root trace; langfuse_context.update_current_observation() creates child spans."
    },
    {
      question: "How does LiteLLM know to use gpt-4o-mini when claude-haiku-4-5 fails?",
      options: [
        "You must write a try/except block that catches LiteLLM exceptions and manually calls gpt-4o-mini",
        "LiteLLM monitors model health and proactively switches before errors occur",
        "The fallbacks=['gpt-4o-mini'] parameter in the completion() call instructs LiteLLM to automatically retry with gpt-4o-mini when the primary model returns an error, rate limit, or timeout",
        "It requires a separate FallbackRouter class that wraps both model clients"
      ],
      answer: 2,
      explanation: "LiteLLM's fallback mechanism is declarative: pass fallbacks=['model2', 'model3'] to any completion() call. When the primary model fails (AuthenticationError, RateLimitError, Timeout, APIError), LiteLLM automatically retries with each fallback model in order, returning the first successful response. The calling code receives a normal response object with no indication that a fallback was used — transparency is complete. You can also configure fallbacks globally with litellm.fallbacks=[...] to apply to all calls."
    }
  ]
};
