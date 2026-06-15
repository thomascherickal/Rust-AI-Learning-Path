# 🦀 Rust + AI Learning Path — Agent Project Status
> **For new context windows:** Read this file first. It contains everything you need to continue this project without re-researching what was already done.

---

## 📋 Project Overview

**Repository:** `/home/thomas/Learning/rust-ai-learning`  
**Type:** Single-Page Application (SPA) — 40-day intensive AI Engineering curriculum  
**Stack:** Vanilla HTML + CSS + JavaScript (no build step), served from the repo root  
**Server:** `python3 -m http.server 8765 --directory /home/thomas/Learning/rust-ai-learning`

### Architecture
```
rust-ai-learning/
├── index.html               # SPA entry point — loads all scripts
├── data/
│   └── syllabus.js          # SOURCE OF TRUTH — 40-day course definition
├── content/
│   └── day-01.js … day-40.js   # Per-day lesson content (ES modules)
├── scripts/
│   ├── app.js               # Router, navigation, day loading
│   ├── content-loader.js    # Renders day content into the UI
│   ├── scheduler.js         # Progress tracking
│   └── storage.js           # localStorage persistence
└── styles/                  # CSS files
```

### Content File Format
Every `content/day-XX.js` must export a default object with this shape:
```javascript
export default {
  day: N,  phase: P,  week: W,
  weekday: "Monday",
  type: "lesson" | "project",
  title: "...",  shortTitle: "...",  description: "...",
  topics: [...],  estimatedTime: "4 hours",
  difficulty: "beginner"|"intermediate"|"advanced"|"expert",
  techPills: [...],

  objectives: ["...", "..."],    // 5-6 bullet points

  theory: `<h3>...</h3><pre><code>...</code></pre>...`,  // rich HTML, template literal

  // Optional — only for project days:
  project: {
    icon: "🚀", num: N, title: "...",
    requirements: [...], deliverables: [...], steps: [...]
  },

  resources: [
    { title: "...", url: "https://...", type: "official"|"tutorial"|"video"|"paper"|"tool" }
  ],

  exercises: [
    { title: "...", description: "...", hint: "..." }
  ],

  quiz: [
    { question: "...", options: ["A","B","C","D"], answer: 0, explanation: "..." }
  ]
};
```

---

## 📅 40-Day Curriculum Map

**Schedule:** Monday–Friday only (Sat/Sun off). 4 hours/day. 8 weeks.  
**Phase 1:** Days 1–15 (Weeks 1–3) — Rust Foundations + Python AI Setup  
**Phase 2:** Days 16–28 (Weeks 4–6) — PyTorch, TF, HuggingFace, Rust ML  
**Phase 3:** Days 29–40 (Weeks 6–8) — LLM Orchestration, GCP, LLMOps, Fine-Tuning, Capstone  

