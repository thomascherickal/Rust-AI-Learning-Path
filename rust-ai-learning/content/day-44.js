// ═══════════════════════════════════════════════════════════════
// DAY 44 — PROJECT 18: Design & Build a Distributed ML Serving System
// Phase 4, Week 9 | Thursday | 7 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 44,
  date: "2026-01-01",
  phase: 4,
  week: 9,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 18: Design & Build a Distributed ML Serving System",
  shortTitle: "Distributed ML System",
  description: "Design and implement a production ML serving system: Rust model server, Python gateway, Redis caching layer, circuit breaker pattern, and health monitoring.",
  topics: ["service-mesh", "load-balancer", "model-serving", "api-gateway", "health-checks", "circuit-breaker"],
  estimatedTime: "7 hours",
  difficulty: "advanced",
  techPills: ["rust", "python", "docker"],

  objectives: [
    "Design a three-tier ML serving architecture: API gateway, model server fleet, and Redis caching layer",
    "Implement a Rust Axum HTTP server that serves mock embedding inference with realistic latency simulation",
    "Build a Python FastAPI gateway with a circuit breaker using the tenacity library to handle model server failures gracefully",
    "Configure Redis as a prediction cache with TTL-based expiration to reduce redundant inference calls",
    "Set up Nginx as a load balancer routing traffic across two Rust model server replicas",
    "Wire up liveness and readiness health check endpoints on all services",
    "Bring the entire system up with Docker Compose and validate it under simulated load with Locust"
  ],

  theory: `<h3>1. ML Serving Architecture: The Three Tiers</h3>
<p>Production ML systems separate concerns across three tiers, each scaling independently:</p>

<table class="comparison-table">
  <tr><th>Tier</th><th>Responsibility</th><th>Technology</th><th>Scaling axis</th></tr>
  <tr><td><strong>API Gateway</strong></td><td>Auth, rate limiting, request validation, circuit breaking, caching</td><td>Python FastAPI, Kong, Nginx</td><td>Horizontal (stateless)</td></tr>
  <tr><td><strong>Model Server Fleet</strong></td><td>Model loading, batching, inference, GPU management</td><td>Rust Axum, Triton, TorchServe</td><td>Horizontal (add GPU replicas)</td></tr>
  <tr><td><strong>Feature / Cache Store</strong></td><td>Pre-computed features, prediction cache, embedding store</td><td>Redis, DynamoDB, Feast</td><td>Vertical + clustering</td></tr>
</table>

<p>The gateway tier absorbs traffic spikes and protects the expensive model tier. Redis caching is transformative: if 40% of requests are for the same inputs (product recommendations, common queries), you can serve them from Redis in &lt;1ms instead of running 50ms inference. This dramatically improves P99 latency.</p>

<h3>2. Circuit Breaker Pattern: States and Implementation</h3>
<p>The circuit breaker (coined by Michael Nygard in <em>Release It!</em>) prevents cascading failures. Instead of letting every request wait for a timeout when a downstream service is failing, the circuit breaker trips open and returns an error immediately.</p>

<table class="comparison-table">
  <tr><th>State</th><th>Behaviour</th><th>Transition</th></tr>
  <tr><td><strong>Closed</strong></td><td>Normal operation. Requests pass through. Failures are tracked.</td><td>→ Open when failure_count &gt; threshold in a time window</td></tr>
  <tr><td><strong>Open</strong></td><td>All requests fail fast with a fallback error. No calls to downstream.</td><td>→ Half-Open after recovery_timeout expires</td></tr>
  <tr><td><strong>Half-Open</strong></td><td>Allow a probe request through. If it succeeds, close the circuit.</td><td>→ Closed on success; → Open on failure</td></tr>
</table>

<pre><code class="language-python">from tenacity import (
    retry, stop_after_attempt, wait_exponential,
    retry_if_exception_type, CircuitBreaker
)
import httpx
import asyncio

# tenacity's circuit breaker decorator
from tenacity import retry, stop_after_delay, wait_fixed
from functools import wraps
import time
from enum import Enum

class CBState(Enum):
    CLOSED    = "closed"
    OPEN      = "open"
    HALF_OPEN = "half_open"

class CircuitBreakerError(Exception):
    pass

class ModelCircuitBreaker:
    def __init__(self, failure_threshold=5, recovery_timeout=30.0):
        self.failure_threshold  = failure_threshold
        self.recovery_timeout   = recovery_timeout
        self.failure_count      = 0
        self.state              = CBState.CLOSED
        self.last_failure_time  = 0.0

    def call(self, func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            if self.state == CBState.OPEN:
                if time.monotonic() - self.last_failure_time > self.recovery_timeout:
                    self.state = CBState.HALF_OPEN
                else:
                    raise CircuitBreakerError("Circuit is OPEN — model server unavailable")

            try:
                result = await func(*args, **kwargs)
                self._on_success()
                return result
            except Exception as exc:
                self._on_failure()
                raise
        return wrapper

    def _on_success(self):
        self.failure_count = 0
        self.state = CBState.CLOSED

    def _on_failure(self):
        self.failure_count += 1
        self.last_failure_time = time.monotonic()
        if self.failure_count >= self.failure_threshold:
            self.state = CBState.OPEN

# Gateway using the circuit breaker
import redis.asyncio as aioredis
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import json, hashlib

app = FastAPI(title="ML Gateway")
cb  = ModelCircuitBreaker(failure_threshold=5, recovery_timeout=30.0)

class EmbedRequest(BaseModel):
    text: str

MODEL_SERVER_URL = "http://nginx-lb:8080"  # Nginx upstream in Docker network

async def redis_client():
    return await aioredis.from_url("redis://redis:6379", decode_responses=True)

@cb.call
async def call_model_server(text: str) -> list[float]:
    async with httpx.AsyncClient(timeout=5.0) as client:
        r = await client.post(f"{MODEL_SERVER_URL}/embed", json={"text": text})
        r.raise_for_status()
        return r.json()["embedding"]

@app.post("/embed")
async def embed(req: EmbedRequest):
    cache_key = "embed:" + hashlib.sha256(req.text.encode()).hexdigest()[:16]
    r = await redis_client()

    # Cache-aside pattern
    cached = await r.get(cache_key)
    if cached:
        return {"embedding": json.loads(cached), "source": "cache"}

    try:
        embedding = await call_model_server(req.text)
    except CircuitBreakerError as e:
        raise HTTPException(status_code=503, detail=str(e))

    await r.set(cache_key, json.dumps(embedding), ex=3600)  # TTL = 1 hour
    return {"embedding": embedding, "source": "model"}

@app.get("/health")
async def health():
    return {"status": "ok", "circuit": cb.state.value}</code></pre>

<h3>3. Health Check Patterns: Liveness vs Readiness</h3>
<p>Kubernetes (and Docker Compose health checks) distinguish two probe types:</p>
<ul>
  <li><strong>Liveness probe:</strong> "Is the process alive?" If this fails, restart the container. Should only check that the process hasn't deadlocked — never check external dependencies. Returns 200 in &lt;100ms from an in-memory check.</li>
  <li><strong>Readiness probe:</strong> "Is this instance ready to accept traffic?" If this fails, remove it from the load balancer pool but do not restart it. Check that the model is loaded, Redis is reachable, and the warm-up batch has completed.</li>
</ul>

<pre><code class="language-rust">// In the Rust Axum model server
use axum::{Router, Json, response::IntoResponse};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use serde_json::json;

pub struct AppState {
    pub model_loaded: Arc&lt;AtomicBool&gt;,
}

async fn liveness() -> impl IntoResponse {
    // Fast: only check process is alive
    Json(json!({ "status": "alive" }))
}

async fn readiness(
    axum::extract::State(state): axum::extract::State&lt;Arc&lt;AppState&gt;&gt;
) -> impl IntoResponse {
    if state.model_loaded.load(Ordering::SeqCst) {
        (axum::http::StatusCode::OK, Json(json!({ "status": "ready" })))
    } else {
        (axum::http::StatusCode::SERVICE_UNAVAILABLE,
         Json(json!({ "status": "loading" })))
    }
}

pub fn health_router(state: Arc&lt;AppState&gt;) -> Router {
    Router::new()
        .route("/health",  axum::routing::get(liveness))
        .route("/ready",   axum::routing::get(readiness))
        .with_state(state)
}</code></pre>

<h3>4. Canary Deployment for ML Models</h3>
<p>A canary deployment routes a small percentage of production traffic to the new model version while the old version handles the rest. This lets you validate performance and accuracy with real traffic before full rollout.</p>

<p><strong>Traffic splitting with Nginx:</strong></p>
<pre><code class="language-nginx"># nginx.conf — weighted upstream for canary
upstream model_backend {
    # v2 receives 10% of traffic, v1 receives 90%
    server model-server-v1:8080 weight=9;
    server model-server-v2:8080 weight=1;
}

server {
    listen 80;
    location /embed {
        proxy_pass         http://model_backend;
        proxy_set_header   X-Model-Version $upstream_addr;
    }
}</code></pre>

<p>Automated rollback: monitor the v2 error rate from Prometheus. If it exceeds 2x the v1 baseline, set the v2 weight to 0 via the Nginx API or trigger a Kubernetes rollback.</p>

<h3>5. Docker Compose Multi-Service Setup</h3>
<pre><code class="language-yaml"># docker-compose.yml
version: "3.9"

services:
  model-server-1:
    build: ./rust-model-server
    environment:
      - SERVER_ID=replica-1
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/health"]
      interval: 10s
      timeout: 5s
      retries: 3
      start_period: 15s

  model-server-2:
    build: ./rust-model-server
    environment:
      - SERVER_ID=replica-2
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/health"]
      interval: 10s
      timeout: 5s
      retries: 3
      start_period: 15s

  nginx-lb:
    image: nginx:1.25-alpine
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
    ports:
      - "8080:80"
    depends_on:
      model-server-1:
        condition: service_healthy
      model-server-2:
        condition: service_healthy

  redis:
    image: redis:7.2-alpine
    command: redis-server --maxmemory 256mb --maxmemory-policy allkeys-lru
    ports:
      - "6379:6379"

  gateway:
    build: ./python-gateway
    ports:
      - "3000:3000"
    environment:
      - REDIS_URL=redis://redis:6379
      - MODEL_BACKEND=http://nginx-lb:80
    depends_on:
      - nginx-lb
      - redis

  locust:
    image: locustio/locust:2.20.0
    ports:
      - "8089:8089"
    volumes:
      - ./locustfile.py:/mnt/locust/locustfile.py
    command: -f /mnt/locust/locustfile.py --host http://gateway:3000</code></pre>`,

  project: {
    icon: "🌐",
    num: 18,
    title: "Design & Build a Distributed ML Serving System",
    requirements: [
      "Rust Axum model inference server: POST /embed returns a mock 768-dimensional embedding vector with 10-50ms simulated latency and a random 2% error rate",
      "Python FastAPI gateway: POST /embed with Redis cache-aside (1h TTL) and circuit breaker (trips after 5 failures, recovers after 30s)",
      "Redis 7.2 container configured with allkeys-lru eviction and 256MB max memory",
      "Nginx load balancer distributing traffic across two model-server replicas with upstream health checks",
      "/health (liveness) and /ready (readiness) endpoints on both the Rust server and Python gateway",
      "Docker Compose file bringing up all services in dependency order with health-check gating"
    ],
    deliverables: [
      "docker-compose.yml that passes `docker compose up --wait` with all services healthy",
      "Locust load test results: baseline throughput without cache vs throughput with Redis cache hot (minimum 3x improvement expected)",
      "A circuit breaker demonstration: script that kills one model server replica, shows 503 responses, then shows automatic recovery when the replica comes back",
      "Architecture diagram described in the README showing data flow through gateway → Nginx → model servers → Redis"
    ],
    steps: [
      "Create the project structure: rust-model-server/, python-gateway/, nginx/, and write the docker-compose.yml skeleton linking all services",
      "Build the Rust Axum model server: `cargo new --bin model-server`, add axum + tokio dependencies, implement POST /embed returning a Vec<f32> of length 768 with tokio::time::sleep for realistic latency, add /health and /ready routes backed by an AtomicBool that flips to true after a 5-second startup delay",
      "Write the Nginx configuration with an upstream block pointing at model-server-1:8080 and model-server-2:8080 with round-robin load balancing and passive health checks",
      "Build the Python FastAPI gateway: implement the ModelCircuitBreaker class, wire up Redis cache-aside in the POST /embed handler, add /health and /ready endpoints, and configure uvicorn to run on port 3000",
      "Add Redis to docker-compose.yml and test the cache: send two identical embed requests and verify the second returns source='cache' in under 5ms",
      "Write the Locust load test file: a User class that sends POST /embed with random 10-word text strings; run 50 concurrent users for 2 minutes without cache, then prime the cache and re-run to compare throughput",
      "Test the circuit breaker: `docker compose stop model-server-1 model-server-2` while sending traffic; observe the gateway return 503 with CircuitBreakerError after 5 failures; restart servers and observe the gateway recover automatically after 30 seconds"
    ]
  },

  exercises: [
    {
      title: "Add Prometheus Metrics to the Rust Model Server",
      description: "Integrate the prometheus crate into the Rust Axum model server. Track three metrics: (1) inference_requests_total (Counter, labelled by status: success/error), (2) inference_latency_seconds (Histogram with buckets at 0.01, 0.05, 0.1, 0.25, 0.5, 1.0 seconds), (3) cache_hits_total and cache_misses_total (Counters). Expose a GET /metrics endpoint in Prometheus text format. Add a Prometheus service to docker-compose.yml that scrapes all services every 15 seconds.",
      hint: "Use the `prometheus` crate (not prometheus-client). Register metrics globally using lazy_static: `lazy_static! { static ref INFERENCE_COUNTER: CounterVec = register_counter_vec!(...).unwrap(); }`. For the histogram, use observe() in the request handler after measuring elapsed time with std::time::Instant::now()."
    },
    {
      title: "Implement Shadow Mode: Silent Parallel Inference",
      description: "Add a 'shadow mode' to the Python gateway: when serving a request from model v1, also send the same request to a model v2 endpoint in the background (fire-and-forget, never affecting the client response). Log both responses to a shadow log file (JSON lines format) including latency, input hash, and both outputs. This lets you validate v2 quality using production traffic before switching over.",
      hint: "Use asyncio.create_task() to launch the shadow call after you have already sent the v1 response to the client. Use a try/except inside the shadow task so v2 failures never surface to the user. Write to the shadow log using aiofiles for non-blocking I/O."
    },
    {
      title: "A/B Traffic Splitting with Feature Flags",
      description: "Add a feature flag system to the Python gateway that routes requests to model v1 or model v2 based on a user_id hash. Users with hash(user_id) % 100 < 20 get model v2 (20% canary); all others get model v1 (80% stable). The percentage should be configurable via a Redis key 'feature:canary_pct' so you can change it at runtime without redeployment. Implement a GET /admin/set_canary_pct?pct=20 endpoint (protected by a simple API key) that updates the Redis key.",
      hint: "Use `int(hashlib.md5(user_id.encode()).hexdigest(), 16) % 100` for stable per-user assignment. Read the canary percentage from Redis on each request (it's an O(1) GET so the latency is negligible). The admin endpoint should validate that pct is between 0 and 100 and use `await redis.set('feature:canary_pct', pct)` to update it atomically."
    }
  ],

  resources: [
    { title: "Martin Fowler — Circuit Breaker Pattern", url: "https://martinfowler.com/bliki/CircuitBreaker.html", type: "article" },
    { title: "Redis Caching Best Practices", url: "https://redis.io/docs/manual/patterns/caching/", type: "official" },
    { title: "Nginx Upstream Load Balancing", url: "https://nginx.org/en/docs/http/ngx_http_upstream_module.html", type: "official" },
    { title: "Locust Load Testing Documentation", url: "https://docs.locust.io/en/stable/", type: "official" },
    { title: "tenacity — Python Retry Library", url: "https://tenacity.readthedocs.io/en/latest/", type: "tool" },
    { title: "Axum — Rust Web Framework", url: "https://docs.rs/axum/latest/axum/", type: "official" },
    { title: "Envoy Proxy Documentation", url: "https://www.envoyproxy.io/docs/envoy/latest/", type: "official" },
    { title: "gRPC Documentation", url: "https://grpc.io/docs/", type: "official" },
    { title: "Health Check Response Format for HTTP APIs (IETF Draft)", url: "https://datatracker.ietf.org/doc/html/draft-inadarei-api-health-check", type: "article" },
    { title: "Istio Service Mesh Architecture", url: "https://istio.io/latest/docs/ops/deployment/architecture/", type: "official" }
  ],

  quiz: [
    {
      question: "A circuit breaker is in the OPEN state. A request arrives. What happens?",
      options: [
        "The request is sent to the downstream service with a short timeout",
        "The request fails immediately with an error; no call to the downstream service is made",
        "The request is queued until the circuit closes",
        "The circuit transitions to HALF_OPEN and sends the request as a probe"
      ],
      answer: 1,
      explanation: "In the OPEN state, the circuit breaker short-circuits all requests immediately without calling the downstream service. This is the key benefit — it prevents threads from piling up waiting for timeouts, which could cascade into thread pool exhaustion. The circuit only transitions to HALF_OPEN after a recovery_timeout period expires."
    },
    {
      question: "You are setting the TTL for prediction cache entries in Redis. A product recommendation model is retrained daily. What is the optimal TTL strategy?",
      options: [
        "No TTL — cache entries are valid until the next retrain",
        "TTL = 24 hours — ensures entries expire before the next model update",
        "TTL = 1 hour with a cache-aside pattern — balances freshness and hit rate",
        "TTL = 1 second — always serve fresh predictions"
      ],
      answer: 1,
      explanation: "Since the model retrains daily, a 24-hour TTL ensures stale predictions from the old model do not outlive the retraining cycle. A 1-hour TTL would reduce the cache hit rate unnecessarily (most predictions are still valid within the day). A 1-second TTL defeats the purpose of caching. No TTL risks serving stale predictions indefinitely if a cache flush on retrain fails."
    },
    {
      question: "What is the difference between a liveness probe and a readiness probe in Kubernetes?",
      options: [
        "Liveness restarts the container on failure; readiness removes it from the load balancer pool",
        "Readiness restarts the container on failure; liveness removes it from the load balancer pool",
        "They are identical — both restart the container",
        "Liveness checks external dependencies; readiness only checks the process"
      ],
      answer: 0,
      explanation: "A liveness probe failure triggers a container restart — use it to detect deadlocks or crashed processes. A readiness probe failure removes the pod from the Service endpoints (load balancer pool) without restarting — use it when the container is alive but temporarily unavailable (loading a model, warming up a cache). Never check external dependencies in a liveness probe, or a flaky database will cause unnecessary container restarts."
    },
    {
      question: "In a canary deployment, model v2 is serving 10% of traffic. You want to automatically roll back if v2's error rate exceeds 2%. What additional infrastructure is required?",
      options: [
        "A cron job that polls the v2 server logs every minute",
        "Prometheus metrics on the model servers, a Grafana alert rule, and an automated rollback script or ArgoCD Rollouts",
        "A manual monitoring dashboard that an on-call engineer watches",
        "No additional infrastructure — Nginx will automatically route away from unhealthy upstreams"
      ],
      answer: 1,
      explanation: "Automated canary rollback requires: (1) Prometheus metrics tracking error rates per model version (labelled by version), (2) an alert rule that fires when v2 error rate / v1 error rate > 2, (3) an automated action on alert firing — either a webhook that calls a rollback script or an ArgoCD Rollouts AnalysisTemplate that drives the traffic shift. Nginx passive health checks only detect connection-level failures, not application-level error rates."
    }
  ]
};
