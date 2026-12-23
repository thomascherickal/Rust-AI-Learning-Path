# 60-Day Rust + AI Engineering Mastery — Deployment Guide

**Author:** Thomas Cherickal  
**Project type:** Static Single-Page Application (SPA) — no build step, no backend  
**Port (default):** 8765

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Repository Structure](#2-repository-structure)
3. [Architecture](#3-architecture)
4. [Curriculum Summary](#4-curriculum-summary)
5. [Running Locally](#5-running-locally)
6. [Automated Daily Launch (cron)](#6-automated-daily-launch-cron)
7. [Deploying as a Static Site](#7-deploying-as-a-static-site)
8. [Feature Reference](#8-feature-reference)
9. [Customisation](#9-customisation)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. Project Overview

A zero-dependency browser-based learning platform that guides you through a curated 60-weekday curriculum covering:

- **Rust** — ownership model, async/Tokio, Axum APIs, Polars, Candle, Burn, PyO3, WASM
- **Python** — advanced metaprogramming, FastAPI, Pydantic v2, asyncio
- **Docker** — multi-stage builds, Compose microservices
- **TensorFlow / Keras** — custom training loops, GradientTape, tf.data
- **PyTorch** — autograd, Lightning, LoRA fine-tuning, ONNX export
- **HuggingFace** — Transformers, Datasets, PEFT, TRL, Spaces, Gradio
- **AI Engineering** — RAG, LangGraph agents, LLMOps, LiteLLM, RAGAS, QLoRA
- **GCP** — Vertex AI, BigQuery ML, Cloud Run, Artifact Registry
- **Algorithms & System Design** — Graphs, DP, CAP theorem, distributed ML systems
- **DevOps & MLOps** — GitHub Actions, Terraform, MLflow, DVC, Feast, Evidently
- **AIOps & DataOps** — Apache Airflow, dbt, Great Expectations, anomaly detection
- **GitOps & Platform Engineering** — ArgoCD, Flux, Backstage, progressive delivery
- **Cybersecurity & SecOps** — STRIDE, Trivy, Snyk, OWASP ZAP, Cosign, SBOM
- **ML & AI Design Patterns** — Feature stores, Router/Fallback/Ensemble, Guardrails, RAG patterns

The platform runs entirely in the browser. All progress (completed days, notes, quiz scores, streaks) is stored in `localStorage` — no server, no login, no account.

---

## 2. Repository Structure

```
Rust-AI-Learning-Path/
│
├── index.html              # Entry point — full SPA shell
│
├── scripts/                # ES modules, each at most 100 lines
│   ├── app.js              # Entry point: loads data, wires the UI, starts the router
│   ├── router.js           # Hash router + sidebar/dashboard navigation
│   ├── view-*.js           # Dashboard, phase, day, resources and notes views
│   ├── render-*.js         # Lesson page markup (sections, project spec, quiz)
│   ├── content-loader.js   # Fetches content/day-NN.json on demand
│   ├── scheduler.js        # Date-to-day mapping, noon check
│   ├── dates.js            # Pure date helpers
│   ├── storage*.js         # localStorage layer (progress, notes, prefs)
│   ├── ui*.js              # Toasts, navigation helpers, theme toggle, sidebar
│   └── schedule-*.js, search.js, actions.js, progress-ui.js, data.js
│
├── data/
│   ├── syllabus.json       # startDate + 150 days of metadata + PHASES + TECH_CARDS
│   └── resources.json      # The resource library
│
├── content/
│   ├── day-01.json         # Full lesson content for Day 1
│   ├── day-02.json         # ...
│   └── day-150.json        # Full lesson content for Day 150
│
├── tests/                  # node --test + jsdom, 100% coverage
├── tools/check-lines.cjs   # Fails when a code file has more than 100 lines
├── styles/
│   ├── main.css            # CSS variables, reset, layout grid
│   ├── components.css      # Cards, badges, quiz, notes, sidebar
│   └── animations.css      # Keyframes and animation utilities
│
├── assets/
│   └── favicon.svg         # SVG favicon
│
├── launch.sh               # One-click local server + browser launcher
├── launch.log              # Auto-generated server log
└── update_dates.py         # Utility: set startDate in data/syllabus.json
```

---

## 3. Architecture

### Why a local HTTP server is required

The SPA uses native ES Modules (`<script type="module">`). Browsers block ES module imports from `file://` URLs due to CORS restrictions. The app must be served over HTTP — even `localhost` is sufficient.

### Data flow

```
index.html
  └─ scripts/app.js (ES module entry point)
       ├─ data/syllabus.json       ← static lesson metadata (fetched)
       ├─ scripts/scheduler.js     ← date ↔ day-number mapping
       ├─ scripts/storage.js       ← localStorage read/write
       ├─ scripts/ui.js            ← DOM helpers
       └─ scripts/content-loader.js
            └─ content/day-XX.json ← fetched on demand (cached in memory)
```

### Routing

Hash-based SPA routing with no framework:

| URL hash        | View shown             |
|-----------------|------------------------|
| `#/dashboard`   | Dashboard (default)    |
| `#/phase/1`     | Phase 1 day grid       |
| `#/phase/2`     | Phase 2 day grid       |
| `#/phase/3`     | Phase 3 day grid       |
| `#/day/N`       | Full lesson for day N  |
| `#/resources`   | Resource library       |
| `#/notes`       | All notes              |

### Persistence

All state lives in `localStorage` under the prefix `rust_ai_60day_`:

| Key                        | Contents                        |
|----------------------------|---------------------------------|
| `rust_ai_60day_completed`  | Array of completed day numbers  |
| `rust_ai_60day_notes`      | Object: `{dayNum: "text"}`      |
| `rust_ai_60day_quiz_scores`| Object: `{dayNum: {score,...}}` |
| `rust_ai_60day_streak`     | `{current, longest, lastDate}`  |
| `rust_ai_60day_activity`   | Array of last 50 activity events|
| `rust_ai_60day_theme`      | `"dark"` or `"light"`           |
| `rust_ai_60day_obj_checks` | Per-day objective checkbox state|

---

## 4. Curriculum Summary

**Start date:** 2026-07-01 (Wednesday)  
**Schedule:** Monday–Friday only (weekends skipped automatically)  
**Duration:** 60 weekdays ≈ 12 calendar weeks  
**Daily commitment:** ~4 hours  
**Projects:** 25 total across all 4 phases

### Phase 1 — Foundations (Days 1–15)

| Day | Type    | Title                                              |
|-----|---------|----------------------------------------------------|
| 1   | Project | Dev Environment + Docker Setup                     |
| 2   | Lesson  | Rust Ownership, Borrowing & the Borrow Checker     |
| 3   | Lesson  | Rust Structs, Enums, Pattern Matching & Error Handling |
| 4   | Project | CLI Data Analysis Tool with Rust + Polars          |
| 5   | Lesson  | Rust Traits, Generics, Async/Await & Tokio         |
| 6   | Project | Advanced Python — Metaclasses, Decorators & asyncio|
| 7   | Lesson  | FastAPI Deep Dive + Postman API Testing            |
| 8   | Lesson  | Rust Axum REST API + Polars Shared State           |
| 9   | Project | Dockerized Microservices — FastAPI + Axum + Compose|
| 10  | Lesson  | Advanced Python: Type System, Protocols & Pydantic v2 |
| 11  | Project | TensorFlow Fundamentals + Keras Sequential & Functional API |
| 12  | Lesson  | TensorFlow: Custom Training Loops, GradientTape & tf.data |
| 13  | Lesson  | PyTorch Fundamentals: Tensors, Autograd & nn.Module|
| 14  | Project | PyTorch CNN + Custom DataLoaders                   |
| 15  | Lesson  | PyTorch Lightning + Experiment Tracking + MLflow   |

### Phase 2 — AI + Rust for ML (Days 16–28)

| Day | Type    | Title                                              |
|-----|---------|----------------------------------------------------|
| 16  | Project | HuggingFace Deep Dive — Hub, Transformers & Pipelines |
| 17  | Lesson  | HuggingFace Tokenizers: BPE, WordPiece & Rust-Backed Speed |
| 18  | Lesson  | HuggingFace Datasets, PEFT & TRL Ecosystem         |
| 19  | Project | Fine-tune BERT/RoBERTa for Text Classification     |
| 20  | Lesson  | AI Code Reading Lab: Transformer Architecture + Frontier Research |
| 21  | Project | Rust ML with ndarray, linfa & Polars               |
| 22  | Lesson  | HuggingFace Candle: High-Performance Rust Inference|
| 23  | Lesson  | Burn: Deep Learning Framework in Pure Rust         |
| 24  | Project | PyO3 Python Extension in Rust with Polars Interop  |
| 25  | Lesson  | SLMs: Phi-4, Gemma-3, Qwen-3 & DeepSeek Architecture |
| 26  | Project | ML Engineering — Model Serving + Production Patterns |
| 27  | Lesson  | LangChain, LlamaIndex & LiteLLM — The AI Orchestration Stack |
| 28  | Lesson  | Vector Databases Deep Dive: FAISS, Chroma & Pinecone |

### Phase 3 — AI Engineering & GCP (Days 29–40)

| Day | Type    | Title                                              |
|-----|---------|----------------------------------------------------|
| 29  | Project | Multi-Document RAG System with LlamaIndex + LiteLLM|
| 30  | Lesson  | AI Agents: LangGraph State Machines + Tool Use     |
| 31  | Project | AI Agent with Tool Use, Memory & LangGraph         |
| 32  | Lesson  | LLMOps: Monitoring, RAGAS Evaluation & Prompt A/B Testing |
| 33  | Project | Fine-tune SLM with QLoRA + Serve with FastAPI      |
| 34  | Lesson  | Frontier AI Research: MiMo, MiniMax M3, Claude Code & Diffusion LMs |
| 35  | Project | GCP Deep Dive — Vertex AI, BigQuery ML & Cloud Run |
| 36  | Lesson  | DeepSeek V3/V4: MoE, Multi-Latent Attention & Inference Optimization |
| 37  | Lesson  | Rust WebAssembly + Rust for AI Production Systems  |
| 38  | Lesson  | HuggingFace Spaces, Gradio & Full Ecosystem Capstone |
| 39  | Project | Capstone — AI Service with Rust Backend + GCP Deployment |
| 40  | Lesson  | Review, Portfolio Polish, Career Roadmap & What's Next |

---

## 5. Running Locally

### Option A — launch.sh (recommended, one command)

```bash
cd /path/to/Rust-AI-Learning-Path
chmod +x launch.sh
./launch.sh
```

`launch.sh` will:
1. Check if a server is already running on port 8765
2. If not, start `python3 -m http.server 8765` in the background (falls back to `npx serve` if Python is absent)
3. Open `http://localhost:8765` in your default browser (uses `xdg-open` on Linux, `gnome-open`, or `sensible-browser`)
4. Log all activity to `launch.log`

### Option B — Python (manual)

```bash
cd /path/to/Rust-AI-Learning-Path
python3 -m http.server 8765
```

Then open `http://localhost:8765` in any modern browser.

### Option C — Node.js / npx

```bash
cd /path/to/Rust-AI-Learning-Path
npx --yes serve . -p 8765
```

### Option D — VS Code Live Server

1. Install the **Live Server** extension (Ritwick Dey)
2. Right-click `index.html` → **Open with Live Server**
3. Change the port to `8765` in VS Code settings if desired (the app will still work on any port)

### Option E — Ruby

```bash
ruby -run -e httpd . -p 8765
```

### Option F — PHP

```bash
php -S localhost:8765
```

### Verifying the app

After starting the server, navigate to:

```
http://localhost:8765
```

You should see the dark-themed dashboard with the hero section, tech grid, and week calendar. The sidebar shows overall progress (0% on first run) and today's lesson badge.

---

## 6. Automated Daily Launch (cron)

`launch.sh` is designed to be called by cron every weekday at noon so the app opens automatically as a daily reminder.

### Setup

```bash
# Open your crontab
crontab -e

# Add this line (adjust the path):
0 12 * * 1-5 /path/to/Rust-AI-Learning-Path/launch.sh
```

- `0 12` — fires at 12:00 noon
- `* * 1-5` — Monday through Friday only

### What it does at noon

1. Checks if the HTTP server is already running on port 8765 (idempotent)
2. Starts the server if not running
3. Opens the browser to the app
4. Appends a timestamped entry to `launch.log`

The app itself also shows a **noon toast notification** in the browser tab if it is already open at 12:00 on a weekday: `"📚 Noon Digest: Today's lesson — '<title>'"`.

### Checking the log

```bash
tail -f /path/to/Rust-AI-Learning-Path/launch.log
```

---

## 7. Deploying as a Static Site

Because the app is pure HTML + CSS + JS with no build step and no backend, it deploys to any static hosting provider.

### GitHub Pages

```bash
# Push the repo to GitHub, then enable Pages in Settings → Pages
# Source: Deploy from branch → main → / (root)
# Your app will be live at: https://<username>.github.io/<repo-name>/
```

No configuration files needed. GitHub Pages serves all files directly.

### Netlify

1. Drag and drop the project folder onto [netlify.com/drop](https://app.netlify.com/drop)  
   **OR**
2. Connect the GitHub repo → set **Publish directory** to `.` (root) → Deploy

No `netlify.toml` required. Netlify auto-detects the static site.

### Vercel

```bash
npm i -g vercel
cd /path/to/Rust-AI-Learning-Path
vercel
# Follow prompts — select "Other" as framework, root as output directory
```

### Cloudflare Pages

1. Connect GitHub repo in Cloudflare Dashboard → Pages
2. Build command: *(leave blank)*
3. Build output directory: `/` (root)
4. Deploy

### Important note on CORS / module loading

When deployed to any HTTPS host (GitHub Pages, Netlify, etc.), ES modules work natively — no special headers needed. The `file://` restriction only applies to local filesystem access, not served URLs.

---

## 8. Feature Reference

| Feature | How it works |
|---------|-------------|
| **Dashboard** | Shows hero stats, tech card grid, this-week's calendar chips, and recent activity feed |
| **Phase view** | Grid of all lesson/project cards for a phase with completion indicators |
| **Day view** | Full lesson: objectives checklist, theory/project guide, exercises, quiz, notes, prev/next nav |
| **Mark Complete** | Toggles completion state; updates progress bar, streak counter, and activity feed |
| **Learning objectives** | Per-day checkboxes saved in localStorage; collapsible section |
| **Interactive quiz** | Multiple-choice questions with instant feedback and explanation reveal |
| **Notes** | Per-day textarea auto-saved on change; global notes pad; all notes aggregated in Notes view |
| **Search** | Full-text search across all 40 day titles, shortTitles, topics, and descriptions; open with `Ctrl+K` or the 🔍 button |
| **Streak counter** | Counts consecutive days with at least one completion; shows 🔥 count in top bar |
| **Theme toggle** | Dark/light toggle persisted in localStorage; default is dark |
| **Today badge** | Sidebar always shows the current/most-recent lesson with a Go → button |
| **Noon toast** | Browser-side notification at 12:00 on weekdays reminding you of today's lesson |
| **Resource library** | Curated links across Rust, AI, PyTorch, TensorFlow, Blockchain, Quantum, Python — all open in new tabs |
| **Responsive sidebar** | Collapsible on mobile via hamburger button |
| **Content lazy-loading** | `content/day-XX.json` files are fetched on demand and cached in memory for the session |

---

## 9. Customisation

### Changing the start date

Run the helper from the project root (or use the **Change schedule** button in the app, which shows the same command):

```bash
python3 update_dates.py --start 2026-09-01
```

It rewrites `startDate` in `data/syllabus.json`; the app recalculates all 150 lesson dates from it, skipping weekends. Add `--preview` to see the schedule without changing anything.

### Changing the server port

In `launch.sh`:
```bash
PORT=8765   # change to any free port
```

The inline `<script>` in `index.html` that detects `file://` and auto-redirects also uses port 8765 — update it there too if you change the port:
```js
var PORT=8765,
```

### Adding content for a day

Each day's content lives in `content/day-NN.json`. The schema (JSON, so no comments or template strings; HTML goes in plain strings):

```js
{
  day: 5,
  date: "...",           // auto-set from syllabus
  phase: 1,
  week: 2,
  weekday: "...",        // auto-set from syllabus
  type: "lesson",        // "lesson" | "project"
  title: "Full title",
  shortTitle: "Short",
  description: "...",
  topics: ["tag1", "tag2"],
  estimatedTime: "4 hours",
  difficulty: "beginner", // beginner | intermediate | advanced | expert
  techPills: ["rust"],

  objectives: ["Learn X", "Build Y"],   // shown as checkboxes
  theory: `<h3>...</h3><p>...</p>`,     // raw HTML
  project: {                            // only for project days
    num: 3,
    icon: "🏗️",
    title: "Project title",
    requirements: ["req1"],
    deliverables: ["del1"],
    steps: ["step1", "step2"]
  },
  exercises: [
    { title: "Ex 1", description: "...", hint: "Optional hint" }
  ],
  resources: [
    { title: "Rust Book", url: "https://...", type: "official" }
  ],
  quiz: [
    {
      question: "What does ...?",
      options: ["A", "B", "C", "D"],
      answer: 0,               // 0-indexed correct option
      explanation: "Because..."
    }
  ]
}
```

Days without a content file show a "Content Coming Soon" placeholder — the app handles `null` gracefully.

### Resetting all progress

Open your browser's DevTools console and run:

```js
Object.keys(localStorage).filter(k => k.startsWith('rust_ai_90day_')).forEach(k => localStorage.removeItem(k));
location.reload();
```

Or manually clear localStorage keys prefixed with `rust_ai_60day_`.

---

## 10. Troubleshooting

### "ES modules require a local HTTP server" overlay

You opened `index.html` directly from the filesystem (`file://`). The app detected this and is showing the setup overlay. Copy the displayed command, run it in a terminal, then click "Open App".

### Port 8765 already in use

```bash
# Find what's using it
lsof -ti tcp:8765

# Kill it
kill -9 $(lsof -ti tcp:8765)

# Or use a different port
python3 -m http.server 9000
# Then open http://localhost:9000
```

### Content doesn't load for a specific day

The browser console will show a warning like `Content for day 5 not yet available`. This means `content/day-05.json` either doesn't exist or is not valid JSON. Check the file with:

```bash
python3 -m json.tool content/day-05.json > /dev/null
```

### Progress lost after browser update / private mode

`localStorage` is cleared in private/incognito mode when the session ends, and can be cleared by browser updates or user action. To export a backup:

```js
// In DevTools console
copy(JSON.stringify(
  Object.fromEntries(
    Object.keys(localStorage)
      .filter(k => k.startsWith('rust_ai_60day_'))
      .map(k => [k, JSON.parse(localStorage.getItem(k))])
  )
));
```

Paste the copied JSON somewhere safe. To restore:

```js
const backup = { /* paste here */ };
Object.entries(backup).forEach(([k,v]) => localStorage.setItem(k, JSON.stringify(v)));
location.reload();
```

### Theme not persisting

Ensure the browser is not blocking `localStorage` (some privacy extensions do this). Check with:

```js
localStorage.setItem('test', '1');
console.log(localStorage.getItem('test')); // should log "1"
```

### launch.sh: "no browser launcher found"

On headless / server environments, `xdg-open`, `gnome-open`, and `sensible-browser` may all be absent. The server still starts; manually navigate to `http://localhost:8765` from a browser on the same machine or via an SSH tunnel:

```bash
# On remote machine — start server
python3 -m http.server 8765

# On local machine — SSH tunnel
ssh -L 8765:localhost:8765 user@remote-host

# Then open http://localhost:8765 locally
```

---

## Prerequisites Summary

| Requirement | Minimum version | Notes |
|-------------|----------------|-------|
| Any modern browser | Chrome 90+, Firefox 90+, Safari 15+, Edge 90+ | ES2020 modules required |
| Python 3 **or** Node.js | Python 3.6+ / Node 14+ | Only needed to run the local server |
| Bash | Any | Only needed for `launch.sh` |
| Internet connection | Optional | Only needed to open external resource links; the app itself is fully offline-capable once served |

No npm install. No Cargo build. No pip install. No environment variables. No database.