| Day | Title | Type | Status |
|-----|-------|------|--------|
| 01 | Dev Environment + Docker Setup | project | ✅ RICH |
| 02 | Rust Ownership, Borrowing & Borrow Checker | lesson | ✅ RICH |
| 03 | Rust Structs, Enums, Pattern Matching & Errors | lesson | ✅ RICH |
| 04 | PROJECT 2: CLI Data Analysis with Polars | project | ⚠️ STUB (70 lines) |
| 05 | Rust Traits, Generics, Async/Await & Tokio | lesson | ✅ RICH |
| 06 | Advanced Rust: Lifetimes, Iterators & Closures | lesson | ✅ RICH |
| 07 | Rust Concurrency: Rayon, Crossbeam & Arc/Mutex | lesson | ✅ RICH |
| 08 | FastAPI Fundamentals & Postman API Testing | lesson | ⚠️ STUB (46 lines) |
| 09 | Advanced Python: Async, Type Hints & Dataclasses | lesson | ✅ RICH |
| 10 | Python Packaging, uv, ruff & CI Pipelines | lesson | ✅ RICH |
| 11 | PROJECT 5: High-Performance Async REST API | project | ⚠️ STUB (67 lines) |
| 12 | Rust Macros: Declarative & Procedural | lesson | ✅ RICH |
| 13 | Rust Testing, Benchmarking & Profiling | lesson | ✅ RICH |
| 14 | PROJECT 6: Dockerized Microservices | project | ⚠️ STUB (67 lines) |
| 15 | Advanced Python: Type System, Protocols & Generics | lesson | ✅ RICH |
| 16 | PyTorch Foundations: Tensors, Autograd & nn.Module | lesson | ✅ RICH (333 lines) |
| 17 | PyTorch Custom Datasets & DataLoaders | lesson | ✅ RICH (284 lines) |
| 18 | HF Tokenizers: BPE, WordPiece & Rust Pipelines | lesson | ⚠️ STUB (45 lines) |
| 19 | PROJECT 8: Deep Dive into HuggingFace Ecosystem | project | ⚠️ STUB (65 lines) |
| 20 | TensorFlow & Keras: Model API & Production Deploy | lesson | ✅ RICH (286 lines) |
| 21 | PyTorch Training Loops, Optimizers & Schedulers | lesson | ✅ RICH (246 lines) |
| 22 | PyTorch Lightning & MLflow Experiment Tracking | lesson | ✅ RICH (179 lines) |
| 23 | Rust ML: ndarray & linfa | lesson | ⚠️ STUB (46 lines) |
| 24 | PROJECT 10: Deep Learning with Burn | project | ⚠️ STUB (66 lines) |
| 25 | PyO3 & Maturin: Rust/Python Interop | lesson | ✅ RICH (210 lines) |
| 26 | PROJECT 11: PyO3 + Polars Rust Extension | project | ⚠️ STUB (67 lines) |
| 27 | Rust WebAssembly with wasm-pack | lesson | ✅ RICH (177 lines) |
| 28 | HuggingFace Candle: Rust Inference Framework | lesson | ⚠️ STUB (45 lines) |
| 29 | PROJECT 12: Candle Inference CLI | project | ⚠️ STUB (67 lines) |
| 30 | LangChain, LlamaIndex & LiteLLM Integration | lesson | ⚠️ STUB (46 lines) |
| 31 | PROJECT 13: Multi-Document RAG System | project | ⚠️ STUB (66 lines) |
| 32 | Vector Databases: FAISS, Chroma & Pinecone | lesson | ⚠️ STUB (46 lines) |
| 33 | AI Agents with LangGraph & Tool Use | lesson | ⚠️ STUB (45 lines) |
| 34 | PROJECT 14: LangGraph Agent with Tools | project | ✅ RICH (267 lines) |
| 35 | GCP Deep Dive: Vertex AI, Cloud Storage & BigQuery | lesson | ⚠️ STUB (46 lines) |
| 36 | PROJECT 15: Deploying Dockerized AI on GCP | project | ⚠️ STUB (66 lines) |
| 37 | LLMOps: Monitoring, RAGAS Evaluation & A/B Testing | lesson | ⚠️ STUB (45 lines) |
| 38 | Fine-Tuning LLMs: LoRA, QLoRA & PEFT | lesson | ⚠️ STUB (45 lines) |
| 39 | PROJECT 16: Capstone — AI Service on GCP/Docker | project | ⚠️ STUB (66 lines) |
| 40 | AI Architecture Review & Career Roadmap | lesson | ⚠️ STUB (45 lines) |

**Legend:** ✅ RICH = full content (100+ lines) | ⚠️ STUB = skeleton only (45-70 lines, needs replacement)

---

## 🔧 Generator Scripts (in `/home/thomas/.gemini/antigravity-ide/scratch/`)

