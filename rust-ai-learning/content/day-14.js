// ═══════════════════════════════════════════════════════════════
// DAY 14 — PROJECT 6: Dockerized Microservices (FastAPI + Axum + Docker Compose)
// Phase 1, Week 3 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 14, phase: 1, week: 3,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 6: Dockerized Microservices (FastAPI + Axum + Docker Compose)",
  shortTitle: "Dockerized Microservices",
  description: "Build a two-service microservices system: a Python FastAPI orchestrator and a Rust Axum data service. Containerise both, connect them via Docker Compose, and add a Nginx reverse proxy.",
  topics: ["docker", "docker-compose", "microservices", "nginx", "multi-stage", "networking"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["rust", "python", "docker"],

  objectives: [
    "Write optimised multi-stage Dockerfiles for both Rust (Axum) and Python (FastAPI) services",
    "Configure Docker Compose with service dependencies, health checks, and restart policies",
    "Set up Nginx as a reverse proxy routing /api/rust/* and /api/python/* to respective services",
    "Implement inter-service HTTP communication with proper error handling",
    "Use Docker secrets/environment variables for configuration management",
    "Profile container startup time and image sizes with multi-stage builds"
  ],

  theory: `<h3>Architecture Overview</h3>
<pre><code class="language-bash">Browser / Client
       |
   [nginx:80]  ← Reverse proxy
    /         \
[fastapi:8000]  [axum:3000]
Python service  Rust service
(orchestrator)  (data engine)</code></pre>

<h3>Multi-Stage Dockerfile for Rust/Axum</h3>
<pre><code class="language-dockerfile"># Stage 1: Build
FROM rust:1.78-slim AS builder
WORKDIR /app

# Cache dependencies
COPY Cargo.toml Cargo.lock ./
RUN mkdir src && echo "fn main(){}" > src/main.rs
RUN cargo build --release
RUN rm src/main.rs

# Build actual app
COPY src ./src
RUN touch src/main.rs && cargo build --release

# Stage 2: Runtime (minimal image)
FROM debian:bookworm-slim AS runtime
RUN apt-get update && apt-get install -y ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=builder /app/target/release/axum-service /app/axum-service
EXPOSE 3000
CMD ["./axum-service"]</code></pre>

<h3>Multi-Stage Dockerfile for Python/FastAPI</h3>
<pre><code class="language-dockerfile"># Stage 1: Install deps
FROM python:3.12-slim AS builder
WORKDIR /app
RUN pip install uv
COPY requirements.txt .
RUN uv pip install --system -r requirements.txt

# Stage 2: Runtime
FROM python:3.12-slim AS runtime
WORKDIR /app
COPY --from=builder /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=builder /usr/local/bin /usr/local/bin
COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]</code></pre>

<h3>Docker Compose Configuration</h3>
<pre><code class="language-yaml">services:
  axum-service:
    build:
      context: ./axum-service
      target: runtime
    expose:
      - "3000"
    environment:
      - RUST_LOG=info
      - DATABASE_URL=sqlite://data.db
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 10s
      timeout: 5s
      retries: 3
    restart: unless-stopped

  fastapi-service:
    build:
      context: ./fastapi-service
      target: runtime
    expose:
      - "8000"
    environment:
      - AXUM_BASE_URL=http://axum-service:3000
      - ENVIRONMENT=production
    depends_on:
      axum-service:
        condition: service_healthy
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - axum-service
      - fastapi-service
    restart: unless-stopped</code></pre>

<h3>Nginx Reverse Proxy Configuration</h3>
<pre><code class="language-nginx">events { worker_connections 1024; }

http {
    upstream axum_backend {
        server axum-service:3000;
    }
    upstream fastapi_backend {
        server fastapi-service:8000;
    }

    server {
        listen 80;

        location /api/rust/ {
            proxy_pass http://axum_backend/;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }

        location /api/python/ {
            proxy_pass http://fastapi_backend/;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }

        location /health {
            return 200 'OK';
        }
    }
}</code></pre>

<h3>Inter-Service Communication (FastAPI calling Axum)</h3>
<pre><code class="language-python">import httpx, os
from fastapi import FastAPI, HTTPException

app = FastAPI()
AXUM_URL = os.getenv("AXUM_BASE_URL", "http://localhost:3000")

@app.get("/orchestrate/{model_id}")
async def orchestrate(model_id: str):
    async with httpx.AsyncClient(timeout=5.0) as client:
        resp = await client.get(f"{AXUM_URL}/models/{model_id}")
        if resp.status_code == 404:
            raise HTTPException(404, "Model not found in data service")
        data = resp.json()
    # Enrich with Python-side logic
    return {"model": data, "service": "python-orchestrator", "enriched": True}</code></pre>

<div class="info-box important">⚠️ <strong>Multi-Stage Build Size:</strong> A naive Rust Docker image with the full build toolchain is ~2GB. Multi-stage builds produce a ~10MB runtime image with just the compiled binary. Always use multi-stage builds for production Rust containers.</div>`,

  project: {
    icon: "\ud83d\udc33",
    num: 6,
    title: "Dockerized Microservices (FastAPI + Axum + Docker Compose)",
    requirements: ["Multi-stage Dockerfile for Rust/Axum service (final image < 50MB)",
        "Multi-stage Dockerfile for Python/FastAPI service",
        "Docker Compose config with health checks and depends_on",
        "Nginx reverse proxy routing /api/rust/* and /api/python/*",
        "Inter-service HTTP communication working end-to-end"],
    deliverables: ["`docker compose up --build` starts all 3 services without errors",
        "curl http://localhost/api/rust/health returns { status: 'ok' }",
        "curl http://localhost/api/python/health returns { status: 'ok' }",
        "docker image ls shows Rust image < 50MB and Python image < 200MB",
        "Inter-service call: GET /orchestrate/{model_id} returns enriched data"],
    steps: ["Create two subdirectories: axum-service/ and fastapi-service/",
        "Implement /health and basic CRUD endpoints in both services",
        "Write multi-stage Dockerfile for axum-service (builder + runtime)",
        "Write multi-stage Dockerfile for fastapi-service (builder + runtime)",
        "Write docker-compose.yml with all 3 services and health checks",
        "Write nginx/nginx.conf with upstream blocks and location rules",
        "Run `docker compose up --build` and test all routes via curl",
        "Measure image sizes and startup time",
        "Add inter-service HTTP call in FastAPI orchestrator using httpx",
        "Document the architecture in README.md with a diagram"]
  },

  resources: [
    { title: "Docker Multi-Stage Build Docs", url: "https://docs.docker.com/build/building/multi-stage/", type: "official" },
    { title: "Docker Compose Reference", url: "https://docs.docker.com/compose/compose-file/", type: "official" },
    { title: "Nginx Reverse Proxy Guide", url: "https://nginx.org/en/docs/beginners_guide.html", type: "official" },
    { title: "httpx Async HTTP Client", url: "https://www.python-httpx.org/", type: "official" },
    { title: "Docker Health Checks", url: "https://docs.docker.com/engine/reference/builder/#healthcheck", type: "official" },
    { title: "cargo-chef \u2014 Docker Layer Caching for Rust", url: "https://github.com/LukeMathWalker/cargo-chef", type: "tool" },
    { title: "FastAPI Official Documentation", url: "https://fastapi.tiangolo.com/", type: "official" },
    { title: "Docker Networking Overview", url: "https://docs.docker.com/network/", type: "official" },
    { title: "Awesome Compose \u2014 Sample Docker Compose Apps", url: "https://github.com/docker/awesome-compose", type: "tool" },
    { title: "Docker Official Rust Image", url: "https://hub.docker.com/_/rust", type: "official" }
  ],

  exercises: [
    { title: "Add health endpoints", description: "Add /health endpoints to both services that return { status: 'ok', version: '1.0', service: '...' }. Verify that Docker Compose's healthcheck correctly restarts a service that returns 500.", hint: "In Axum: simple async fn that returns Json(json!({status:'ok'})). In FastAPI: @app.get('/health') returning a dict." },
    { title: "Add shared volume for SQLite", description: "Modify the Axum service to use an SQLite database at /data/models.db. Add a volumes: section in docker-compose.yml mapping ./data:/data. Verify data persists across container restarts.", hint: "Use rusqlite or sqlx with SQLite feature. Add volumes: - ./data:/data to the axum-service in Compose." },
    { title: "Measure image sizes", description: "Build both service images. Compare the single-stage (FROM rust:latest, no multi-stage) vs multi-stage image sizes using `docker image ls`. Document the size difference.", hint: "Use `docker build -t single-stage -f Dockerfile.single .` and `docker image ls | grep stage` to compare." }
  ],

  quiz: [
    { question: "What is the primary benefit of multi-stage Docker builds for Rust?", options: ["They enable hot reload", "They reduce the final image from ~2GB (with build toolchain) to ~10MB (binary only)", "They speed up compilation", "They enable Windows containers"], answer: 1, explanation: "The Rust compiler and all build tools are only needed during compilation. Multi-stage builds discard these in the final image, keeping only the compiled binary and minimal runtime dependencies." },
    { question: "Why use `depends_on` with `condition: service_healthy` in Docker Compose?", options: ["To speed up service startup", "To ensure a dependent service only starts after its dependency has passed its health check, preventing connection failures during startup", "It's required for all services", "To enable service discovery"], answer: 1, explanation: "Without health-based depends_on, Docker Compose only waits for the container to START, not for the application inside to be READY. A Rust binary might need 100ms to bind its socket \u2014 the health check ensures it's actually accepting connections." }
  ]
};
