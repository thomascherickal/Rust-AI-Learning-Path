export default {
  day: 60, date: "2026-08-28", phase: 3, week: 12, weekday: "Friday",
  type: "lesson", title: "Review, Portfolio Polish & Career Roadmap",
  shortTitle: "Career Roadmap", difficulty: "beginner",
  estimatedTime: "2 hours", techPills: ["rust", "python", "ai", "blockchain", "quantum"],
  topics: ["portfolio", "career", "interview-prep", "open-source", "next-steps", "roadmap"],
  description: "You did it. 60 days, 24 projects, 7 technology stacks. Review everything you've built, polish your portfolio, and map out what comes next.",

  objectives: [
    "Audit all 24 projects and identify which 3–5 are showcase-worthy",
    "Write compelling project descriptions for your GitHub README and resume",
    "Know the top interview topics from each of the 7 technology domains",
    "Map a 6-month roadmap for deepening in your highest-priority area",
    "Identify 3 open-source projects to contribute to for visibility",
    "Plan your next immediate step — what do you build first after today?"
  ],

  theory: `
<h3>What You've Actually Built Over 60 Days</h3>
<pre><code class="language-text">PHASE 1 — Foundations (Days 1–20)
  PROJECT 1:  Complete Dev Environment Setup
  PROJECT 2:  CLI Todo App in Rust (clap, serde, json, file-io)
  PROJECT 3:  Robust Error Handling System (thiserror, anyhow)
  PROJECT 4:  Multithreaded Web Scraper (reqwest, tokio)
  PROJECT 5:  Async REST API Server with Axum
  PROJECT 6:  Async Data Pipeline with asyncio
  PROJECT 7:  TensorFlow Foundations (ResNet on CIFAR-10)
  PROJECT 8:  CNN on CIFAR-10 with TensorFlow

PHASE 2 — AI + PyTorch (Days 21–40)
  PROJECT 9:  PyTorch Fundamentals + autograd
  PROJECT 10: Fine-tune BERT for Text Classification
  PROJECT 11: RAG System with LangChain + FAISS
  PROJECT 12: AI Agent with Tool Use (LangGraph)
  PROJECT 13: Rust ML Inference Engine (candle)
  PROJECT 14: Python Extension in Rust with PyO3
  PROJECT 15: LLM Evaluation Suite with RAGAS
  PROJECT 16: Fine-tune Mistral 7B with QLoRA

PHASE 3 — Blockchain + Quantum (Days 41–60)
  PROJECT 17: Rust Blockchain Fundamentals (SHA-256, Merkle)
  PROJECT 18: Solana SPL Token Program (Anchor, devnet)
  PROJECT 19: Quantum Computing Basics (Qiskit circuits)
  PROJECT 20: Quantum ML with PennyLane (VQC classifier)
  PROJECT 21: Distributed AI System (Ray Train/Serve/Tune)
  PROJECT 22: Full-Stack AI App (Rust + PyTorch + Frontend)
  PROJECT 23: Custom CUDA Kernel with Triton (tiled GEMM)
  PROJECT 24: Capstone — AI Service with Blockchain Logging
</code></pre>

<h3>Picking Your Showcase Projects</h3>
<p>Not all 24 projects are equal. Employers care about projects that are:</p>
<ul style="margin:1rem 0 1rem 1.5rem">
  <li><strong>Rare</strong> — few people have done it (P14 PyO3 extension, P23 Triton kernel, P24 Capstone)</li>
  <li><strong>End-to-end</strong> — not just a notebook (P22 full-stack, P24 capstone, P11 RAG system)</li>
  <li><strong>Measurable</strong> — has a number (50x speedup, 87% accuracy, &lt;10ms latency)</li>
  <li><strong>Deployed</strong> — runs somewhere real, even on localhost with a demo video</li>
</ul>

<h3>GitHub README Formula (per project)</h3>
<pre><code class="language-markdown"># Project Name — 8-word hook

&gt; One sentence: what it does and why it matters.

## What It Does
- Bullet 1: concrete capability
- Bullet 2: concrete capability
- Bullet 3: measurable result (e.g., "50x faster than pure Python")

## Tech Stack
Rust · PyTorch · Axum · TorchScript · SHA-256

## Quick Start
\`\`\`bash
cargo build --release
./target/release/capstone
# Open http://localhost:3000
\`\`\`

## Architecture
[one ASCII diagram or Mermaid chart]

## Results
| Metric | Value |
|---|---|
| p50 latency | 8ms |
| p99 latency | 23ms |
| Val accuracy | 87.4% |
</code></pre>

<h3>Domain-Specific Interview Topics</h3>
<pre><code class="language-text">🦀 RUST (Systems / Backend roles)
  • Ownership vs. borrowing — when does the borrow checker force a design change?
  • Send + Sync: what makes a type thread-safe in Rust?
  • async/await under the hood — what is a Future? What does the executor do?
  • When would you use Arc&lt;Mutex&gt; vs. channels?
  • Zero-cost abstractions — explain monomorphization vs dynamic dispatch trade-offs

🤖 AI ENGINEERING
  • RAG vs. fine-tuning — when to use each?
  • Describe the LangGraph agent loop (plan → act → observe → plan)
  • What is training-serving skew and how do you detect it?
  • How does RAGAS evaluate RAG quality? What does faithfulness measure?
  • Name 3 LLM failure modes and how you'd mitigate each

🔥 PYTORCH / ML
  • Explain autograd and the computation graph
  • What does torch.compile do? What is a graph break?
  • LoRA: how does it reduce trainable parameters while preserving quality?
  • Describe the Flash Attention algorithm in 3 sentences
  • Given a model that trains fast but doesn't converge — what do you check?

🧠 TENSORFLOW
  • tf.data vs. PyTorch DataLoader: key architectural difference?
  • When would you use GradientTape vs model.fit?
  • What is TFX and when do you need it?

⛓️ BLOCKCHAIN / SOLANA
  • Explain Solana's account model: what is a PDA?
  • What's the difference between a program and an account in Solana?
  • Why does Anchor exist? What does it add over raw Solana SDK?

⚛️ QUANTUM
  • What does a Hadamard gate do? Why is it the first gate in most circuits?
  • Explain Grover's algorithm speedup in plain English
  • What is the parameter-shift rule and why does it matter for QML?
  • Name one practical quantum advantage that exists today (not just theoretical)
</code></pre>

<h3>6-Month Depth Roadmaps</h3>
<pre><code class="language-text">Path A — AI Infrastructure Engineer
  Month 1: Master triton + torch.compile (GPU kernel writing)
  Month 2: vLLM internals — PagedAttention, continuous batching
  Month 3: Build a production model server (Triton Inference Server)
  Month 4: Distributed training (FSDP, DeepSpeed, Megatron)
  Month 5: MLOps platform (Kubeflow or Vertex AI)
  Month 6: Contribute to vLLM or SGLang open source

Path B — Rust Systems / WebAssembly Engineer
  Month 1: The Rustonomicon — unsafe Rust, raw pointers, FFI
  Month 2: Embedded Rust (no_std, microcontroller targets)
  Month 3: Tokio internals — write your own runtime
  Month 4: WebAssembly with Rust (wasm-bindgen, Leptos frontend)
  Month 5: Network programming (TCP, QUIC with quinn crate)
  Month 6: Contribute to Tokio or axum

Path C — AI Engineer (Products)
  Month 1: LangGraph deep dive — production agent patterns
  Month 2: Multimodal LLMs (vision + text, Claude/GPT-4V API)
  Month 3: Production RAG at scale (Weaviate, hybrid search)
  Month 4: Evaluation infrastructure (LLM judges, evals.json)
  Month 5: AI safety techniques (Constitutional AI, red-teaming)
  Month 6: Build and launch a real AI product (ship it!)

Path D — Blockchain / DeFi Engineer
  Month 1: Solana program development deep dive (Anchor v2)
  Month 2: DeFi protocols — AMMs, lending, liquidations
  Month 3: Cross-program invocations, composability
  Month 4: Substrate pallets and Polkadot parachains
  Month 5: Smart contract security and auditing
  Month 6: Contribute to Solana ecosystem or Substrate
</code></pre>

<h3>Open Source Contribution Targets</h3>
<pre><code class="language-text">HIGH IMPACT, ACCESSIBLE
  candle (HuggingFace Rust ML)    → Add a model architecture or a new example
  burn (pure-Rust deep learning)  → Implement a missing layer or optimizer
  axum                             → Documentation improvements or small bug fixes

HIGH VISIBILITY
  LangChain / LangGraph            → Add integrations, fix issues, write examples
  vLLM                             → Performance improvements, model support
  Qiskit                           → Quantum algorithm examples, documentation

SPECIALTY
  Anchor (Solana)                  → Test framework improvements
  PennyLane                        → Add a new quantum gate or optimizer
  RAGAS                            → New evaluation metrics
</code></pre>
  `,

  exercises: [
    {
      title: "Portfolio Audit",
      description: "Score each of your 24 projects on a 3-point rubric: (1) Does it have a working demo? (2) Does it have a measurable result (accuracy %, speedup, latency)? (3) Is it something unusual that most engineers haven't built? Projects that score 3/3 are your top showcases. Pick your top 3, write a proper README for each using the formula above, and record a 2-minute screen recording of each running.",
      hint: "You don't need a cloud deployment — a local demo with a screen recording is sufficient. Loom, OBS, or even QuickTime works. Upload to YouTube unlisted and link from your README."
    },
    {
      title: "Write Your Learning Story",
      description: "Write a 400-word narrative (for LinkedIn, your blog, or a cover letter) that tells the story of your 60-day journey. Structure: (1) What drove you to start, (2) the hardest thing you learned and how you overcame it, (3) one project you're most proud of and what you specifically built, (4) where you're going next. This is the story that gets you interviews — technical skills open the door, narrative closes it.",
      hint: "Avoid generic phrases ('I learned a lot', 'it was challenging'). Be specific: 'I spent 6 hours debugging a Rust lifetime error in my PyO3 extension — the fix was a single PhantomData annotation, but the insight it gave me about how Python and Rust manage memory across the FFI boundary was worth every minute.'"
    }
  ],

  resources: [
    { title: "Awesome Rust (curated list)", url: "https://github.com/rust-unofficial/awesome-rust", type: "article" },
    { title: "Hugging Face candle (Rust ML)", url: "https://github.com/huggingface/candle", type: "official" },
    { title: "The Pragmatic Programmer (Book)", url: "https://pragprog.com/titles/tpp20/the-pragmatic-programmer-20th-anniversary-edition/", type: "book" },
    { title: "System Design Interview Vol 2 (Book)", url: "https://www.amazon.com/System-Design-Interview-Insiders-Guide/dp/1736049119", type: "book" },
    { title: "Patrick Loeber — PyTorch YouTube", url: "https://www.youtube.com/@patloeber", type: "video" },
    { title: "Jon Gjengset — Rust Advanced Streams", url: "https://www.youtube.com/@jonhoo", type: "video" },
    { title: "vLLM — Production LLM Serving", url: "https://github.com/vllm-project/vllm", type: "official" }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Auto-resume generator from project data
from anthropic import Anthropic

client = Anthropic()

PROJECTS = [
    {"name": "Capstone AI Service", "tech": "Rust, PyTorch, SHA-256", "metric": "8ms p50 latency, 87% SST-2 accuracy"},
    {"name": "Triton GEMM Kernel", "tech": "Triton, CUDA, PyTorch", "metric": "92% of cuBLAS performance on 2048×2048"},
    {"name": "PyO3 Python Extension", "tech": "Rust, PyO3, maturin", "metric": "50x speedup over NumPy baseline"},
    {"name": "RAG System", "tech": "LangChain, FAISS, OpenAI", "metric": "0.87 faithfulness on RAGAS eval"},
]

def generate_bullet(project: dict) -&gt; str:
    msg = client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=150,
        messages=[{"role": "user", "content": (
            f"Write ONE resume bullet point for this project: {project}. "
            "Format: strong action verb + what + measurable result. Max 25 words. No fluff."
        )}]
    )
    return msg.content[0].text.strip()

for p in PROJECTS:
    print(f"• {generate_bullet(p)}")
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Resume Generator:</strong>
  <ol>
    <li>This makes 4 sequential API calls — what's the total latency? How would you parallelize with asyncio.gather or concurrent.futures?</li>
    <li>The prompt asks for "max 25 words" — the model often ignores soft constraints. What prompt engineering technique would make this more reliable?</li>
    <li>claude-haiku-4-5-20251001 is used for cost — but resume bullets are high-stakes. When would you trade up to claude-sonnet-4-6 or claude-opus-4-8 here?</li>
    <li>This generates bullets from structured data you already have. What value does AI add here vs. writing the bullets yourself? When is AI generation genuinely better than a template?</li>
  </ol>
</div>
  `,

  quiz: [{
    question: "After 60 days of intensive learning across 7 technology stacks, what is the single most important thing to do in the next 48 hours?",
    options: [
      "Start learning a new technology stack immediately — never stop expanding",
      "Ship something. Pick your best project, record a 2-minute demo, write a proper README with a measurable result, and push it to GitHub. The compounding value of a public portfolio entry is far greater than another week of studying. Learning without shipping is a sunk cost. The 60 days gave you the skills — the next 48 hours is when you make them visible.",
      "Take a complete break and rest for a week before planning next steps",
      "Memorize all the quiz answers in case of interviews"
    ],
    answer: 1,
    explanation: "The gap between 'I learned this' and 'I shipped this' is where most developers get stuck. Skills without artefacts are invisible to employers, collaborators, and future you. A single well-documented GitHub project with a working demo, a clear README, and one measurable result does more for your career than all the certificates in the world. The 60-day curriculum built the foundation — now build the evidence. Ship the capstone project today, then commit to shipping one thing per month that someone else can use, run, or read."
  }]
};