| Script | Purpose | Status |
|--------|---------|--------|
| `gen_phase1.py` | Generates Days 1–15 with full rich content | ✅ Done, ran successfully |
| `gen_phase2_part1.py` | Days 16–19 (PyTorch, Tokenizers, HF) | ✅ Written, NOT YET RUN |
| `gen_phase2_part2.py` | Days 20–23 (TF, Training, Lightning, ndarray) | ✅ Written, NOT YET RUN |
| `gen_phase2_part3.py` | Days 24–28 (Burn, PyO3, Polars Ext, WASM, Candle) | ✅ Written, NOT YET RUN |
| `gen_phase2.py` | Merger — runs all 3 parts in sequence | ✅ Written, NOT YET RUN |
| `generate_curriculum.py` | Earlier attempt — generates only skeleton content | ⚠️ Do NOT run (creates stubs) |

### ⚡ IMMEDIATE NEXT ACTION
**Run `gen_phase2.py` to generate rich Phase 2 content (Days 16–28):**
```bash
cd /home/thomas/.gemini/antigravity-ide/scratch
python3 gen_phase2.py
```
This will overwrite the stub files for days 18, 19, 23, 24, 26, 28 with full rich content.

---

## 📝 Remaining Work — Complete Task List

### TASK 1: Run gen_phase2.py ← DO THIS FIRST
```bash
python3 /home/thomas/.gemini/antigravity-ide/scratch/gen_phase2.py
```
**Fixes stubs for:** Days 18, 19, 23, 24, 26, 28

### TASK 2: Fix Phase 1 Stub Days (need re-generation)
Days 4, 8, 11, 14 were generated by `generate_curriculum.py` as skeletons.
These need full rich content. Use `gen_phase1.py` as a template.
- **Day 04:** PROJECT 2: CLI Data Analysis Tool with Rust + Polars  
- **Day 08:** FastAPI Fundamentals & Postman API Testing  
- **Day 11:** PROJECT 5: High-Performance Async REST API (Rust Axum + Polars)  
- **Day 14:** PROJECT 6: Dockerized Microservices (FastAPI + Axum + Docker Compose)

Write a `gen_phase1_stubs.py` script to regenerate these 4 days richly, following the exact pattern in `gen_phase1.py`.

### TASK 3: Write gen_phase3.py — Generate Phase 3 (Days 29–40)
Days 29–40 are ALL stubs. Create `gen_phase3.py` covering:
- **Day 29:** PROJECT 12: Rust ML Inference Engine with Candle  
- **Day 30:** LangChain, LlamaIndex & LiteLLM Integration  
- **Day 31:** PROJECT 13: Multi-Document RAG System  
- **Day 32:** Vector Databases Deep Dive: FAISS, Chroma & Pinecone  
- **Day 33:** AI Agents with Tool Use (LangGraph & LangChain Agents)  
- **Day 34:** (already RICH — skip)  
- **Day 35:** GCP Deep Dive: Vertex AI, Cloud Storage & BigQuery for ML  
- **Day 36:** PROJECT 15: Deploying Dockerized AI Services on GCP  
- **Day 37:** LLMOps: Monitoring, Evaluation (RAGAS) & A/B Testing  
- **Day 38:** Fine-Tuning LLMs: LoRA, QLoRA & PEFT  
- **Day 39:** PROJECT 16: Capstone — High-Performance AI Service on GCP/Docker  
- **Day 40:** AI Code Reading Lab: Production ML Architecture & Career Review  

Split into parts if needed (keep each under 900 lines): `gen_phase3_part1.py` (days 29-33), `gen_phase3_part2.py` (days 35-40), then a `gen_phase3.py` merger.

### TASK 4: Add Cutting-Edge Research Section
The user requested a section on latest AI research breakthroughs. Add this to Day 40 or create a supplementary "research" content file. Topics to cover:
- **Diffusion Language Models** (MDLM, Plaid — non-autoregressive generation)
- **DeepSeek V3/V4** (Multi-head Latent Attention, Mixture-of-Experts optimisations)
- **MiMo AI** (Math reasoning, chain-of-thought distillation)
- **MiniMax M3** (Hybrid SSM-Transformer, long context efficiency)
- **Claude Code** (Agentic coding, tool use architecture)
- **Latest Transformer optimisations** (Flash Attention 3, Ring Attention, GQA)

