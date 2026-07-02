// ═══════════════════════════════════════════════════════════════
// DAY 60 — LESSON: Course Capstone: 60-Day Review, Portfolio Polish & Career Roadmap
// Phase 4, Week 12 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 60, phase: 4, week: 12,
  weekday: "Friday",
  type: "lesson",
  title: "Course Capstone: 60-Day Review, Portfolio Polish & Career Roadmap",
  shortTitle: "Capstone & Roadmap",
  description: "Celebrate completing the 60-day journey! Review all 25 projects, polish your GitHub portfolio, prepare for senior AI/ML engineering interviews, and chart your path forward into research, principal engineering, and the open-source Rust AI community.",
  topics: ["portfolio-review", "career-roadmap", "open-source-contributions", "interview-prep", "community", "next-steps"],
  estimatedTime: "4 hours",
  difficulty: "beginner",
  techPills: ["rust", "python", "ai", "gcp", "docker"],

  objectives: [
    "Appreciate the complete scope of what you have built across 60 days: 25 production-grade projects spanning the full AI engineering stack",
    "Structure each project's GitHub README using the Problem → Approach → Result → Metrics format that hiring managers respond to",
    "Prepare for AI/ML system design interviews using structured frameworks and practise articulating trade-offs",
    "Understand the three AI engineering career archetypes and identify which aligns with your goals and existing strengths",
    "Know the salary landscape for AI/ML engineering roles in 2025-2026 and develop a negotiation strategy",
    "Build a 90-day post-course learning plan targeting your specific next role with concrete resources and milestones",
    "Identify which open source projects to contribute to and how to make your first meaningful contribution"
  ],

  theory: `<h3>You Made It. Here Is What You Built.</h3>
<p>Sixty days ago you started this course. Today you have completed it — not just as a certificate, but as a practitioner who has built real systems. The table below lists every project, its core technology, and the production engineering skill it demonstrates. When a hiring manager asks "have you built X?", look at this table. The answer is almost certainly yes.</p>

<table class="comparison-table">
  <tr><th>Phase</th><th>Project</th><th>Core Tech</th><th>Skill Demonstrated</th></tr>
  <tr><td>1</td><td>P1: Rust CLI Tool</td><td>Rust, clap</td><td>Systems programming, ownership model</td></tr>
  <tr><td>1</td><td>P2: Data Processor</td><td>Rust, serde, rayon</td><td>Parallel data processing, zero-copy I/O</td></tr>
  <tr><td>1</td><td>P3: REST API Server</td><td>Rust, Axum, SQLx</td><td>Async web serving, database integration</td></tr>
  <tr><td>1</td><td>P4: Concurrent System</td><td>Rust, tokio, channels</td><td>Async concurrency, message passing</td></tr>
  <tr><td>1</td><td>P5: WebAssembly Module</td><td>Rust, wasm-pack</td><td>Cross-platform compilation, browser AI</td></tr>
  <tr><td>2</td><td>P6: Tokeniser</td><td>Rust, HuggingFace tokenizers</td><td>NLP preprocessing at throughput</td></tr>
  <tr><td>2</td><td>P7: Embedding Service</td><td>Rust, Candle, ONNX</td><td>Transformer inference, vector math</td></tr>
  <tr><td>2</td><td>P8: RAG Pipeline</td><td>Python, ChromaDB, OpenAI</td><td>Retrieval-augmented generation</td></tr>
  <tr><td>2</td><td>P9: Fine-Tuning Pipeline</td><td>Python, LoRA, PEFT</td><td>Efficient model adaptation</td></tr>
  <tr><td>2</td><td>P10: LLM Agent</td><td>Python, LangChain, tools</td><td>Agentic AI, tool use, planning</td></tr>
  <tr><td>2</td><td>P11: Multimodal App</td><td>Python, vision models</td><td>Image + text AI integration</td></tr>
  <tr><td>2</td><td>P12: Evaluation Framework</td><td>Python, RAGAS, Evidently</td><td>Systematic LLM evaluation</td></tr>
  <tr><td>3</td><td>P13: ML Pipeline (sklearn)</td><td>Python, sklearn, MLflow</td><td>End-to-end supervised ML</td></tr>
  <tr><td>3</td><td>P14: Feature Engineering</td><td>Python, pandas, Feast</td><td>Feature pipelines, training/serving parity</td></tr>
  <tr><td>3</td><td>P15: Deep Learning Model</td><td>Python, PyTorch</td><td>Neural network training, custom architecture</td></tr>
  <tr><td>3</td><td>P16: Time Series Forecasting</td><td>Python, statsmodels, Prophet</td><td>Temporal modelling, seasonality</td></tr>
  <tr><td>3</td><td>P17: Recommendation System</td><td>Python, collaborative filtering</td><td>Implicit feedback, matrix factorisation</td></tr>
  <tr><td>3</td><td>P18: Computer Vision Pipeline</td><td>Python, torchvision, ONNX</td><td>Image classification, model export</td></tr>
  <tr><td>3</td><td>P19: ML CI/CD Pipeline</td><td>GitHub Actions, Docker, GCP</td><td>Automated model validation and deployment</td></tr>
  <tr><td>3</td><td>P20: DataOps Pipeline</td><td>Airflow, dbt, Great Expectations</td><td>Data quality gates, pipeline orchestration</td></tr>
  <tr><td>4</td><td>P21: Monitoring Dashboard</td><td>Evidently, Prometheus, Grafana</td><td>ML model drift detection and alerting</td></tr>
  <tr><td>4</td><td>P22: Security Audit</td><td>Trivy, Semgrep, Falco</td><td>Container security, DevSecOps</td></tr>
  <tr><td>4</td><td>P23: System Design Portfolio</td><td>Architecture diagrams, trade-off analysis</td><td>Staff-level design communication</td></tr>
  <tr><td>4</td><td>P24: ML Patterns Implementation</td><td>Feast, MLflow, FastAPI</td><td>Feature store + registry + serving patterns</td></tr>
  <tr><td>4</td><td>P25: Production AI Application</td><td>LiteLLM, Langfuse, Presidio</td><td>Multi-pattern AI system with full observability</td></tr>
</table>

<h3>Portfolio Presentation: The Problem → Approach → Result → Metrics Formula</h3>
<p>Most developers write GitHub READMEs that describe what they built. Hiring managers want to know why, how, and with what measurable outcome. The PARM formula — Problem, Approach, Result, Metrics — mirrors how engineers present work in promotion documents and staff design reviews. Structuring every project this way makes your portfolio stand out.</p>

<p>Example for Project 19 (ML CI/CD Pipeline):</p>
<ul>
  <li><strong>Problem</strong>: "Manual ML model deployments took 4 hours, had no automated quality gates, and resulted in two silent accuracy regressions in production in Q3."</li>
  <li><strong>Approach</strong>: "Built a 5-stage GitHub Actions pipeline (lint → test → model-validate → build → deploy) with a statistical accuracy gate blocking any model below 85% accuracy on the held-out test set. Used multi-stage Docker builds and Workload Identity Federation for keyless GCP auth."</li>
  <li><strong>Result</strong>: "Deployment time reduced from 4 hours to 22 minutes. Two model regressions caught automatically in staging before reaching production. Zero production incidents in the following 60 days."</li>
  <li><strong>Metrics</strong>: "P95 CI pipeline duration: 18 minutes. Docker image size: 280MB (from 1.8GB). Model validation gate: 85% accuracy threshold, tested on 200-sample held-out set."</li>
</ul>

<h3>Portfolio Website with GitHub Pages</h3>
<p>A portfolio website makes your work discoverable to recruiters and hiring managers who will not clone repositories. GitHub Pages with a static site (even a single index.html) is sufficient. Each project gets a 500-word case study with: (1) a one-paragraph executive summary, (2) an architecture diagram (use excalidraw.com or draw.io and export as SVG), (3) a code snippet showing the most interesting technical challenge you solved, (4) lessons learned (what you would do differently), and (5) links to the repository, demo video (Loom is free), and any live deployments.</p>
<p>The case study format matters more than aesthetics. A plain-text case study with strong technical depth beats a beautiful portfolio with shallow project descriptions every time.</p>

<h3>Interview Preparation: AI/ML Engineering Roles</h3>
<p><strong>System Design Interviews</strong>: Use the RESHADED framework from Day 43. For AI/ML system design questions, extend it with two additional steps: (M) Model Selection — justify why you chose this model architecture, what alternatives you considered, and the trade-offs; and (E) Evaluation — how will you measure if the system is working? What are the offline and online metrics? Always design for observability from the start, not as an afterthought.</p>

<p>Common AI system design questions and key talking points:</p>
<ul>
  <li><strong>"Design a recommendation system for Netflix"</strong>: cover two-tower architecture, offline training with Spark, online serving with ANN index (ScaNN/Faiss), feature store for user embeddings, A/B testing for algorithm evaluation, feedback loops and how to handle them</li>
  <li><strong>"Design a fraud detection system"</strong>: real-time feature computation from transaction stream (Kafka → Feast), two-phase prediction (fast rule-based → slow ML), shadow mode for new model evaluation, concept drift detection</li>
  <li><strong>"Design a RAG chatbot for enterprise documents"</strong>: document ingestion pipeline, chunking strategies, embedding model choice, vector DB (ChromaDB → Pinecone at scale), query rewriting, HyDE, re-ranking, guardrails, response evaluation with RAGAS</li>
</ul>

<p><strong>ML Concept Questions</strong>: "Explain RAG" — retrieval augments the LLM's context with relevant documents, reducing hallucination on knowledge-intensive tasks without the cost of full fine-tuning. "When to fine-tune vs RAG?" — fine-tune when you need to change the model's behaviour (style, format, domain reasoning); use RAG when you need to update knowledge without changing behaviour. "When to fine-tune vs prompt engineering?" — prompt engineering first (fastest iteration), then few-shot examples, then RAG, then fine-tune as a last resort (slowest, most expensive, most powerful).</p>

<p><strong>Rust Questions</strong>: "Explain Rust ownership" — each value has exactly one owner; when the owner goes out of scope, the value is dropped. "Explain lifetimes" — lifetime annotations tell the compiler that a reference cannot outlive the data it points to. Use a concrete example: a function returning a reference to a String owned by the function would not compile, because the String is dropped when the function returns. "When would you choose Rust over Python for ML?" — inference server at high throughput, tokenisation, data pipeline CLI, any latency-critical path without GIL constraints.</p>

<h3>Company Types and What They Look For</h3>
<table class="comparison-table">
  <tr><th>Company Type</th><th>Examples</th><th>What They Value</th><th>Your Strongest Signal</th></tr>
  <tr><td>AI Labs</td><td>Anthropic, OpenAI, DeepMind</td><td>Research + engineering hybrid, publications, deep model knowledge</td><td>P9 (fine-tuning), P12 (evaluation framework), P25 (AI patterns)</td></tr>
  <tr><td>Big Tech</td><td>Google, Meta, Microsoft, Amazon</td><td>Scale, ML infrastructure, distributed systems, LLMOps</td><td>P19 (CI/CD), P20 (DataOps), P21 (monitoring), Rust serving</td></tr>
  <tr><td>AI Startups</td><td>Cohere, Mistral, AI-first SaaS</td><td>Breadth, speed, product sense, full-stack AI capability</td><td>P8 (RAG), P10 (agent), P25 (production AI app), Rust bonus</td></tr>
  <tr><td>Enterprise</td><td>Consulting, Finance, Healthcare AI</td><td>MLOps maturity, compliance, security, stakeholder communication</td><td>P22 (DevSecOps), P20 (DataOps), P23 (system design), governance work</td></tr>
</table>

<h3>Salary Landscape 2025-2026 and Negotiation</h3>
<p>AI/ML engineering compensation has increased significantly over 2024-2026 due to supply/demand imbalance. Approximate total compensation (base + equity + bonus) for US-based roles:</p>
<ul>
  <li><strong>ML Engineer L3/L4</strong> (0-4 years experience): $150k-$220k TC at Big Tech; $120k-$180k at startups</li>
  <li><strong>AI Engineer</strong> (LLM/product focus, 2-5 years): $160k-$280k TC; demand exceeds supply significantly</li>
  <li><strong>Senior ML Engineer L5</strong> (5+ years): $250k-$380k TC at Big Tech; $180k-$280k at startups (+ meaningful equity)</li>
  <li><strong>Staff/Principal ML Engineer L6+</strong>: $380k-$600k TC; requires demonstrated system-level impact</li>
</ul>
<p>Negotiation fundamentals: never accept the first offer; get competing offers (even one competing offer shifts leverage dramatically); negotiate total compensation, not just base (equity vesting schedule, signing bonus, target bonus percentage all matter); use sites like levels.fyi for calibration; the 60-day course you just completed gives you concrete portfolio signals that justify higher offers — reference specific projects and metrics.</p>

<h3>Community and Continuous Learning</h3>
<p>The AI engineering field evolves faster than any course can track. Staying current requires active community participation:</p>
<ul>
  <li><strong>Join</strong>: MLOps Community Slack (mlops.community), Rust Users Forum (users.rust-lang.org), HuggingFace Discord, LangChain Discord, Weights and Biases Slack</li>
  <li><strong>Read weekly</strong>: Chip Huyen's blog (huyenchip.com), Sebastian Raschka's newsletter (magazine.sebastianraschka.com), The Batch by Andrew Ng (deeplearning.ai/the-batch), Andrej Karpathy's Twitter/X for model intuitions</li>
  <li><strong>Papers to read next</strong>: "Attention Is All You Need" (transformer architecture), "LoRA: Low-Rank Adaptation" (efficient fine-tuning), "RLHF" (Ouyang et al.), "Constitutional AI" (Anthropic), "Retrieval-Augmented Generation" (Lewis et al.)</li>
</ul>

<h3>What to Learn Next: Your 90-Day Roadmap</h3>
<p>Based on the three career archetypes, here are the highest-value skills to add immediately after this course:</p>
<ul>
  <li><strong>Distributed Training</strong> (for AI Labs / Big Tech): PyTorch FSDP (Fully Sharded Data Parallel), DeepSpeed ZeRO-3, Megatron-LM for pipeline parallelism. Resource: "Efficient Large-Scale Language Model Training on GPU Clusters Using Megatron-LM"</li>
  <li><strong>Triton GPU Kernels</strong> (for performance-critical roles): write custom CUDA operations in Python-like syntax. Resource: Triton tutorials from OpenAI</li>
  <li><strong>RL for LLMs</strong> (cutting edge, high signal): GRPO (Group Relative Policy Optimisation, used in DeepSeek-R1), PPO for RLHF, DPO (Direct Preference Optimisation). Resource: TRL library by HuggingFace</li>
  <li><strong>WebAssembly AI</strong> (for AI startups / browser AI): running models in the browser with wasm-bindgen + Candle. Resource: wasm-pack docs + the Day 5 project as starting point</li>
  <li><strong>Agentic Systems at Scale</strong>: multi-agent coordination, long-horizon planning, agent evaluation. Resource: Claude Agent SDK, AutoGen, CrewAI</li>
</ul>`,

  exercises: [
    {
      title: "Write Your Best Project Case Study",
      description: "Choose the single project from the 60 days that you are most proud of and write a complete 500-word case study in the PARM format: (1) Problem — what real-world problem does this solve and why does it matter? (2) Approach — your technical architecture choices and why you made them over alternatives, with one code snippet showing the most interesting challenge solved. (3) Result — what the system achieves, with specific numbers. (4) Metrics — quantitative performance characteristics (latency, throughput, accuracy, cost). Post this as the GitHub repository's README. Record a 3-minute Loom video walkthrough of the code and link it in the README.",
      hint: "The strongest case studies name a specific pain point (not 'I wanted to learn X' but 'manual deployments caused 2 production incidents'), make a specific technical choice defensible ('I chose Rust for the tokeniser because Python's GIL prevents the parallel throughput we need at 10k RPS'), and quote specific numbers ('P95 latency: 8ms, down from 145ms in the Python implementation'). If you don't have real production metrics, run a benchmark and use those numbers — they are honest and they are real."
    },
    {
      title: "Prepare Your Verbal System Design Walkthrough",
      description: "Prepare a 10-minute verbal presentation of the end-to-end AI system from Day 59 — imagine you are presenting to a Senior Engineering Manager in a final-round system design interview. Structure it as: (1) problem statement and scale assumptions — 2 minutes, (2) high-level architecture with all 8 layers — 3 minutes, (3) deep dive on one layer of your choice — 3 minutes, (4) trade-offs and what you would do differently at 10x scale — 2 minutes. Record yourself giving this presentation (Loom or QuickTime), watch it back, and note where you hesitate or lose precision. Practice twice more until you can give it fluently without notes.",
      hint: "The most common mistake in system design interviews is going too broad and too fast. When you say 'we use a feature store', the interviewer will ask 'why a feature store and not just a database?' Have the answer ready: 'Feature stores solve the training-serving skew problem — the same feature computation logic is used for both historical training retrieval and real-time serving, eliminating silent accuracy regressions from inconsistent feature logic.' Practice the 'why' for every component."
    },
    {
      title: "Draft Your 90-Day Post-Course Learning Plan",
      description: "Choose 3 new skills or technologies you will add in the next 90 days based on your target role. For each skill, specify: (1) one book or paper (with title, author, and why this specific resource), (2) one hands-on project (with a concrete deliverable — not 'build something with X' but 'build a single-GPU LoRA fine-tuner for a Mistral-7B model on a domain-specific dataset and evaluate with ROUGE-L'), and (3) one course, tutorial series, or workshop (with URL). Write this as a 30/60/90-day calendar with specific weekly milestones. Share this plan in the MLOps Community Slack #learning-plans channel and ask for accountability partners.",
      hint: "Realistic 90-day plans have 3 skills, not 7. Each skill requires 30 days of consistent effort (1-2 hours per day). Choose skills that compound: if your next role is AI Engineer at a startup, the three best additions are probably (1) distributed inference with vLLM/TGI for cost-optimised serving, (2) evaluation-driven development with RAGAS and custom metrics, and (3) one frontend framework (React or Streamlit) so you can demo your work without needing a frontend engineer."
    }
  ],

  resources: [
    { title: "Chip Huyen's Blog — AI Engineering and MLOps", url: "https://huyenchip.com/blog/", type: "article" },
    { title: "Sebastian Raschka — ML Research Newsletter", url: "https://magazine.sebastianraschka.com/", type: "article" },
    { title: "The Batch — Weekly AI News by Andrew Ng", url: "https://www.deeplearning.ai/the-batch/", type: "article" },
    { title: "MLCommons — ML Benchmarks and Research", url: "https://mlcommons.org/", type: "official" },
    { title: "Papers With Code — State-of-the-Art ML Research", url: "https://paperswithcode.com/", type: "tool" },
    { title: "Rust Users Forum — Community Support", url: "https://users.rust-lang.org/", type: "official" },
    { title: "HuggingFace Discord — ML Community", url: "https://huggingface.co/join/discord", type: "official" },
    { title: "Andrej Karpathy YouTube — Neural Networks from Scratch", url: "https://www.youtube.com/@AndrejKarpathy", type: "article" },
    { title: "Weights and Biases Reports — ML Engineering Deep Dives", url: "https://wandb.ai/site/reports", type: "article" },
    { title: "Machine Learning Interviews Book — Chip Huyen (GitHub, free)", url: "https://github.com/chiphuyen/ml-interviews-book", type: "tool" }
  ],

  quiz: [
    {
      question: "What is the PARM formula for portfolio project presentation, and which element do most developers skip?",
      options: [
        "Plan, Architect, Realise, Measure — most developers skip the Plan element",
        "Problem, Approach, Result, Metrics — most developers skip the Metrics element, defaulting to vague outcome descriptions without quantitative evidence",
        "Problem, Algorithm, Runtime, Memory — most developers skip the Memory element",
        "Prototype, Analyse, Refactor, Maintain — most developers skip the Maintain element"
      ],
      answer: 1,
      explanation: "PARM stands for Problem, Approach, Result, Metrics. The element most consistently missing from developer portfolios is Metrics — specific, quantitative performance characteristics like 'P95 latency reduced from 145ms to 8ms' or 'model accuracy 91.3% vs baseline 78.1%'. Without metrics, statements like 'the system is fast' or 'accuracy improved' are unverifiable and fail to differentiate you from other candidates making similar claims. Metrics transform anecdotes into evidence."
    },
    {
      question: "For a software engineer targeting an AI startup, which combination of skills from this course creates the strongest differentiating portfolio?",
      options: [
        "P15 (Deep Learning), P16 (Time Series), P17 (Recommendation) — showing breadth of ML algorithm knowledge",
        "P8 (RAG Pipeline), P10 (LLM Agent), P25 (Production AI App) for AI application skills, plus Rust serving for performance differentiation — covering the full AI product stack",
        "P22 (Security Audit), P23 (System Design), P19 (CI/CD) — showing DevSecOps maturity that enterprises value",
        "P6 (Tokeniser), P7 (Embedding Service), P9 (Fine-Tuning) — showing deep model implementation knowledge"
      ],
      answer: 1,
      explanation: "AI startups need engineers who can ship AI-powered products end-to-end without specialised ML teams. The strongest signal is: can you take a user requirement, build a RAG or agent system, put it behind an API with proper guardrails and observability, and iterate quickly? Projects P8 + P10 + P25 demonstrate this exactly. Adding Rust-based serving (Projects 6-7) differentiates you on performance, signalling that you can optimise the serving layer when product requirements demand it — a rare skill that commands premium compensation at AI startups."
    },
    {
      question: "Which AI engineering career archetype is most aligned with the skills developed in Days 57-58 of this course?",
      options: [
        "MLOps Engineer — Days 57-58 focus on pipeline infrastructure and model registries",
        "Data Engineer — Days 57-58 focus on data transformation and feature engineering patterns",
        "AI Engineer (Application-Centric) — Days 57-58 focus on building products with LLMs using design patterns like Router, RAG, Self-Critique, and Guardrails",
        "Research Scientist — Days 57-58 involve implementing novel AI architectures"
      ],
      answer: 2,
      explanation: "The AI Engineer (Application-Centric) archetype focuses on building LLM-powered products and applications. Days 57-58 are the core AI Engineering curriculum: design patterns for making LLMs reliable (Router, Fallback, Self-Critique), RAG for grounding, Guardrails for safety, Structured Output for integration, and Langfuse for observability. These are exactly the skills that AI Engineers at startups and product companies need every day. MLOps Engineers focus more on the training infrastructure (Days 45-50); ML Engineers focus on model quality and training (Days 30-40); Research Scientists focus on novel architectures (not covered in this applied course)."
    },
    {
      question: "What is the recommended learning sequence when a model is not performing well on a new domain task?",
      options: [
        "Fine-tune immediately — domain-specific training data always outperforms prompt engineering",
        "Start with prompt engineering (fastest), then few-shot examples, then RAG if knowledge is the gap, then fine-tuning as a last resort (slowest, most expensive, most powerful)",
        "Start with RAG — retrieval always fixes domain gaps before any other approach is tried",
        "Ensemble multiple models — combining models always outperforms any single-model approach"
      ],
      answer: 1,
      explanation: "This sequencing reflects the cost-benefit curve of each approach. Prompt engineering takes hours and has zero infrastructure cost — try it first. Few-shot examples add domain context without training. RAG addresses knowledge gaps (facts the model was not trained on) with a retrieval step. Fine-tuning is for behaviour change (style, format, domain reasoning style) not knowledge gaps — and it costs money, requires labelled data, and risks catastrophic forgetting. The sequence also maps to iteration speed: prompt → few-shot → RAG can all be iterated in a day; fine-tuning takes days and requires careful evaluation to avoid regression."
    }
  ]
};
