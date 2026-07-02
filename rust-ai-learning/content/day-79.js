// ═══════════════════════════════════════════════════════════════
// DAY 79 — Project: Complete Local AI Platform
// Phase 7, Week 16 | Thursday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 79, phase: 7, week: 16,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 31: Complete Local AI Platform — Privacy-First Enterprise Assistant",
  shortTitle: "Local AI Platform",
  description: "Build a complete, privacy-first enterprise AI platform running 100% locally: document Q&A, code review, email drafting, and summarisation — all without sending data to external APIs.",
  topics: ["local-ai-platform", "privacy-first", "local-rag", "multi-task-ai", "docker-compose", "streamlit-ui"],
  estimatedTime: "5 hours",
  difficulty: "expert",
  techPills: ["python", "ai", "docker"],

  project: {
    icon: "🏠",
    num: 31,
    title: "Privacy-First Local AI Platform",
    requirements: [
      "100% local stack: Ollama (LLM + embeddings), ChromaDB (vector store), all running on the user's hardware",
      "Multi-task support: Document Q&A, Code Review, Email Drafting, and Meeting Summarisation — each with a dedicated prompt template and model recommendation",
      "Document management: upload, index, search, and delete documents; show document list with page count, token count, and indexing status",
      "User session management: each user has their own ChromaDB collection (data isolation), conversation history, and usage stats",
      "A 'Privacy Shield' status bar: shows current connectivity (internet/local), which model is active, and a log of what data was processed",
      "Performance dashboard: tokens/second, retrieval latency P50/P95, cache hit rate, disk usage of ChromaDB"
    ],
    deliverables: [
      "A docker-compose.yml: Ollama service, ChromaDB service, FastAPI backend, Streamlit frontend — all local, no external dependencies",
      "A comprehensive Streamlit UI with 4 task tabs (Q&A, Code Review, Email, Summarise), a document library sidebar, and a real-time privacy log",
      "A FastAPI backend with endpoints: /ingest, /query, /review-code, /draft-email, /summarise, /documents, /usage",
      "Installation guide: README with one-command setup (docker-compose up), model download instructions, and hardware requirements",
      "A demo video (Loom): 5-minute walkthrough showing all 4 task types with real documents, demonstrating the privacy log and zero external API calls"
    ],
    steps: [
      "Write docker-compose.yml: ollama service (volume-mount model storage), chromadb service (persistent volume), fastapi service, streamlit service — all on internal Docker network",
      "Create Dockerfile.api: install chromadb, httpx, fastapi, pymupdf, python-docx, bs4; configure to connect to ollama:11434 and chromadb:8000 via Docker network hostnames",
      "Implement FastAPI backend with SQLite for user sessions and usage stats: user_id, session_id, created_at, last_active",
      "Build the Document Q&A module: ingest endpoint (process + embed + store in per-user ChromaDB collection), query endpoint (retrieve + local LLM)",
      "Build the Code Review module: takes code snippet, returns structured review with Rust's pattern (syntax issues, security, performance, style) using phi4-mini",
      "Build the Email Drafting module: takes bullet points + tone + recipient_role, generates professional email with phi4-mini",
      "Build the Meeting Summarisation module: takes meeting transcript (text), returns: summary, action items, decisions made, open questions",
      "Build the Streamlit UI: 4-tab main area, document library sidebar with search, privacy log at the bottom (shows each operation: 'Embedded 45 chunks from report.pdf using nomic-embed-text @ localhost')",
      "Add the Performance Dashboard: line chart of tokens/sec over time, P50/P95 latency bar chart, disk usage gauge",
      "Test end-to-end: upload a real PDF, run all 4 task types, verify network monitor shows zero external HTTP calls"
    ]
  },

  theory: `<h3>Privacy-First Architecture: What 'Local' Actually Means</h3>
<p>Many products claim to be 'private' but still send metadata, usage statistics, or model queries to external servers. A truly privacy-first system must satisfy three criteria: (1) <strong>Data locality</strong> — all text, documents, and generated content stay on the user's hardware; (2) <strong>Model locality</strong> — all inference runs on local hardware (no API calls for computation); (3) <strong>Metadata locality</strong> — no telemetry, analytics, or usage data transmitted externally.</p>

<h3>docker-compose.yml</h3>
<pre><code class="language-yaml">version: "3.8"
services:
  ollama:
    image: ollama/ollama:latest
    ports: ["11434:11434"]
    volumes:
      - ollama_data:/root/.ollama   # Persist downloaded models
    environment:
      - OLLAMA_HOST=0.0.0.0
    # To use GPU: add --gpus all
    # If no GPU: pure CPU inference (slower)

  chromadb:
    image: chromadb/chroma:latest
    ports: ["8000:8000"]
    volumes:
      - chroma_data:/chroma/chroma   # Persistent vector store

  api:
    build:
      context: .
      dockerfile: Dockerfile.api
    ports: ["8080:8080"]
    environment:
      - OLLAMA_URL=http://ollama:11434
      - CHROMADB_URL=http://chromadb:8000
      - DATABASE_URL=sqlite:///./platform.db
    depends_on: [ollama, chromadb]
    volumes:
      - ./platform.db:/app/platform.db

  ui:
    build:
      context: .
      dockerfile: Dockerfile.ui
    ports: ["8501:8501"]
    environment:
      - API_URL=http://api:8080
    depends_on: [api]

volumes:
  ollama_data:
  chroma_data:</code></pre>

<h3>Privacy Log Implementation</h3>
<pre><code class="language-python">from datetime import datetime
from dataclasses import dataclass, field
import asyncio

@dataclass
class PrivacyLogEntry:
    timestamp:  str
    operation:  str    # "embed", "retrieve", "generate"
    model:      str
    location:   str    # "local" always in this platform
    data_desc:  str    # e.g., "45 chunks from report.pdf"
    external:   bool = False  # Always False — alerts if True

class PrivacyLog:
    def __init__(self, max_entries: int = 100):
        self._log: list[PrivacyLogEntry] = []
        self._max = max_entries
        self._subscribers = []
    
    def log(self, operation: str, model: str, data_desc: str, external: bool = False) -> None:
        entry = PrivacyLogEntry(
            timestamp  = datetime.now().strftime("%H:%M:%S"),
            operation  = operation,
            model      = model,
            location   = "⚠️ EXTERNAL" if external else "✓ local",
            data_desc  = data_desc,
            external   = external,
        )
        self._log.append(entry)
        if len(self._log) > self._max:
            self._log.pop(0)
        
        # Alert if any external call is made (should never happen in this platform)
        if external:
            print(f"⚠️ PRIVACY ALERT: External call detected! {entry}")
        
        # Notify Streamlit subscribers for real-time update
        for callback in self._subscribers:
            callback(entry)
    
    def get_recent(self, n: int = 20) -> list[dict]:
        return [vars(e) for e in self._log[-n:]]

privacy_log = PrivacyLog()

# Usage in the backend
def ingest_document(user_id: str, file_path: str, file_name: str) -> dict:
    processor = DocumentProcessor()
    chunks    = processor.process(Path(file_path))
    
    privacy_log.log("embed", "nomic-embed-text@local", f"{len(chunks)} chunks from {file_name}")
    
    store = LocalVectorStore(persist_directory=f"./chroma/{user_id}")
    count = store.add_documents(chunks)
    
    return {"chunks_indexed": count, "document": file_name}</code></pre>

<h3>Multi-Task Backend</h3>
<pre><code class="language-python">from fastapi import FastAPI, UploadFile
import httpx

app = FastAPI(title="Local AI Platform", description="100% local, 100% private")
OLLAMA = "http://ollama:11434"

async def ollama_chat(model: str, prompt: str, system: str = "") -> str:
    async with httpx.AsyncClient(timeout=120) as client:
        response = await client.post(f"{OLLAMA}/api/chat", json={
            "model": model,
            "messages": [
                *([] if not system else [{"role": "system", "content": system}]),
                {"role": "user", "content": prompt},
            ],
            "stream": False,
        })
    return response.json()["message"]["content"]

@app.post("/review-code")
async def review_code(code: str, language: str = "python") -> dict:
    privacy_log.log("generate", f"phi4-mini@local", f"code review ({language})")
    review = await ollama_chat(
        model="phi4-mini",
        system="You are a senior engineer. Review code for: bugs, security issues, performance problems, and style. Be specific and actionable.",
        prompt=f"Review this {language} code:\n\n\`\`\`{language}\n{code}\n\`\`\`",
    )
    return {"review": review, "model": "phi4-mini", "location": "local"}

@app.post("/draft-email")
async def draft_email(bullet_points: str, tone: str = "professional",
                      recipient_role: str = "colleague") -> dict:
    privacy_log.log("generate", "phi4-mini@local", f"email draft ({tone})")
    email = await ollama_chat(
        model="phi4-mini",
        prompt=f"Write a {tone} email to a {recipient_role} covering these points:\n{bullet_points}\n\nWrite only the email body.",
    )
    return {"email": email, "model": "phi4-mini"}

@app.post("/summarise")
async def summarise_meeting(transcript: str) -> dict:
    privacy_log.log("generate", "phi4-mini@local", f"meeting summary ({len(transcript.split())} words)")
    summary = await ollama_chat(
        model="phi4-mini",
        system="You are an expert at summarising meetings. Be concise and structured.",
        prompt=f"""Summarise this meeting transcript:

{transcript}

Return:
## Summary (2-3 sentences)

## Action Items
- (list with owner and due date if mentioned)

## Key Decisions

## Open Questions""",
    )
    return {"summary": summary, "model": "phi4-mini"}</code></pre>`,

  exercises: [
    {
      title: "Deploy and Demo the Full Local AI Platform",
      description: "Complete the full docker-compose deployment. Required: (1) write the complete docker-compose.yml with health checks for all services, (2) write Dockerfile.api (FastAPI + dependencies), (3) write Dockerfile.ui (Streamlit), (4) implement an initialization script (init.sh) that: pulls required Ollama models (phi4-mini, nomic-embed-text), creates the SQLite schema, and verifies all services are healthy before starting the UI. Test the complete flow: docker-compose up, navigate to http://localhost:8501, upload a PDF, run all 4 task types (Q&A, Code Review, Email, Summarise), verify the Privacy Log shows only 'local' entries. Record a 5-minute Loom video demo.",
      hint: "Health checks in docker-compose: healthcheck: test: [CMD, curl, -f, http://localhost:8080/health]; interval: 30s; timeout: 10s; retries: 3. The init.sh: curl -X POST http://localhost:11434/api/pull -d '{\"name\":\"phi4-mini\"}'; wait for 200. For the UI to show the Privacy Log in real-time: use streamlit's st.empty() and polling: while True: log_data = requests.get('/privacy-log').json(); placeholder.dataframe(log_data); time.sleep(2)."
    },
    {
      title: "Add Offline Capability with Service Worker (Advanced)",
      description: "Convert the Streamlit-based UI into a Progressive Web App (PWA) that works offline. Since Streamlit doesn't support service workers natively, build a simple React/Vanilla JS frontend instead for this exercise. The PWA should: (1) cache the UI assets for offline use with a service worker, (2) queue operations when the backend API is unavailable (e.g., Ollama is still loading), (3) show 'Working offline — requests queued' when the API is down, (4) auto-retry queued requests when connection is restored. This demonstrates a field-deployable local AI that works even when the backend is temporarily unavailable (during model loading, system restart). Test by: starting the UI, making a request, then stopping the API (docker-compose stop api), making another request (should queue), then restarting API (docker-compose start api) and verifying the queued request completes.",
      hint: "Service worker for caching: self.addEventListener('fetch', (event) => { event.respondWith(caches.match(event.request).then(r => r || fetch(event.request))); }). For request queuing: store pending requests in IndexedDB. Background sync API: self.addEventListener('sync', (event) => { if (event.tag === 'retry-requests') event.waitUntil(replayQueuedRequests()); }). Install workbox-cli for production service worker generation."
    }
  ],

  resources: [
    { title: "Ollama Docker Documentation", url: "https://ollama.ai/blog/ollama-is-now-available-as-an-official-docker-image", type: "official" },
    { title: "ChromaDB Docker Setup", url: "https://docs.trychroma.com/production/containers/docker", type: "official" },
    { title: "PrivateGPT Source Code Reference", url: "https://github.com/zylon-ai/private-gpt", type: "tool" },
    { title: "Docker Compose Health Checks", url: "https://docs.docker.com/compose/compose-file/05-services/#healthcheck", type: "official" },
    { title: "Progressive Web Apps — MDN", url: "https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps", type: "official" },
    { title: "FastAPI CORS and Docker Networking", url: "https://fastapi.tiangolo.com/tutorial/cors/", type: "official" },
    { title: "Docker Compose — Networking Documentation", url: "https://docs.docker.com/compose/networking/", type: "official" },
    { title: "Streamlit Documentation", url: "https://docs.streamlit.io/", type: "official" },
    { title: "Ollama Model Library", url: "https://ollama.com/library", type: "official" },
    { title: "Docker — Multi-Container Apps Best Practices", url: "https://docs.docker.com/compose/", type: "official" }
  ],

  quiz: [
    {
      question: "In the docker-compose local AI stack, why do all services communicate using service names (e.g., 'http://ollama:11434') rather than 'localhost:11434'?",
      options: [
        "Docker containers cannot use localhost for performance reasons",
        "Each Docker container has its own network namespace — 'localhost' within the api container refers to the api container itself, not the host machine or other containers. Docker Compose creates an internal network where service names (ollama, chromadb) resolve to each container's IP address via Docker's built-in DNS",
        "The service names are required by the Ollama API which validates the hostname in the request",
        "Using service names instead of localhost enables automatic load balancing across container replicas"
      ],
      answer: 1,
      explanation: "Docker network namespacing is fundamental to container isolation. When the api container sends a request to 'localhost', it hits the loopback interface of the api container itself (not the host OS or other containers). Docker Compose automatically creates a bridge network for services in the same Compose file and registers each service's name in an internal DNS. So 'ollama:11434' resolves to the Ollama container's internal IP. This is why you see environment variables like OLLAMA_URL=http://ollama:11434 in the API service — this hostname is only resolvable within the Docker network. To reach the same service from the host machine (your laptop's browser), you use the published port on localhost: http://localhost:11434. The host-to-container direction uses published ports; container-to-container uses service names."
    }
  ]
};
