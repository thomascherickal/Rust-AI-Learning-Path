// ═══════════════════════════════════════════════════════════════
// DAY 11 — PROJECT 5: High-Performance Async REST API with Axum + Polars
// Phase 1, Week 3 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 11, phase: 1, week: 3,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 5: High-Performance Async REST API with Axum + Polars",
  shortTitle: "Axum REST API",
  description: "Build a production-grade async REST API in Rust using Axum: JSON endpoints, shared state with Arc<Mutex>, middleware, error handling, and Polars for data queries.",
  topics: ["axum", "tokio", "tower", "serde", "shared-state", "middleware", "error-handling"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["rust", "axum"],

  objectives: [
    "Structure an Axum application with routers, handlers, and shared application state",
    "Implement typed JSON request/response with Serde and Axum extractors",
    "Manage shared mutable state safely with Arc<RwLock<T>> across async handlers",
    "Add request tracing middleware with the Tower ecosystem",
    "Define typed error responses with thiserror and custom IntoResponse",
    "Benchmark the API with wrk or hey and achieve >10,000 req/s on localhost"
  ],

  theory: `<h3>Why Axum for High-Performance APIs?</h3>
<p>Axum is built on Hyper (the fastest Rust HTTP library) and Tower (composable middleware). It achieves 200,000+ req/s on a laptop — 10-50x faster than FastAPI on equivalent hardware.</p>

<table class="comparison-table">
  <tr><th>Framework</th><th>Language</th><th>Req/s (localhost)</th><th>Memory</th></tr>
  <tr><td>Axum</td><td>Rust</td><td>~200,000+</td><td>~5 MB</td></tr>
  <tr><td>FastAPI</td><td>Python</td><td>~15,000</td><td>~80 MB</td></tr>
  <tr><td>Express</td><td>Node.js</td><td>~35,000</td><td>~40 MB</td></tr>
  <tr><td>Actix-web</td><td>Rust</td><td>~250,000+</td><td>~4 MB</td></tr>
</table>

<h3>Project Structure</h3>
<pre><code class="language-bash">axum-api/
├── Cargo.toml
└── src/
    ├── main.rs       # Server setup + router
    ├── models.rs     # Serde data models
    ├── handlers.rs   # Route handlers
    ├── state.rs      # Shared AppState
    └── errors.rs     # Error types + IntoResponse</code></pre>

<h3>Cargo.toml</h3>
<pre><code class="language-toml">[dependencies]
axum = { version = "0.7", features = ["json", "macros"] }
tokio = { version = "1", features = ["full"] }
tower = { version = "0.4", features = ["full"] }
tower-http = { version = "0.5", features = ["cors", "trace", "timeout"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
uuid = { version = "1", features = ["v4"] }
thiserror = "1"
anyhow = "1"
tracing = "0.1"
tracing-subscriber = { version = "0.3", features = ["env-filter"] }</code></pre>

<h3>Application State and Models</h3>
<pre><code class="language-rust">// state.rs
use std::sync::Arc;
use tokio::sync::RwLock;
use std::collections::HashMap;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Model {
    pub id: String,
    pub name: String,
    pub params_b: f32,
    pub architecture: String,
}

#[derive(Debug, Deserialize)]
pub struct CreateModel {
    pub name: String,
    pub params_b: f32,
    pub architecture: String,
}

pub type ModelStore = Arc&lt;RwLock&lt;HashMap&lt;String, Model&gt;&gt;&gt;;

pub fn new_store() -&gt; ModelStore {
    Arc::new(RwLock::new(HashMap::new()))
}</code></pre>

<h3>Error Handling with IntoResponse</h3>
<pre><code class="language-rust">// errors.rs
use axum::{response::{IntoResponse, Response}, http::StatusCode, Json};
use serde_json::json;
use thiserror::Error;

#[derive(Error, Debug)]
pub enum AppError {
    #[error("Model not found: {0}")]
    NotFound(String),
    #[error("Validation error: {0}")]
    Validation(String),
    #[error("Internal server error")]
    Internal(#[from] anyhow::Error),
}

impl IntoResponse for AppError {
    fn into_response(self) -&gt; Response {
        let (status, msg) = match &amp;self {
            AppError::NotFound(m)   =&gt; (StatusCode::NOT_FOUND, m.clone()),
            AppError::Validation(m) =&gt; (StatusCode::UNPROCESSABLE_ENTITY, m.clone()),
            AppError::Internal(_)   =&gt; (StatusCode::INTERNAL_SERVER_ERROR, self.to_string()),
        };
        (status, Json(json!({"error": msg}))).into_response()
    }
}</code></pre>

<h3>Handlers and Router</h3>
<pre><code class="language-rust">// handlers.rs
use axum::{extract::{State, Path, Json as JsonBody}, response::Json};
use uuid::Uuid;
use crate::{state::{ModelStore, Model, CreateModel}, errors::AppError};

pub async fn create_model(
    State(store): State&lt;ModelStore&gt;,
    JsonBody(body): JsonBody&lt;CreateModel&gt;,
) -&gt; Result&lt;(axum::http::StatusCode, Json&lt;Model&gt;), AppError&gt; {
    if body.params_b &lt;= 0.0 {
        return Err(AppError::Validation("params_b must be &gt; 0".into()));
    }
    let model = Model {
        id: Uuid::new_v4().to_string(),
        name: body.name,
        params_b: body.params_b,
        architecture: body.architecture,
    };
    store.write().await.insert(model.id.clone(), model.clone());
    Ok((axum::http::StatusCode::CREATED, Json(model)))
}

pub async fn get_model(
    State(store): State&lt;ModelStore&gt;,
    Path(id): Path&lt;String&gt;,
) -&gt; Result&lt;Json&lt;Model&gt;, AppError&gt; {
    let store = store.read().await;
    store.get(&amp;id)
        .cloned()
        .map(Json)
        .ok_or_else(|| AppError::NotFound(id))
}

// main.rs
#[tokio::main]
async fn main() {
    tracing_subscriber::fmt().with_env_filter("info").init();
    let store = crate::state::new_store();
    let app = axum::Router::new()
        .route("/models", axum::routing::post(create_model).get(list_models))
        .route("/models/:id", axum::routing::get(get_model).delete(delete_model))
        .layer(tower_http::cors::CorsLayer::permissive())
        .layer(tower_http::trace::TraceLayer::new_for_http())
        .with_state(store);

    let addr = "0.0.0.0:3000";
    tracing::info!("Listening on {addr}");
    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}</code></pre>

<div class="info-box tip">💡 <strong>RwLock vs Mutex:</strong> Use <code>RwLock</code> when reads are much more frequent than writes (typical for API state). Multiple readers can hold the lock simultaneously, unlike <code>Mutex</code> which serialises all access. For write-heavy workloads, use a proper DB instead.</div>`,

  project: {
    icon: "\u26a1",
    num: 5,
    title: "High-Performance Async REST API with Axum + Polars",
    requirements: ["Axum application with at least 5 CRUD endpoints (create, list, get, update, delete)",
        "Shared state with Arc<RwLock<HashMap>> working correctly under concurrent access",
        "Custom error type implementing IntoResponse with correct HTTP status codes",
        "CORS and tracing middleware configured",
        "100,000+ requests/s on localhost benchmark (cargo run --release)"],
    deliverables: ["Rust project compiling with `cargo build --release`",
        "All 5 endpoints testable via curl or Postman",
        "hey benchmark output showing req/s and latency",
        "Comparison table: Axum vs FastAPI benchmark results"],
    steps: ["cargo new axum-api && add all Cargo.toml dependencies",
        "Create models.rs with Serde-derived Request/Response types",
        "Create state.rs with ModelStore type and new_store() factory",
        "Create errors.rs with AppError enum implementing IntoResponse",
        "Implement all 5 CRUD handlers in handlers.rs",
        "Wire up the Router in main.rs with middleware layers",
        "Test with curl: create, list, get, delete operations",
        "Run hey benchmark: `hey -n 100000 -c 50 http://localhost:3000/models`",
        "Compare results with an equivalent FastAPI app"]
  },

  resources: [
    { title: "Axum Documentation", url: "https://docs.rs/axum/latest/axum/", type: "official" },
    { title: "Axum GitHub Examples", url: "https://github.com/tokio-rs/axum/tree/main/examples", type: "official" },
    { title: "Tower HTTP Middleware", url: "https://docs.rs/tower-http/latest/tower_http/", type: "official" },
    { title: "Tower crate documentation", url: "https://docs.rs/tower/latest/tower/", type: "official" },
    { title: "Tokio Tutorial", url: "https://tokio.rs/tokio/tutorial", type: "official" },
    { title: "Serde Documentation", url: "https://serde.rs/", type: "official" },
    { title: "thiserror crate documentation", url: "https://docs.rs/thiserror/latest/thiserror/", type: "official" },
    { title: "tracing crate documentation", url: "https://docs.rs/tracing/latest/tracing/", type: "official" },
    { title: "Polars User Guide", url: "https://docs.pola.rs/", type: "official" },
    { title: "hey \u2014 HTTP load tester", url: "https://github.com/rakyll/hey", type: "tool" }
  ],

  exercises: [
    { title: "Add list with pagination", description: "Add a GET /models endpoint that returns a paginated list. Accept query params ?skip=0&limit=20. Return { items: [...], total: N, skip: S, limit: L }.", hint: "Use axum::extract::Query to parse query params into a PaginationParams struct with skip and limit fields." },
    { title: "Add basic auth middleware", description: "Add an API key middleware using Tower's ServiceBuilder. Read X-Api-Key header. Return 401 if missing or incorrect. Apply only to write endpoints (POST, PUT, DELETE).", hint: "Use tower::ServiceBuilder::layer with a custom AsyncPredicate or use axum::middleware::from_fn for a simpler approach." },
    { title: "Benchmark with hey", description: "Install hey (go install github.com/rakyll/hey@latest), run `hey -n 100000 -c 100 http://localhost:3000/models` and record: avg latency, p99, and req/s. Compare with FastAPI on the same machine.", hint: "Start the Axum server with `cargo run --release` for realistic numbers. FastAPI baseline: `uvicorn main:app --workers 1`." }
  ],

  quiz: [
    { question: "What is the purpose of `Arc<RwLock<T>>` in an Axum application?", options: ["It provides database connection pooling", "It enables safe shared mutable state across concurrent async handlers \u2014 Arc for multi-owner, RwLock for reader-writer lock semantics", "It speeds up JSON serialization", "It handles HTTP routing"], answer: 1, explanation: "Axum handlers run concurrently on Tokio's thread pool. Arc ensures the state is reference-counted across handler clones. RwLock allows multiple concurrent readers or one exclusive writer \u2014 appropriate for API state." },
    { question: "Why must Axum extractors be ordered with State last among common extractors?", options: ["State is slowest to extract", "Axum's extractor system consumes the request body once \u2014 body extractors like Json must come after path/state extractors", "State is optional", "It's a Rust lifetime requirement"], answer: 1, explanation: "JSON body extraction consumes the request body. If Json is not the last extractor, the body is already consumed when other extractors try to read it. State and Path don't consume the body, so they can come in any order relative to each other." }
  ]
};