### TASK 5: Verify All 40 Files Load Correctly in Browser
After all content is generated:
1. Start the dev server: `python3 -m http.server 8765 --directory /home/thomas/Learning/rust-ai-learning`
2. Open `http://localhost:8765`
3. Click through each day (especially verify 4, 8, 11, 14, 18, 19, 23, 24, 26, 28, 29–40)
4. Confirm theory HTML renders, resources links are clickable, quiz works
5. Check the browser console for any JS import errors

### TASK 6: Update syllabus.js if Needed
File: `/home/thomas/Learning/rust-ai-learning/data/syllabus.js`
Ensure all 40 days have correct metadata (phase, week, title) matching the generated content files.

---

## 🚨 Critical Rules for Content Generation

1. **Pattern:** Copy the pattern from `gen_phase1.py` exactly. Use `write_day()` with `build_resources()`, `build_objectives()`, `build_exercises()`, `build_quiz()`, `build_project()` helpers.

2. **Theory HTML:** Write rich HTML with:
   - `<h3>` headings for sections
   - `<pre><code class="language-rust">` or `language-python` for code blocks
   - `<div class="info-box tip">` or `important` or `warning` for callouts
   - `<table class="comparison-table">` for comparisons
   - Use `&lt;` `&gt;` `&amp;` for `< > &` inside code blocks

3. **Backtick escaping:** The `write_day()` function automatically runs `theory.replace("`", "\\`")` — so don't manually escape backticks in Python strings. DO NOT put backtick-dollar `\`${` patterns in theory without escaping.

4. **4 hours per day:** `estimatedTime` is always `"4 hours"`.

5. **Live links only:** All resources must have real, working URLs (docs.rs, pytorch.org, huggingface.co, etc.). No paywalled books or inaccessible papers.

6. **Quiz format:** Each quiz item is a 4-tuple: `("question", ["A","B","C","D"], correct_index, "explanation")`.

7. **Exercise format:** Each exercise is a 3-tuple: `("title", "description", "hint")`.

8. **Overwrite:** Always use `Overwrite=true` when writing day files (they already exist as stubs).

---

## 📊 Progress Snapshot

```
Phase 1 (Days 1–15):   10/15 RICH  ← 4 stubs need fixing (days 4, 8, 11, 14)
Phase 2 (Days 16–28):   8/13 RICH  ← 5 stubs need gen_phase2.py run
Phase 3 (Days 29–40):   1/12 RICH  ← 11 stubs need gen_phase3.py written + run
TOTAL:                  19/40 RICH  ← 21 days still need full content
```

---

## 🗂️ Key File Locations

| What | Where |
|------|-------|
| Content files | `/home/thomas/Learning/rust-ai-learning/content/day-XX.js` |
| Syllabus data | `/home/thomas/Learning/rust-ai-learning/data/syllabus.js` |
| SPA entry | `/home/thomas/Learning/rust-ai-learning/index.html` |
| Router/loader | `/home/thomas/Learning/rust-ai-learning/scripts/app.js` |
| Gen scripts | `/home/thomas/.gemini/antigravity-ide/scratch/gen_phase*.py` |
| Project root | `/home/thomas/Learning/rust-ai-learning/` |
| GitHub repo | `thomascherickal/Rust-AI-Learning-Path` |

---

## 💡 How Content Loading Works

`app.js` dynamically imports `content/day-XX.js` via:
```javascript
const mod = await import(`./content/day-${padded}.js`);
const dayData = mod.default;
```
`content-loader.js` then renders `dayData.theory` as innerHTML, generates quiz cards, resources list, etc.

**If a day file is malformed JS, the entire day will fail to load with a console error.** Always validate that the generated files end with `};` and have no unclosed template literals.

---

*Last updated by Antigravity agent — 2026-06-15*
