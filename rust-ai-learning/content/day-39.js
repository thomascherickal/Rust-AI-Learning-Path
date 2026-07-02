// ═══════════════════════════════════════════════════════════════
// DAY 39 — PROJECT 16: Capstone — Full-Stack AI Service with Rust + Python on GCP
// Phase 3, Week 8 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 39, phase: 3, week: 8,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 16: Capstone \u2014 Full-Stack AI Service with Rust + Python on GCP",
  shortTitle: "Capstone AI Service",
  description: "Build the course capstone: a production-grade AI service combining a Rust high-performance API gateway (Axum) with a Python ML backend (FastAPI + LLM), containerised with Docker Compose, deployed to Cloud Run, and monitored end-to-end.",
  topics: ["capstone", "axum", "fastapi", "docker-compose", "cloud-run", "rag", "monitoring"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["rust", "python", "cloud", "ai"],

  objectives: [
    "Design a two-tier architecture: Rust Axum gateway (auth, rate-limiting, caching) + Python FastAPI ML backend",
    "Build the Rust gateway with JWT authentication, Redis-backed rate limiting, and response caching",
    "Build the Python backend with a RAG pipeline, streaming responses, and Prometheus metrics",
    "Wire together with Docker Compose for local development and testing",
    "Deploy both services to Cloud Run with private networking via VPC Connector",
    "Set up end-to-end monitoring: Cloud Monitoring dashboards + RAGAS weekly evaluation"
  ],

  theory: `<h3>Capstone Architecture</h3>
<pre><code class="language-bash">                    Internet
                       |
              [Rust Axum Gateway :8080]
              ├── JWT Auth middleware
              ├── Rate limiter (Redis)
              ├── Response cache (Redis)
              └── Reverse proxy → Python ML API

              [Python FastAPI ML :8000]
              ├── /ask  — RAG pipeline (LangChain + ChromaDB)
              ├── /embed — Text embeddings
              ├── /stream — SSE streaming responses
              └── /metrics — Prometheus metrics

              [Redis :6379]  ← Shared state

              [ChromaDB :8001] ← Vector store

              Cloud Run: Rust service (public)
              Cloud Run: Python service (private, VPC only)
              Memorystore: Redis (managed)</code></pre>

<h3>1. Rust Axum Gateway</h3>
<pre><code class="language-rust">use axum::{
    Router, Json,
    extract::{State, TypedHeader},
    middleware::{self, Next},
    response::Response,
    http::{Request, StatusCode},
};
use std::sync::Arc;
use redis::AsyncCommands;

#[derive(Clone)]
struct AppState {
    redis: redis::aio::ConnectionManager,
    ml_backend_url: String,
    jwt_secret: String,
}

// Rate limiting middleware
async fn rate_limit(
    State(state): State&lt;Arc&lt;AppState&gt;&gt;,
    req: Request&lt;axum::body::Body&gt;,
    next: Next&lt;axum::body::Body&gt;,
) -&gt; Result&lt;Response, StatusCode&gt; {
    // Extract IP from X-Forwarded-For header
    let ip = req.headers()
        .get("x-forwarded-for")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("unknown");

    let key = format!("rate:{ip}");
    let mut conn = state.redis.clone();

    // 60 requests per minute per IP
    let count: i64 = conn.incr(&amp;key, 1).await.unwrap_or(0);
    if count == 1 {
        let _: () = conn.expire(&amp;key, 60).await.unwrap_or(());
    }
    if count &gt; 60 {
        return Err(StatusCode::TOO_MANY_REQUESTS);
    }
    Ok(next.run(req).await)
}

// Proxy /ask to Python ML backend with caching
async fn ask_handler(
    State(state): State&lt;Arc&lt;AppState&gt;&gt;,
    Json(body): Json&lt;serde_json::Value&gt;,
) -&gt; Result&lt;Json&lt;serde_json::Value&gt;, StatusCode&gt; {
    let question = body["question"].as_str().unwrap_or("").to_string();
    let cache_key = format!("cache:{}", sha256(&amp;question));

    let mut conn = state.redis.clone();

    // Check cache first (TTL: 1 hour)
    if let Ok(cached) = conn.get::&lt;_, String&gt;(&amp;cache_key).await {
        if let Ok(val) = serde_json::from_str(&amp;cached) {
            return Ok(Json(val));
        }
    }

    // Forward to Python ML backend
    let client = reqwest::Client::new();
    let resp = client.post(format!("{}/ask", state.ml_backend_url))
        .json(&amp;body)
        .send().await.map_err(|_| StatusCode::BAD_GATEWAY)?
        .json::&lt;serde_json::Value&gt;().await.map_err(|_| StatusCode::BAD_GATEWAY)?;

    // Cache for 1 hour
    let _: () = conn.set_ex(&amp;cache_key, resp.to_string(), 3600).await.unwrap_or(());
    Ok(Json(resp))
}</code></pre>

<h3>2. Docker Compose (Local Dev)</h3>
<pre><code class="language-yaml"># docker-compose.yml
version: "3.9"
services:
  gateway:
    build: ./rust-gateway
    ports: ["8080:8080"]
    environment:
      ML_BACKEND_URL: http://ml-backend:8000
      REDIS_URL: redis://redis:6379
      JWT_SECRET: dev-secret-change-in-prod
    depends_on: [redis, ml-backend]

  ml-backend:
    build: ./python-backend
    environment:
      OPENAI_API_KEY: \${OPENAI_API_KEY}
      REDIS_URL: redis://redis:6379
      CHROMA_HOST: chromadb
    depends_on: [redis, chromadb]
    # Not exposed externally — only accessible via gateway

  redis:
    image: redis:7-alpine
    volumes: [redis_data:/data]

  chromadb:
    image: chromadb/chroma:latest
    volumes: [chroma_data:/chroma/chroma]

  prometheus:
    image: prom/prometheus:latest
    volumes: [./prometheus.yml:/etc/prometheus/prometheus.yml]
    ports: ["9090:9090"]

  grafana:
    image: grafana/grafana:latest
    ports: ["3000:3000"]
    environment:
      GF_SECURITY_ADMIN_PASSWORD: admin

volumes:
  redis_data:
  chroma_data:</code></pre>

<h3>3. Deployment to Cloud Run</h3>
<pre><code class="language-bash">PROJECT=my-gcp-project
REGION=us-central1

# Deploy Python backend (private — not publicly accessible)
gcloud run deploy ml-backend     --image $REGION-docker.pkg.dev/$PROJECT/ml/ml-backend:v1     --region $REGION     --no-allow-unauthenticated \  # Private endpoint
    --set-secrets OPENAI_API_KEY=openai-key:latest     --memory 2Gi --cpu 2

BACKEND_URL=$(gcloud run services describe ml-backend --region $REGION --format='value(status.url)')

# Deploy Rust gateway (public)
gcloud run deploy rust-gateway     --image $REGION-docker.pkg.dev/$PROJECT/ml/rust-gateway:v1     --region $REGION     --allow-unauthenticated     --set-env-vars ML_BACKEND_URL=$BACKEND_URL     --set-secrets JWT_SECRET=jwt-secret:latest,REDIS_URL=redis-url:latest     --memory 512Mi --cpu 1     --min-instances 1     --max-instances 20

GATEWAY_URL=$(gcloud run services describe rust-gateway --region $REGION --format='value(status.url)')
echo "API available at: $GATEWAY_URL"

# Test end-to-end
curl -X POST "$GATEWAY_URL/ask"   -H "Authorization: Bearer $(generate_jwt)"   -H "Content-Type: application/json"   -d '{"question": "What is Rust ownership?"}'</code></pre>

<div class="info-box tip">💡 <strong>Service-to-Service Auth:</strong> For Cloud Run services calling each other privately, use a service account with the <code>roles/run.invoker</code> role. The calling service attaches a Google-signed OIDC token to each request. This is more secure than API keys and rotates automatically.</div>`,

  project: {
    icon: "\ud83d\ude80",
    num: 16,
    title: "Capstone: Full-Stack AI Service (Rust Gateway + Python ML + GCP)",
    requirements: ["Rust Axum gateway with JWT auth and Redis rate limiting (60 req/min/IP)",
        "Python FastAPI ML backend with RAG pipeline returning answers with sources",
        "Docker Compose configuration bringing up all 5 services locally",
        "Both services deployed to Cloud Run (gateway public, backend private)",
        "Prometheus metrics endpoint on ML backend with latency histogram"],
    deliverables: ["docker compose up starts the full stack successfully",
        "curl to gateway /ask returns an AI answer with source citations",
        "Requests beyond rate limit return HTTP 429 Too Many Requests",
        "Second identical question returns cached response with lower latency",
        "Cloud Run gateway URL responds to authenticated requests",
        "Grafana dashboard screenshot showing request rate and latency"],
    steps: ["Scaffold project: rust-gateway/, python-backend/, docker-compose.yml",
        "Build Python FastAPI ML backend with /ask and /metrics endpoints",
        "Test Python backend standalone: uvicorn app.main:app",
        "Build Rust Axum gateway with rate limiting and proxy logic",
        "Test Rust gateway: cargo run -- connects to Python backend",
        "Write docker-compose.yml with all services and health checks",
        "docker compose up and test end-to-end with curl",
        "Add Redis semantic caching to the gateway",
        "Build production Docker images and push to Artifact Registry",
        "Deploy Python backend (private) then Rust gateway (public) to Cloud Run",
        "Verify end-to-end in production with JWT tokens",
        "Set up Prometheus scraping and Grafana dashboard"]
  },

  resources: [
    { title: "Axum Documentation", url: "https://docs.rs/axum/latest/axum/", type: "official" },
    { title: "Cloud Run Service-to-Service Auth", url: "https://cloud.google.com/run/docs/authenticating/service-to-service", type: "official" },
    { title: "Docker Compose Reference", url: "https://docs.docker.com/compose/compose-file/", type: "official" },
    { title: "Redis Caching Patterns", url: "https://redis.io/docs/manual/patterns/", type: "official" },
    { title: "Prometheus + Grafana Setup", url: "https://prometheus.io/docs/visualization/grafana/", type: "official" },
    { title: "Google Secret Manager", url: "https://cloud.google.com/secret-manager/docs", type: "official" },
    { title: "Tokio — Async Runtime for Rust", url: "https://tokio.rs/tokio/tutorial", type: "official" },
    { title: "FastAPI Official Tutorial", url: "https://fastapi.tiangolo.com/tutorial/", type: "official" },
    { title: "Cloud Run — Container Contract", url: "https://cloud.google.com/run/docs/container-contract", type: "official" },
    { title: "Reqwest — Rust HTTP Client", url: "https://docs.rs/reqwest/latest/reqwest/", type: "official" }
  ],

  exercises: [
    { title: "Add JWT authentication", description: "Implement JWT middleware in the Rust Axum gateway. On POST /ask, extract the Bearer token from the Authorization header, verify its signature with a secret (use the jsonwebtoken crate), and reject requests with 401 Unauthorized if invalid or expired. Write a test that generates a valid JWT and one that sends an expired token.", hint: "Use the jsonwebtoken crate: `decode::<Claims>(token, &DecodingKey::from_secret(secret), &Validation::default())`. Claims should include sub (user_id) and exp (expiry Unix timestamp)." },
    { title: "Implement semantic caching", description: "Upgrade the Redis cache to semantic caching: instead of exact string match, embed the question with a local embedding model, then query ChromaDB for similar cached answers (cosine similarity > 0.95). If a close match exists, return the cached answer. This dramatically improves cache hit rate.", hint: "Store (embedding, answer) pairs in ChromaDB. On each request, embed the query and call collection.query(query_embeddings=[emb], n_results=1). If the returned distance < 0.05 (cosine), return the cached answer." }
  ],

  quiz: [
    { question: "Why run the ML backend as a private Cloud Run service (no-allow-unauthenticated)?", options: ["To save costs", "To prevent external users from bypassing the Rust gateway's auth, rate-limiting, and caching logic by calling the ML backend directly \u2014 all traffic must flow through the gateway", "Cloud Run requires it for ML services", "Private services have better latency"], answer: 1, explanation: "If the ML backend were public, anyone could call it directly with no rate limiting, no authentication, and at your API cost. By making it private and only accessible to the gateway service account, you enforce all security and cost controls at the gateway layer." },
    { question: "What is the benefit of semantic caching over exact-match caching for LLM APIs?", options: ["It is faster to implement", "Semantically equivalent questions (e.g., 'What is Rust?' vs 'Explain Rust to me') hit the same cache entry, dramatically increasing hit rate and reducing LLM API costs", "It uses less Redis memory", "It works without embeddings"], answer: 1, explanation: "Exact-match caching only hits when the question is character-for-character identical \u2014 rare in practice. Semantic caching embeds queries and finds near-duplicates (cosine similarity > 0.95), achieving 40-70% cache hit rates on typical conversational AI workloads, cutting LLM costs proportionally." }
  ]
};
