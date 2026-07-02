// ═══════════════════════════════════════════════════════════════
// DAY 8 — FastAPI Fundamentals & Postman API Testing
// Phase 1, Week 2 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 8, phase: 1, week: 2,
  weekday: "Tuesday",
  type: "lesson",
  title: "FastAPI Fundamentals & Postman API Testing",
  shortTitle: "FastAPI & Postman",
  description: "Build production-ready REST APIs with FastAPI: Pydantic validation, async endpoints, dependency injection, JWT auth, OpenAPI docs, and comprehensive Postman testing.",
  topics: ["fastapi", "pydantic", "uvicorn", "dependency-injection", "jwt", "openapi", "postman"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["python", "fastapi"],

  objectives: [
    "Define FastAPI endpoints with Pydantic request/response models and automatic validation",
    "Use async def endpoints with asyncio for non-blocking I/O operations",
    "Implement dependency injection for shared resources (DB, config, auth)",
    "Add JWT authentication with OAuth2 password bearer scheme",
    "Configure CORS, request logging middleware, and exception handlers",
    "Test all endpoints with Postman: collections, environments, and automated tests"
  ],

  theory: `<h3>Why FastAPI is the Standard for Python APIs</h3>
<table class="comparison-table">
  <tr><th>Framework</th><th>Speed</th><th>Type Safety</th><th>Auto Docs</th><th>Async</th></tr>
  <tr><td>FastAPI</td><td>⚡ Starlette</td><td>✅ Pydantic</td><td>✅ OpenAPI</td><td>✅ native</td></tr>
  <tr><td>Flask</td><td>Medium</td><td>❌ manual</td><td>❌ plugin</td><td>⚠️ extension</td></tr>
  <tr><td>Django REST</td><td>Slower</td><td>⚠️ partial</td><td>⚠️ plugin</td><td>⚠️ extension</td></tr>
</table>

<h3>Basic FastAPI Application Structure</h3>
<pre><code class="language-python">from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, validator
from typing import Optional
import uvicorn, uuid

app = FastAPI(
    title="AI Model Registry API",
    description="REST API for managing LLM model metadata",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Pydantic Models ─────────────────────────────────────────────

class ModelCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100, example="llama-3-8b")
    params_b: float = Field(..., gt=0, le=1000, description="Parameters in billions")
    architecture: str = Field(..., example="transformer")
    quantization: Optional[str] = Field(None, example="Q4_K_M")

    @validator("params_b")
    def round_params(cls, v):
        return round(v, 2)

class ModelResponse(BaseModel):
    id: str
    name: str
    params_b: float
    architecture: str
    quantization: Optional[str]

    class Config:
        from_attributes = True

# In-memory store (replace with DB in production)
models_db: dict[str, dict] = {}

# ── CRUD Endpoints ───────────────────────────────────────────────

@app.post("/models", response_model=ModelResponse, status_code=201)
async def create_model(model: ModelCreate):
    model_id = str(uuid.uuid4())
    record = {"id": model_id, **model.model_dump()}
    models_db[model_id] = record
    return record

@app.get("/models", response_model=list[ModelResponse])
async def list_models(skip: int = 0, limit: int = 20):
    items = list(models_db.values())
    return items[skip:skip+limit]

@app.get("/models/{model_id}", response_model=ModelResponse)
async def get_model(model_id: str):
    if model_id not in models_db:
        raise HTTPException(status_code=404, detail=f"Model {model_id} not found")
    return models_db[model_id]

@app.delete("/models/{model_id}", status_code=204)
async def delete_model(model_id: str):
    if model_id not in models_db:
        raise HTTPException(status_code=404, detail="Model not found")
    del models_db[model_id]</code></pre>

<h3>Dependency Injection Pattern</h3>
<pre><code class="language-python">from fastapi import Depends, Header
from functools import lru_cache

class Settings:
    api_key: str = "secret-key-123"
    debug: bool = True

@lru_cache
def get_settings() -&gt; Settings:
    return Settings()

async def verify_api_key(
    x_api_key: str = Header(...),
    settings: Settings = Depends(get_settings)
):
    if x_api_key != settings.api_key:
        raise HTTPException(status_code=401, detail="Invalid API key")

# Protected endpoint
@app.get("/admin/stats", dependencies=[Depends(verify_api_key)])
async def get_stats(settings: Settings = Depends(get_settings)):
    return {
        "total_models": len(models_db),
        "debug": settings.debug,
    }</code></pre>

<h3>Async Endpoints with Background Tasks</h3>
<pre><code class="language-python">from fastapi import BackgroundTasks
import asyncio

async def send_webhook(url: str, payload: dict):
    # Simulate async HTTP call
    await asyncio.sleep(0.1)
    print(f"Webhook sent to {url}: {payload}")

@app.post("/models/{model_id}/deploy")
async def deploy_model(model_id: str, background_tasks: BackgroundTasks):
    if model_id not in models_db:
        raise HTTPException(404, "Model not found")
    # Schedule webhook without blocking the response
    background_tasks.add_task(
        send_webhook,
        "https://hooks.example.com/deploy",
        {"model_id": model_id, "status": "deploying"}
    )
    return {"message": "Deployment started", "model_id": model_id}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)</code></pre>

<div class="info-box important">⚠️ <strong>OpenAPI Docs:</strong> FastAPI automatically generates interactive API documentation at <code>/docs</code> (Swagger UI) and <code>/redoc</code>. These are available immediately — no extra setup required. Use them for manual testing before writing Postman collections.</div>`,

  resources: [
    { title: "FastAPI Official Documentation", url: "https://fastapi.tiangolo.com/", type: "official" },
    { title: "Pydantic V2 Documentation", url: "https://docs.pydantic.dev/latest/", type: "official" },
    { title: "Uvicorn ASGI Server", url: "https://www.uvicorn.org/", type: "official" },
    { title: "Postman API Documentation", url: "https://learning.postman.com/docs/getting-started/overview/", type: "tool" },
    { title: "FastAPI \u2014 SQL Databases Tutorial", url: "https://fastapi.tiangolo.com/tutorial/sql-databases/", type: "official" },
    { title: "Python OAuth2 with JWT", url: "https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/", type: "official" },
    { title: "FastAPI \u2014 Dependencies Tutorial", url: "https://fastapi.tiangolo.com/tutorial/dependencies/", type: "official" },
    { title: "FastAPI \u2014 Background Tasks", url: "https://fastapi.tiangolo.com/tutorial/background-tasks/", type: "official" },
    { title: "FastAPI \u2014 CORS (Cross-Origin Resource Sharing)", url: "https://fastapi.tiangolo.com/tutorial/cors/", type: "official" },
    { title: "Postman Learning Center \u2014 Writing Test Scripts", url: "https://learning.postman.com/docs/writing-scripts/test-scripts/", type: "tool" }
  ],

  exercises: [
    { title: "Build the AI Registry API", description: "Implement the full CRUD API above. Add a PUT /models/{model_id} endpoint for updates. Test all 5 endpoints via the automatic Swagger UI at http://localhost:8000/docs.", hint: "Use @app.put with Optional fields in the update model. Only update fields that are provided (exclude_unset=True)." },
    { title: "Create a Postman Collection", description: "Create a Postman collection with 5 requests (POST, GET list, GET one, PUT, DELETE). Add a test script to each request that validates: status code, response body schema, and response time < 200ms.", hint: "In Postman test scripts: pm.test('Status 201', () => pm.response.to.have.status(201)). Use pm.environment.set('model_id', pm.response.json().id) to chain requests." },
    { title: "Add request logging middleware", description: "Add a middleware that logs every request: method, path, status code, and response time in ms. Test that it appears in the terminal for every API call.", hint: "Use @app.middleware('http') with async call_next(request). Measure time with time.perf_counter()." }
  ],

  quiz: [
    { question: "What does Pydantic's `Field(..., gt=0)` do?", options: ["It generates a form field", "It declares a required field with a greater-than-0 validation constraint", "It marks the field as optional", "It sets the default value to 0"], answer: 1, explanation: "Pydantic Field() configures validation rules. `...` means the field is required (no default). `gt=0` means the value must be strictly greater than 0. Validation happens automatically on request body parsing." },
    { question: "Why use `async def` endpoints in FastAPI?", options: ["It makes endpoints faster automatically", "It enables non-blocking I/O \u2014 while waiting for DB/HTTP calls, the event loop can handle other requests", "It is required for all FastAPI endpoints", "It enables parallel CPU computation"], answer: 1, explanation: "async def endpoints run on FastAPI's asyncio event loop. When awaiting I/O (DB queries, HTTP calls), the loop handles other concurrent requests. For CPU-bound tasks, use FastAPI's thread pool executor (run_in_executor) instead." },
    { question: "What does FastAPI's dependency injection (`Depends()`) solve?", options: ["It speeds up imports", "It provides a reusable, testable way to inject shared resources (DB, auth, config) into endpoints without global state", "It replaces middleware", "It manages static files"], answer: 1, explanation: "Dependencies are called per-request and can have their own dependencies (nested). They make auth, DB connections, and config injectable and easily mockable in tests \u2014 a core principle of clean API architecture." }
  ]
};
