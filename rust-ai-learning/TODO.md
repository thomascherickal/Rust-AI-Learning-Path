# Remaining Tasks — Ordered Checklist

> **Quick reference for any agent continuing this project.**
> Full details in `AGENT_STATUS.md` and `AGENT_TASKS.html`.

## Run Order

### [ ] 1. Run gen_phase2.py (IMMEDIATE)
```bash
python3 /home/thomas/.gemini/antigravity-ide/scratch/gen_phase2.py
```
Fixes stubs: days 18, 19, 23, 24, 26, 28

---

### [ ] 2. Write & run gen_phase1_stubs.py
Fix 4 Phase 1 skeleton days (4, 8, 11, 14). Pattern: copy from gen_phase1.py.
```bash
python3 /home/thomas/.gemini/antigravity-ide/scratch/gen_phase1_stubs.py
```

---

### [ ] 3. Write gen_phase3_part1.py → Days 29–33
- Day 29: PROJECT 12: Candle Inference CLI (Rust, GGUF, quantization)
- Day 30: LangChain + LlamaIndex + LiteLLM Integration
- Day 31: PROJECT 13: Multi-Document RAG System
- Day 32: Vector Databases: FAISS, Chroma, Pinecone
- Day 33: AI Agents with LangGraph + Tool Use

### [ ] 4. Write gen_phase3_part2.py → Days 35–40
- Day 35: GCP Deep Dive (Vertex AI, BigQuery ML, Cloud Storage)
- Day 36: PROJECT 15: Deploy Dockerized AI on GCP Cloud Run
- Day 37: LLMOps — RAGAS Evaluation, Monitoring, A/B Testing
- Day 38: Fine-Tuning LLMs — LoRA, QLoRA, PEFT, TRL
- Day 39: PROJECT 16: Capstone — Full AI Service on GCP
- Day 40: Architecture Review + Cutting-Edge Research + Career Roadmap
  - Research topics: DeepSeek V3/V4, MiMo, MiniMax M3, Diffusion LMs, Claude Code, Flash Attn 3

**Note: Day 34 is already RICH — do NOT overwrite it.**

### [ ] 5. Write gen_phase3.py (merger)
Calls gen_phase3_part1.py and gen_phase3_part2.py in sequence. Same pattern as gen_phase2.py.
```bash
python3 /home/thomas/.gemini/antigravity-ide/scratch/gen_phase3.py
```

---

### [ ] 6. Browser validation
```bash
python3 -m http.server 8765 --directory /home/thomas/Learning/rust-ai-learning
```
Open http://localhost:8765 — click every day, check console for errors.

---

### [ ] 7. Update syllabus.js if needed
File: `/home/thomas/Learning/rust-ai-learning/data/syllabus.js`
Ensure all 40 days have correct phase/week/title metadata.

---

## Status at time of writing (2026-06-15)

| Phase | RICH | STUB | Notes |
|-------|------|------|-------|
| 1 (days 1-15) | 11 | 4 | Days 4,8,11,14 are stubs |
| 2 (days 16-28) | 8 | 5 | Run gen_phase2.py to fix |
| 3 (days 29-40) | 1 | 11 | gen_phase3.py not written yet |
| **Total** | **20** | **20** | |

## Critical File Paths

| File | Path |
|------|------|
| Content directory | `/home/thomas/Learning/rust-ai-learning/content/` |
| Syllabus | `/home/thomas/Learning/rust-ai-learning/data/syllabus.js` |
| Gen scripts | `/home/thomas/.gemini/antigravity-ide/scratch/` |
| Full status | `/home/thomas/Learning/rust-ai-learning/AGENT_STATUS.md` |
| Task board (HTML) | `/home/thomas/Learning/rust-ai-learning/AGENT_TASKS.html` |
