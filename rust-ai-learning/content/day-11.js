// DAY 11 — PROJECT 5: Async REST API Server with Axum
// Date: Monday, June 22, 2026 | Phase 1, Week 3

export default {
  day: 11,
  date: "2026-06-22",
  phase: 1,
  week: 3,
  weekday: "Monday",
  type: "project",
  title: "PROJECT 5: Async REST API Server with Axum",
  shortTitle: "Axum REST API",
  description: "Build a production-quality async REST API with Axum, Tokio, and proper shared state management.",
  topics: ["axum", "rest-api", "middleware", "state", "routing", "json", "tower"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["rust"],

  objectives: [
    "Set up an Axum project with Tokio as the async runtime",
    "Define type-safe routes with extractors (Path, Query, State, Json)",
    "Share application state safely across async handlers using Arc<RwLock<T>>",
    "Return proper HTTP status codes and JSON responses",
    "Add CORS middleware using tower-http",
    "Test the API with curl and a REST client"
  ],

  theory: `
<h3>Axum — Rust's Premier Web Framework</h3>
<p>Axum is built on Tokio and Tower. It uses Rust's type system to make routing type-safe. Every handler is a plain async function — extractors automatically parse request data.</p>

<pre><code class="language-bash">cargo new axum-api && cd axum-api
# Cargo.toml dependencies:
# axum = "0.7"
# tokio = { version = "1", features = ["full"] }
# serde = { version = "1", features = ["derive"] }
# serde_json = "1"
# tower-http = { version = "0.5", features = ["cors", "trace"] }
# uuid = { version = "1", features = ["v4", "serde"] }
</code></pre>

<pre><code class="language-rust">use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    response::Json,
    routing::{delete, get, post, put},
    Router,
};
use serde::{Deserialize, Serialize};
use std::sync::{Arc, RwLock};
use std::collections::HashMap;
use uuid::Uuid;

// ─── Data Model ───────────────────────────────────────────────
#[derive(Debug, Clone, Serialize, Deserialize)]
struct User {
    id: String,
    name: String,
    email: String,
    created_at: String,
}

#[derive(Deserialize)]
struct CreateUser { name: String, email: String }

#[derive(Deserialize)]
struct ListQuery { limit: Option&lt;usize&gt;, offset: Option&lt;usize&gt; }

// ─── Shared State ─────────────────────────────────────────────
#[derive(Clone, Default)]
struct AppState {
    users: Arc&lt;RwLock&lt;HashMap&lt;String, User&gt;&gt;&gt;,
}

// ─── Handlers ─────────────────────────────────────────────────
async fn list_users(
    State(state): State&lt;AppState&gt;,
    Query(q): Query&lt;ListQuery&gt;,
) -&gt; Json&lt;Vec&lt;User&gt;&gt; {
    let users = state.users.read().unwrap();
    let limit = q.limit.unwrap_or(20);
    let offset = q.offset.unwrap_or(0);
    Json(users.values().skip(offset).take(limit).cloned().collect())
}

async fn get_user(
    State(state): State&lt;AppState&gt;,
    Path(id): Path&lt;String&gt;,
) -&gt; Result&lt;Json&lt;User&gt;, StatusCode&gt; {
    let users = state.users.read().unwrap();
    users.get(&id).cloned().map(Json).ok_or(StatusCode::NOT_FOUND)
}

async fn create_user(
    State(state): State&lt;AppState&gt;,
    Json(payload): Json&lt;CreateUser&gt;,
) -&gt; (StatusCode, Json&lt;User&gt;) {
    let id = Uuid::new_v4().to_string();
    let user = User {
        id: id.clone(),
        name: payload.name,
        email: payload.email,
        created_at: chrono::Utc::now().to_rfc3339(),
    };
    state.users.write().unwrap().insert(id, user.clone());
    (StatusCode::CREATED, Json(user))
}

async fn delete_user(
    State(state): State&lt;AppState&gt;,
    Path(id): Path&lt;String&gt;,
) -&gt; StatusCode {
    let mut users = state.users.write().unwrap();
    if users.remove(&id).is_some() { StatusCode::NO_CONTENT } else { StatusCode::NOT_FOUND }
}

// ─── App Setup ────────────────────────────────────────────────
#[tokio::main]
async fn main() {
    tracing_subscriber::init();

    let state = AppState::default();

    let app = Router::new()
        .route("/users", get(list_users).post(create_user))
        .route("/users/:id", get(get_user).delete(delete_user))
        .with_state(state);

    println!("🚀 Server running on http://localhost:3000");
    println!("Try: curl -X POST http://localhost:3000/users -H 'Content-Type: application/json' -d '{\"name\":\"Alice\",\"email\":\"alice@example.com\"}'");

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
</code></pre>

<h3>Testing Your API</h3>
<pre><code class="language-bash"># Create a user
curl -X POST http://localhost:3000/users \
  -H 'Content-Type: application/json' \
  -d '{"name":"Alice","email":"alice@example.com"}'

# List users
curl http://localhost:3000/users

# Get user by ID
curl http://localhost:3000/users/&lt;UUID&gt;

# Delete user
curl -X DELETE http://localhost:3000/users/&lt;UUID&gt;
</code></pre>
  `,

  project: {
    icon: "🌐",
    num: 5,
    title: "Async REST API Server with Axum",
    requirements: [
      "Full CRUD REST API: GET /users, POST /users, GET /users/:id, DELETE /users/:id",
      "Shared state using Arc<RwLock<HashMap<String, User>>>",
      "JSON serialization/deserialization with serde",
      "Proper HTTP status codes (200, 201, 204, 404)",
      "Query parameter support (pagination: limit, offset)"
    ],
    deliverables: [
      "Working API server that handles all 4 routes",
      "curl commands to test all endpoints (document in README.md)",
      "At least 2 integration tests using axum::test",
      "Updated to use tower-http CORS middleware"
    ],
    steps: [
      "Create new project and add all dependencies to Cargo.toml",
      "Define User struct and CreateUser payload with serde derives",
      "Set up AppState with Arc<RwLock<HashMap<String, User>>>",
      "Implement all 4 handlers with proper extractors",
      "Build the Router with routes and shared state",
      "Test with curl commands listed above",
      "Add tower-http CORS middleware layer",
      "Write integration tests using axum-test"
    ]
  },

  resources: [
    { title: "Axum Documentation", url: "https://docs.rs/axum/latest/axum/", type: "official" },
    { title: "Axum GitHub Examples", url: "https://github.com/tokio-rs/axum/tree/main/examples", type: "article" },
    { title: "tower-http Middleware", url: "https://docs.rs/tower-http/latest/tower_http/", type: "official" },
    { title: "Tokio Tutorial", url: "https://tokio.rs/tokio/tutorial", type: "official" },
    { title: "Zero To Production In Rust", url: "https://www.zero2prod.com/", type: "book" },
    { title: "REST API Best Practices", url: "https://restfulapi.net/", type: "article" }
  ],

  aiCode: `
<pre><code class="language-rust">// AI-generated middleware pattern for Axum
use axum::{extract::Request, middleware::Next, response::Response};
use std::time::Instant;

async fn timing_middleware(req: Request, next: Next) -> Response {
    let start = Instant::now();
    let method = req.method().clone();
    let uri = req.uri().clone();
    let response = next.run(req).await;
    let elapsed = start.elapsed();
    println!("{} {} → {} ({:.2}ms)",
        method, uri, response.status(), elapsed.as_millis());
    response
}
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis:</strong> This is a Tower middleware in Axum.
  <ol>
    <li>Why does the middleware take ownership of Request (not &amp;Request)?</li>
    <li>What does next.run(req) do — what's the Tower "service" abstraction here?</li>
    <li>How would you add this middleware to the entire app router? To only specific routes?</li>
    <li>The elapsed time is calculated AFTER response is generated — what does this measure?</li>
  </ol>
</div>
  `,

  exercises: [
    {
      title: "Add Input Validation",
      description: "Add validation to the create_user handler: email must contain '@', name must be 2-50 characters. Return StatusCode::UNPROCESSABLE_ENTITY with a JSON error body { \"error\": \"...\" } if validation fails.",
      hint: "Use the validator crate, or implement manually. For the response body, return (StatusCode::UNPROCESSABLE_ENTITY, Json(serde_json::json!({\"error\": \"...\"})))."
    },
    {
      title: "Add Persistent Storage",
      description: "Replace the in-memory HashMap with SQLite using sqlx. Users should persist across server restarts. Add a `/health` endpoint that checks DB connectivity.",
      hint: "Use sqlx with the sqlite feature. DATABASE_URL=sqlite:users.db cargo run"
    }
  ],

  quiz: [
    {
      question: "In Axum, what does `State(state): State<AppState>` in a handler signature do?",
      options: [
        "It creates a new AppState for each request",
        "It extracts the shared application state from the request extensions — Axum injects it from the Router",
        "It locks the state exclusively for the duration of the handler",
        "It copies the entire AppState by value on each request"
      ],
      answer: 1,
      explanation: "Axum's State extractor retrieves application-level shared state that was registered with .with_state(). Since AppState derives Clone, Axum can cheaply clone the outer struct (which contains Arc<T> inside). The actual data is shared via Arc — not copied."
    }
  ]
};
