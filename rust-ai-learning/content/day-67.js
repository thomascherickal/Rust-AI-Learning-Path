// ═══════════════════════════════════════════════════════════════
// DAY 67 — Lesson: LLM Observability & LLMOps
// Phase 5, Week 14 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 67, phase: 5, week: 14,
  weekday: "Wednesday",
  type: "lesson",
  title: "LLM Observability: Langfuse, Tracing, Drift Detection & LLMOps",
  shortTitle: "LLMOps & Observability",
  description: "Build production-grade LLM observability: distributed tracing with Langfuse, prompt drift detection, cost anomaly alerts, semantic cache metrics, and LLM reliability SLOs.",
  topics: ["langfuse", "llm-tracing", "prompt-drift", "semantic-caching", "llmops", "slo", "cost-monitoring"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai", "llm"],

  objectives: [
    "Instrument an LLM application with Langfuse traces, spans, and generations to capture the full lifecycle of each request",
    "Detect prompt drift: identify when user inputs diverge from the training distribution, signalling that your prompts or model need updating",
    "Set up cost anomaly detection: alert when per-user or per-endpoint spend exceeds a rolling-average threshold by more than 2 standard deviations",
    "Implement a semantic cache with cosine similarity lookup to reduce LLM API calls by 30-50% for repeated similar queries",
    "Define and monitor LLM reliability SLOs: latency P95, error rate, hallucination rate, and cost per successful request",
    "Build a prompt improvement flywheel: collect user feedback signals, identify low-quality responses, route them to human review, and update the prompt template registry"
  ],

  theory: `<h3>1. Why LLM Observability Differs from Traditional Observability</h3>
<p>Traditional observability (Prometheus, Datadog, OpenTelemetry) measures deterministic systems: response time, error rate, throughput. LLM systems have additional failure modes invisible to traditional metrics: a request can succeed (HTTP 200, latency within SLO) while the LLM outputs confidently wrong information, leaks PII, or produces a response that confuses the user. LLM observability requires monitoring the <em>semantic quality</em> of outputs, not just their delivery.</p>

<div class="info-box note"><strong>Three layers of LLM observability:</strong> (1) <strong>Infrastructure</strong>: latency, cost, error rate, token usage — standard metrics. (2) <strong>Semantic quality</strong>: hallucination rate, relevance score, user satisfaction — LLM-judged or human-annotated. (3) <strong>Drift</strong>: how are prompts and responses changing over time? Are users asking new types of questions? Are response patterns changing after model updates?</div>

<h3>2. Langfuse Tracing: Full Request Lifecycle</h3>
<pre><code class="language-python">from langfuse import Langfuse
from langfuse.decorators import langfuse_context, observe
import time

langfuse = Langfuse(
    public_key="pk-lf-...",
    secret_key="sk-lf-...",
    host="https://cloud.langfuse.com",  # Or self-hosted
)

# ── Decorator-based tracing (simplest approach) ────────────────────────────
@observe(name="rag-pipeline")   # Creates a trace for each call
def rag_pipeline(user_question: str, user_id: str) -> str:
    # Add metadata to the trace
    langfuse_context.update_current_trace(
        user_id=user_id,
        metadata={"question_length": len(user_question)}
    )
    
    # Retrieval span
    with langfuse_context.observe_span(name="retrieval") as span:
        retrieved_docs = retrieve_documents(user_question)
        span.update(metadata={"num_docs": len(retrieved_docs)})
    
    # Generation span (auto-captures tokens, cost, latency)
    with langfuse_context.observe_generation(
        name="llm-call",
        model="gpt-4o-mini",
        input=[{"role": "user", "content": user_question}],
    ) as gen:
        response = call_llm_with_context(user_question, retrieved_docs)
        gen.update(output=response, usage={"input": 150, "output": 80})
    
    return response

# ── Manual tracing (more control) ─────────────────────────────────────────
def traced_complete(prompt: str, user_id: str, session_id: str) -> str:
    trace = langfuse.trace(
        name="completion",
        user_id=user_id,
        session_id=session_id,
        input={"prompt": prompt},
    )
    
    start = time.perf_counter()
    try:
        from openai import OpenAI
        client = OpenAI()
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
        )
        content = response.choices[0].message.content
        latency_ms = (time.perf_counter() - start) * 1000
        
        # Log the LLM generation with full details
        trace.generation(
            name="llm-generation",
            model="gpt-4o-mini",
            model_parameters={"temperature": 0},
            input=[{"role": "user", "content": prompt}],
            output=content,
            usage={
                "input":  response.usage.prompt_tokens,
                "output": response.usage.completion_tokens,
                "unit": "TOKENS",
            },
            completion_start_time=start,
        )
        trace.update(output={"content": content}, status_message="success")
        return content
    except Exception as e:
        trace.update(status_message=f"error: {e}", level="ERROR")
        raise</code></pre>

<h3>3. Semantic Cache: Reduce API Calls for Similar Queries</h3>
<pre><code class="language-python">import hashlib
import numpy as np
from openai import OpenAI
import json

client = OpenAI()

class SemanticCache:
    """
    Cache LLM responses by semantic similarity of the prompt.
    Cache hit: prompt is within cosine_threshold of a cached prompt.
    Reduces API costs by 30-50% for applications with repeated similar queries.
    """
    def __init__(self, cosine_threshold: float = 0.95, max_size: int = 1000):
        self.threshold = cosine_threshold
        self.max_size  = max_size
        self.cache: list[dict] = []   # {prompt, embedding, response, hit_count}
    
    def _embed(self, text: str) -> np.ndarray:
        """Get embedding for text using OpenAI embeddings."""
        response = client.embeddings.create(
            model="text-embedding-3-small",
            input=text,
        )
        return np.array(response.data[0].embedding)
    
    def _cosine_similarity(self, a: np.ndarray, b: np.ndarray) -> float:
        return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))
    
    def lookup(self, prompt: str) -> str | None:
        """Return cached response if a semantically similar prompt was seen before."""
        if not self.cache:
            return None
        
        query_emb = self._embed(prompt)
        
        # Find the most similar cached prompt
        best_sim, best_entry = -1.0, None
        for entry in self.cache:
            sim = self._cosine_similarity(query_emb, entry["embedding"])
            if sim > best_sim:
                best_sim, best_entry = sim, entry
        
        if best_sim >= self.threshold:
            best_entry["hit_count"] += 1
            print(f"[CACHE HIT] Similarity: {best_sim:.4f}")
            return best_entry["response"]
        
        return None   # Cache miss
    
    def store(self, prompt: str, response: str) -> None:
        """Store a new prompt→response pair in the cache."""
        if len(self.cache) >= self.max_size:
            # Evict least-used entry (LFU policy)
            self.cache.sort(key=lambda x: x["hit_count"])
            self.cache.pop(0)
        
        self.cache.append({
            "prompt":    prompt,
            "embedding": self._embed(prompt),
            "response":  response,
            "hit_count": 0,
        })
    
    def cached_complete(self, prompt: str) -> tuple[str, bool]:
        """Complete a prompt, using cache if available. Returns (response, cache_hit)."""
        cached = self.lookup(prompt)
        if cached:
            return cached, True
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
        ).choices[0].message.content
        
        self.store(prompt, response)
        return response, False

cache = SemanticCache(cosine_threshold=0.93)

# Track cache metrics
total, hits = 0, 0
for prompt in prompts:
    response, is_hit = cache.cached_complete(prompt)
    total += 1
    hits += int(is_hit)

print(f"Cache hit rate: {hits/total:.1%}")   # Typically 30-50% for conversational apps</code></pre>

<h3>4. LLM SLO Framework</h3>
<pre><code class="language-python">from dataclasses import dataclass, field
from collections import deque
import time

@dataclass
class LLMSLOs:
    """Service Level Objectives for an LLM-powered endpoint."""
    latency_p95_ms:    float = 3000.0   # 95th percentile latency ≤ 3 seconds
    error_rate_max:    float = 0.01     # Error rate ≤ 1%
    cost_per_1k_usd:   float = 0.50    # Max $0.50 per 1K requests
    
class SLOMonitor:
    def __init__(self, slos: LLMSLOs, window_size: int = 1000):
        self.slos = slos
        self.latencies: deque = deque(maxlen=window_size)
        self.errors: deque   = deque(maxlen=window_size)
        self.costs: deque    = deque(maxlen=window_size)
    
    def record(self, latency_ms: float, is_error: bool, cost_usd: float) -> None:
        self.latencies.append(latency_ms)
        self.errors.append(1 if is_error else 0)
        self.costs.append(cost_usd)
    
    def check_slos(self) -> dict:
        """Returns SLO compliance status."""
        if not self.latencies:
            return {}
        
        lat_sorted = sorted(self.latencies)
        p95_idx    = int(0.95 * len(lat_sorted))
        p95_lat    = lat_sorted[p95_idx]
        error_rate = sum(self.errors) / len(self.errors)
        cost_per_1k = (sum(self.costs) / len(self.costs)) * 1000
        
        return {
            "latency_p95_ms":   {"value": p95_lat, "slo": self.slos.latency_p95_ms, "ok": p95_lat <= self.slos.latency_p95_ms},
            "error_rate":       {"value": error_rate, "slo": self.slos.error_rate_max, "ok": error_rate <= self.slos.error_rate_max},
            "cost_per_1k_usd":  {"value": cost_per_1k, "slo": self.slos.cost_per_1k_usd, "ok": cost_per_1k <= self.slos.cost_per_1k_usd},
        }

monitor = SLOMonitor(LLMSLOs())
# Record each request: monitor.record(latency_ms=1200, is_error=False, cost_usd=0.00025)
# Check compliance: monitor.check_slos()</code></pre>`,

  exercises: [
    {
      title: "Build a Prompt Drift Detector",
      description: "Implement a PromptDriftDetector that: (1) on startup, embeds a 'reference set' of 100 example prompts using text-embedding-3-small, (2) for each incoming prompt, computes its embedding, (3) calculates the cosine distance to the nearest 10 reference prompts and stores the average, (4) maintains a rolling window of 500 recent prompts, (5) applies a CUSUM (Cumulative Sum) control chart algorithm to detect when the rolling average distance exceeds baseline by a threshold, (6) triggers an alert (print + log to file) when drift is detected. Test by simulating two batches: 200 'normal' prompts matching the reference set, then 200 'drifted' prompts from a different domain. The detector should trigger within 30-50 drifted prompts.",
      hint: "CUSUM algorithm: cusum = max(0, cusum + (observation - target) - slack). Alert when cusum > threshold. Use target = mean(reference_distances), slack = 0.5 * std(reference_distances), threshold = 5 * std(reference_distances). For this task, 'drift' means the average cosine distance from incoming prompts to the reference set increases significantly. A batch of prompts from a different domain (e.g., cooking recipes vs. code review) should produce clearly higher distances."
    },
    {
      title: "Implement Cost Anomaly Detection with Alert",
      description: "Build a CostAnomalyDetector that monitors per-user hourly spend. For each user, maintain a 30-day rolling history of hourly spend. When a new hour's spend arrives, compute: z-score = (current_spend - mean_30d) / std_30d. If z-score > 3.0, trigger an alert (email simulation: print alert details). Test with 5 users: 4 with normal patterns (Gaussian noise around a mean), 1 with a sudden spike on day 15 that should trigger the anomaly alert. Visualise: plot all 5 users' spend over 30 days with the anomaly period highlighted.",
      hint: "Store spend history as {user_id: deque(maxlen=30*24)} (hourly data for 30 days). For the spike simulation: user_5_normal = np.random.normal(0.50, 0.10, 360) for hours 0-359, user_5_spike = np.random.normal(5.00, 0.50, 24) for hours 360-383. The z-score for the spike hours should be around (5.00 - 0.50) / 0.10 = 45 — far above the 3.0 threshold."
    }
  ],

  resources: [
    { title: "Langfuse Documentation — LLM Observability", url: "https://langfuse.com/docs", type: "official" },
    { title: "Helicone — LLM Request Logging", url: "https://www.helicone.ai/", type: "tool" },
    { title: "Arize Phoenix — LLM Tracing & Evaluation", url: "https://docs.arize.com/phoenix", type: "official" },
    { title: "GPTCache — Semantic Cache for LLMs", url: "https://github.com/zilliztech/GPTCache", type: "tool" },
    { title: "LLMOps: Operationalising LLMs in Production", url: "https://huyenchip.com/2023/10/10/llm-engineering.html", type: "article" },
    { title: "OpenTelemetry for AI — LLM Semantic Conventions", url: "https://opentelemetry.io/docs/specs/semconv/gen-ai/", type: "official" },
    { title: "Evidently AI — Open-Source ML/LLM Monitoring Docs", url: "https://docs.evidentlyai.com/", type: "official" },
    { title: "LangSmith Documentation", url: "https://docs.smith.langchain.com/", type: "official" },
    { title: "Prometheus Documentation", url: "https://prometheus.io/docs/introduction/overview/", type: "official" },
    { title: "Grafana Documentation", url: "https://grafana.com/docs/grafana/latest/", type: "official" }
  ],

  quiz: [
    {
      question: "A semantic cache returns a cached response when cosine similarity between query and cached prompt exceeds 0.95. What is a key failure mode of this approach that can lead to incorrect responses?",
      options: [
        "Semantic caches are too slow for production use due to the embedding computation overhead",
        "High cosine similarity does not guarantee identical semantics — 'What is the capital of France?' and 'What was the capital of France before 1789?' may have >0.95 similarity but require different answers",
        "Semantic caches consume too much memory for large prompt corpora",
        "The embedding model's context window limits the length of prompts that can be cached"
      ],
      answer: 1,
      explanation: "This is the most dangerous failure mode of semantic caching. Semantically similar prompts can have factually different correct answers. Examples: 'What is Python 3.12's latest version?' vs 'What is Python 3.11's latest version?' — high similarity, different answers. 'How do I open a file in Python?' vs 'How do I open a file in Rust?' — 'open a file' is semantically identical but the programming language differs. Mitigations: (1) lower the threshold to 0.97-0.99 (more conservative), (2) use structural hashing for exact-match caching of identical prompts before falling back to semantic cache, (3) include explicit key variables (model name, user-provided context) in the cache key so different contexts don't match."
    },
    {
      question: "In an LLM SLO framework, why is 'cost per successful request' a better SLO than 'cost per request'?",
      options: [
        "Failed requests don't consume tokens so they have zero cost",
        "Cost per successful request captures efficiency — a system with low cost per request but high error rates is burning money on requests that provide no value to users; cost per successful request normalises by the actual value delivered",
        "OpenAI does not charge for failed API requests, making 'cost per request' always equal to 'cost per successful request'",
        "Successful requests use fewer output tokens than failed requests, making them cheaper to measure"
      ],
      answer: 1,
      explanation: "Consider two systems: System A costs $0.001/request with 5% error rate → $0.00105 per successful request. System B costs $0.0012/request with 0.1% error rate → $0.001201 per successful request. By cost/request, System A appears cheaper. By cost/successful request, System B is slightly cheaper. More importantly, the 5% error rate means 1 in 20 requests provides no value — users get errors and may abandon your product. 'Cost per successful request' is the engineering metric that aligns cost measurement with business value. In LLM systems, 'successful' should be defined broadly: HTTP 200 AND response not flagged by guardrails AND not a known-bad output class."
    }
  ]
};
