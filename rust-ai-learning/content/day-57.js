export default {
  day: 57, date: "2026-08-25", phase: 3, week: 12, weekday: "Tuesday",
  type: "lesson", title: "AI Code Reading Lab 3: Production ML System Architecture",
  shortTitle: "AI Code Reading #3", difficulty: "expert",
  estimatedTime: "3.5 hours", techPills: ["python", "ai", "rust"],
  topics: ["system-design", "ml-architecture", "code-review", "production", "scalability"],
  description: "Analyze a real production ML system — understand every scalability, reliability, and performance design decision end to end.",

  objectives: [
    "Read and annotate a production model-serving architecture diagram",
    "Identify failure modes in async ML pipelines and propose mitigations",
    "Understand how feature stores decouple training from serving",
    "Trace a prediction request from HTTP ingress to model output and back",
    "Evaluate trade-offs: batch vs. online inference, model versioning strategies",
    "Write a structured architecture review document for a production ML system"
  ],

  theory: `
<h3>The Production ML System: Anatomy of a Real Serving Stack</h3>
<pre><code class="language-text">┌──────────────────────────────────────────────────────────────┐
│                    CLIENT (browser / app)                    │
└─────────────────────────┬────────────────────────────────────┘
                          │ HTTPS  POST /predict
┌─────────────────────────▼────────────────────────────────────┐
│              API GATEWAY  (rate-limit, auth, TLS)            │
└─────────────────────────┬────────────────────────────────────┘
              ┌───────────┴────────────┐
              │                        │
┌─────────────▼──────┐   ┌─────────────▼──────────────────────┐
│  SYNC PATH          │   │  ASYNC PATH (high-throughput)       │
│  &lt;100ms SLA         │   │  Job queue → worker pool            │
│  Online inference   │   │  Batch inference → webhook / poll   │
└─────────────┬──────┘   └─────────────────────────────────────┘
              │
┌─────────────▼──────────────────────────────────────────────┐
│           FEATURE STORE (online)                           │
│  Redis / Feast / Tecton — pre-computed, low-latency lookup │
└─────────────┬──────────────────────────────────────────────┘
              │
┌─────────────▼──────────────────────────────────────────────┐
│           MODEL SERVER  (Triton / TorchServe / custom)     │
│  - Model registry (versioned, A/B split)                   │
│  - Dynamic batching (waits Nms, groups requests)           │
│  - GPU utilization tracking                                │
└─────────────┬──────────────────────────────────────────────┘
              │
┌─────────────▼──────────────────────────────────────────────┐
│           OBSERVABILITY LAYER                              │
│  Prometheus metrics → Grafana dashboards                   │
│  OpenTelemetry traces → Jaeger                             │
│  Prediction logs → S3 → offline eval pipeline             │
└────────────────────────────────────────────────────────────┘
</code></pre>

<h3>Reading: Feature Store Pattern</h3>
<pre><code class="language-python"># ── Why a Feature Store? ───────────────────────────────────────
# Training uses historical features (computed from batch pipeline).
# Serving needs the SAME features in real-time.
# Without a feature store, you recompute features on every request —
# expensive, inconsistent, and error-prone (training-serving skew).

# ── Feast: open-source feature store ──────────────────────────
from feast import FeatureStore, FeatureService

store = FeatureStore(repo_path="feature_repo/")

# Online retrieval (real-time, from Redis)
feature_vector = store.get_online_features(
    features=["user_features:age_bucket", "user_features:spend_30d",
              "item_features:popularity_score", "item_features:category_embed"],
    entity_rows=[{"user_id": "u123", "item_id": "i456"}],
).to_df()

# This returns pre-computed features in &lt;5ms instead of &lt;500ms for recompute
# CRITICAL: offline training MUST use the same feature definitions
# feast materialize-incremental $(date +%Y-%m-%dT%H:%M:%S)  ← sync offline→online
</code></pre>

<h3>Reading: Dynamic Batching in Model Serving</h3>
<pre><code class="language-python"># ── Problem: GPU is underutilized at low QPS ──────────────────
# Single request uses &lt;5% of GPU compute. Batching amortizes overhead.
# Dynamic batching: wait up to Nms, collect all arriving requests, run one forward.

import asyncio
from collections import deque
import torch

class DynamicBatcher:
    def __init__(self, model, max_batch=32, max_wait_ms=10):
        self.model = model
        self.max_batch = max_batch
        self.max_wait = max_wait_ms / 1000
        self.queue: deque = deque()
        self._lock = asyncio.Lock()

    async def predict(self, x: torch.Tensor) -> torch.Tensor:
        loop = asyncio.get_event_loop()
        future = loop.create_future()
        async with self._lock:
            self.queue.append((x, future))
            if len(self.queue) >= self.max_batch:
                await self._flush()
        await asyncio.sleep(self.max_wait)
        async with self._lock:
            if not future.done():
                await self._flush()
        return await future

    async def _flush(self):
        if not self.queue: return
        batch_items = []
        futures = []
        while self.queue and len(batch_items) &lt; self.max_batch:
            x, f = self.queue.popleft()
            batch_items.append(x)
            futures.append(f)

        batch = torch.stack(batch_items)
        with torch.no_grad():
            results = self.model(batch)

        for i, f in enumerate(futures):
            if not f.done():
                f.set_result(results[i])

# At max_wait=10ms and max_batch=32:
# QPS 10  → avg batch size 1,  GPU util ~5%
# QPS 100 → avg batch size ~10, GPU util ~50%
# QPS 320 → avg batch size 32, GPU util ~95% (full batches)
</code></pre>

<h3>Reading: Model Versioning and A/B Testing</h3>
<pre><code class="language-python"># ── Model Registry Pattern ─────────────────────────────────────
# Never deploy "the model". Deploy versioned, tagged artifacts.

import mlflow
from mlflow.tracking import MlflowClient

client = MlflowClient()

# Register a new version
model_uri = "runs:/abc123/model"
mv = client.create_model_version(name="recommendation_model", source=model_uri, run_id="abc123")
client.transition_model_version_stage(
    name="recommendation_model", version=mv.version, stage="Staging"
)
# After validation:
client.transition_model_version_stage(
    name="recommendation_model", version=mv.version, stage="Production"
)

# ── Shadow Deployment (safest rollout) ─────────────────────────
# New model receives all traffic but its predictions are IGNORED.
# Compare new_model outputs to old_model outputs in the prediction log.
# Only promote when divergence is acceptable.

async def shadow_predict(request, model_v1, model_v2):
    result_v1 = await model_v1.predict(request)
    # Fire-and-forget shadow call — result discarded
    asyncio.create_task(log_shadow(model_v2.predict(request), result_v1))
    return result_v1  # Always serve v1 to users during shadow phase

# ── Canary Deployment ──────────────────────────────────────────
import hashlib

def route_to_model(user_id: str, canary_pct: float = 0.05):
    h = int(hashlib.md5(user_id.encode()).hexdigest(), 16)
    return "v2" if (h % 100) &lt; (canary_pct * 100) else "v1"
# 5% of users see v2; metrics roll up per model version
</code></pre>

<h3>Reading: Observability in Production ML</h3>
<pre><code class="language-python"># ── What to measure ────────────────────────────────────────────
# 1. Latency: p50, p90, p99 (NOT mean — mean hides tail latency)
# 2. Throughput: requests/second, tokens/second
# 3. Error rate: 5xx, timeout, model errors (nan output, etc.)
# 4. Model quality: prediction distribution drift, label drift (if labels available)
# 5. Resource: GPU/CPU utilization, memory, queue depth

from prometheus_client import Histogram, Counter, Gauge

LATENCY = Histogram("prediction_latency_seconds",
    "End-to-end prediction latency",
    buckets=[0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0])

ERRORS = Counter("prediction_errors_total", "Prediction errors", ["error_type"])
QUEUE_DEPTH = Gauge("batcher_queue_depth", "Dynamic batcher queue size")
MODEL_VERSION = Counter("predictions_total", "Predictions per model version", ["version"])

import time, contextlib

@contextlib.contextmanager
def track_prediction(version: str):
    t0 = time.perf_counter()
    try:
        yield
        MODEL_VERSION.labels(version=version).inc()
    except Exception as e:
        ERRORS.labels(error_type=type(e).__name__).inc()
        raise
    finally:
        LATENCY.observe(time.perf_counter() - t0)
</code></pre>
  `,

  exercises: [
    {
      title: "Architecture Review: Find the Failure Modes",
      description: "Given this system: User request → Redis cache lookup → if miss: model inference → cache write → return. Identify at least 6 failure modes (e.g., Redis down, cache stampede, stale predictions, model OOM). For each, propose a specific mitigation. Document your findings as a structured review with: Failure, Impact, Probability, Mitigation.",
      hint: "Think about: thundering herd on cache miss (request coalescing / probabilistic early expiry), stale model predictions (TTL strategy), model OOM (request size limits + circuit breaker), Redis flap (fallback to direct inference), serialization errors (schema versioning), prediction drift (statistical monitoring)."
    },
    {
      title: "Instrument a Serving System",
      description: "Take any of the model serving code from previous days (e.g., Day 54's Rust Axum server or Day 51's Ray Serve) and add full observability: (1) p50/p95/p99 latency histogram, (2) request counter by status code, (3) active request gauge, (4) model version label on every metric. Expose /metrics in Prometheus format. Write a Grafana dashboard JSON (or describe 4 panels you'd create).",
      hint: "Use prometheus_client (Python) or the metrics crate (Rust). Always use histograms for latency — never use Gauge for a rate. The 'active requests' gauge increments on request start, decrements on end (even on error — use a try/finally)."
    }
  ],

  resources: [
    { title: "Feast Feature Store", url: "https://docs.feast.dev/", type: "official" },
    { title: "MLflow Model Registry", url: "https://mlflow.org/docs/latest/model-registry.html", type: "official" },
    { title: "NVIDIA Triton Inference Server", url: "https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/index.html", type: "official" },
    { title: "Prometheus Best Practices", url: "https://prometheus.io/docs/practices/naming/", type: "official" },
    { title: "Chip Huyen — Designing ML Systems (Book)", url: "https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/", type: "book" },
    { title: "Made With ML — MLOps Course", url: "https://madewithml.com/", type: "course" }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Async prediction pipeline with circuit breaker
import asyncio, time
from enum import Enum

class CircuitState(Enum):
    CLOSED = "closed"       # Normal: requests pass through
    OPEN   = "open"         # Failing: all requests rejected immediately
    HALF_OPEN = "half_open" # Testing: one probe request allowed

class CircuitBreaker:
    def __init__(self, failure_threshold=5, reset_timeout=60):
        self.state = CircuitState.CLOSED
        self.failure_count = 0
        self.last_failure_time = 0
        self.threshold = failure_threshold
        self.timeout = reset_timeout

    async def call(self, fn, *args, **kwargs):
        if self.state == CircuitState.OPEN:
            if time.time() - self.last_failure_time > self.timeout:
                self.state = CircuitState.HALF_OPEN
            else:
                raise Exception("Circuit OPEN — service unavailable")

        try:
            result = await fn(*args, **kwargs)
            if self.state == CircuitState.HALF_OPEN:
                self.state = CircuitState.CLOSED
                self.failure_count = 0
            return result
        except Exception as e:
            self.failure_count += 1
            self.last_failure_time = time.time()
            if self.failure_count >= self.threshold:
                self.state = CircuitState.OPEN
            raise
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Circuit Breaker:</strong>
  <ol>
    <li>HALF_OPEN lets exactly one probe through — but this code allows concurrent requests to all become probes. What race condition exists and how would you fix it (hint: asyncio.Lock)?</li>
    <li>failure_count increments on ANY exception, including client errors (bad input). Should client errors (4xx) trip the circuit? Why not?</li>
    <li>The reset_timeout is a flat 60s — what pattern would make recovery more gradual? (hint: exponential backoff on the timeout itself)</li>
    <li>This circuit breaker is per-instance (not shared across replicas). In a cluster of 10 servers, what happens when only one replica sees failures?</li>
  </ol>
</div>
  `,

  quiz: [{
    question: "What is 'training-serving skew' and what is the primary technical cause?",
    options: [
      "Training uses more data than serving — the model never sees enough examples",
      "Training-serving skew is when a model performs well in offline evaluation but degrades in production. The primary cause is feature computation divergence: training computes features one way (batch SQL/Spark over historical data) while serving computes them differently (real-time code), producing subtly different values for the same inputs. A feature store solves this by enforcing a single feature computation definition used by both pipelines.",
      "The model is trained on GPU but served on CPU — different floating point behavior causes drift",
      "Serving skew only occurs with neural networks, not classical ML models"
    ],
    answer: 1,
    explanation: "Training-serving skew is one of the most common and costly production ML bugs. It often isn't a code bug — it's a logical inconsistency. For example: training computes 'average spend last 30 days' as a batch average over clean historical data; serving computes it in real-time SQL over a slightly different time window with different null handling. The model was trained on slightly different values than it sees at inference — silent degradation, hard to detect. The fix is a single feature pipeline: a feature store materializes features from one definition, and both the training job and the serving system read from the same store."
  }]
};
