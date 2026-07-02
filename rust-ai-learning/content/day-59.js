// ═══════════════════════════════════════════════════════════════
// DAY 59 — LESSON: Advanced Integration — Connecting Data to Model to Serve to Monitor to Secure
// Phase 4, Week 12 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 59, phase: 4, week: 12,
  weekday: "Thursday",
  type: "lesson",
  title: "Advanced Integration: Connecting Data to Model to Serve to Monitor to Secure",
  shortTitle: "Full-Stack AI Integration",
  description: "Synthesise all 60 days into a coherent full-stack AI system architecture — from data mesh foundations through feature platforms, model planes, serving layers, AI application patterns, observability stacks, GitOps deployment, and DevSecOps security posture.",
  topics: ["end-to-end-architecture", "data-mesh", "feature-platform", "model-mesh", "observability-stack", "security-posture"],
  estimatedTime: "4 hours",
  difficulty: "expert",
  techPills: ["rust", "python", "ai", "gcp", "docker"],

  objectives: [
    "Articulate the 8-layer full-stack AI system reference architecture and explain the responsibility and tooling of each layer",
    "Explain the four principles of Data Mesh and map them to the DataOps patterns covered in Days 49-50",
    "Identify the key failure modes of ML systems in production as described in the 'Hidden Technical Debt in Machine Learning Systems' paper",
    "Self-assess your organisation or project against the 4-level AI engineering maturity model",
    "Articulate where Rust provides meaningful advantages over Python in a production AI stack, and where Python remains the better choice",
    "Understand the three career archetypes in AI engineering and identify the skills gap between your current profile and your target role",
    "Develop a concrete strategy for making open source contributions to Rust ML ecosystem projects"
  ],

  theory: `<h3>The Full-Stack AI System Reference Architecture</h3>
<p>After 59 days of hands-on work, you have individually built components of a complete AI system. Today we connect every component into a unified reference architecture. Understanding how these layers interact — and where failure propagates between them — is the hallmark of a senior AI engineer versus a junior one who can only reason about individual components.</p>

<table class="comparison-table">
  <tr><th>Layer</th><th>Name</th><th>Tools Covered</th><th>Days</th></tr>
  <tr><td>1</td><td>Data Plane (DataOps)</td><td>Airflow, dbt, Great Expectations, data lake</td><td>49-50</td></tr>
  <tr><td>2</td><td>Feature Platform</td><td>Feast online/offline, feature pipelines</td><td>56</td></tr>
  <tr><td>3</td><td>Model Plane (MLOps)</td><td>DVC, MLflow, training pipelines, model registry</td><td>45, 56</td></tr>
  <tr><td>4</td><td>Serving Plane</td><td>Rust inference, FastAPI gateway, Redis cache, load balancer</td><td>17-22, 46</td></tr>
  <tr><td>5</td><td>AI Application Plane</td><td>Router, RAG, Guardrails, design patterns</td><td>57-58</td></tr>
  <tr><td>6</td><td>Observability Plane</td><td>Langfuse, Evidently, Prometheus, Grafana</td><td>51-52, 58</td></tr>
  <tr><td>7</td><td>Deployment Plane (GitOps)</td><td>ArgoCD, Helm, progressive delivery</td><td>46-47</td></tr>
  <tr><td>8</td><td>Security Plane (DevSecOps)</td><td>Container scanning, SBOM, secrets, Falco</td><td>53-55</td></tr>
</table>

<h3>Layer 1: Data Plane — Where Everything Starts</h3>
<p>Every ML system is only as good as its data. The Data Plane orchestrates raw data ingestion, transformation, quality validation, and cataloguing. Airflow orchestrates pipelines; dbt transforms raw tables into analytical models with version-controlled SQL; Great Expectations validates schema and statistical properties; a data lake (GCS/S3) provides the immutable source of truth.</p>
<p>The critical contract between Layer 1 and Layer 2 is the <strong>data quality SLA</strong>: the Feature Platform trusts that data arriving from the Data Plane has passed validation. If this contract breaks (silent data quality regression), features become corrupted, models silently degrade, and the bug is nearly impossible to debug without data lineage tooling.</p>

<h3>Layer 3: Model Plane — The Training Loop</h3>
<p>The Model Plane encompasses everything from experiment tracking to model promotion. DVC versions training data and model artifacts alongside code, making experiments reproducible. MLflow tracks metrics, parameters, and artifacts across experiments, and the Model Registry provides the governance mechanism for promoting models from Staging to Production. The key contract with Layer 4 is the <strong>model interface</strong>: the serving layer loads models from <code>models:/model_name/Production</code> and expects a specific input schema. Schema drift between training and serving is the second most common source of silent production failures.</p>

<h3>Layer 4: Serving Plane — Where Rust Shines</h3>
<p>The Serving Plane handles inference at scale. A Rust-based inference server (Candle or Burn) handles token-generation throughput that Python cannot match due to the GIL and interpreter overhead. A FastAPI gateway handles routing, authentication, and orchestration of multi-model calls. Redis provides sub-millisecond feature caching and result caching. The load balancer distributes traffic and enables canary deployments.</p>
<p>The Serving Plane is where the two-phase prediction pattern lives: the Rust server handles the fast, cheap model; the Python gateway escalates to the expensive model when confidence is low. This hybrid architecture gives you the performance of Rust where it matters most with the flexibility of Python where iteration speed matters.</p>

<h3>Data Mesh: Organising Data at Scale</h3>
<p>Data Mesh (Zhamak Dehghani, ThoughtWorks) addresses the fundamental problem of centralised data teams becoming bottlenecks as organisations scale. The four principles map directly to the DataOps work in this course:</p>

<ul>
  <li><strong>Domain Ownership</strong>: each product team owns the data they produce. In Days 49-50, this means each team owns their dbt models and Airflow DAGs rather than a central data engineering team owning everything.</li>
  <li><strong>Data as a Product</strong>: data is treated with the same quality standards as software — SLAs, versioning, documentation, testing. Great Expectations enforces the quality contract.</li>
  <li><strong>Self-Serve Infrastructure</strong>: the platform team provides tools (Feast, MLflow, Airflow) that domain teams use autonomously, without needing the platform team's involvement for every pipeline.</li>
  <li><strong>Federated Governance</strong>: global policies (PII handling, data retention) are enforced centrally, but domain teams have autonomy within those policies. DevSecOps tooling (Days 53-55) implements the governance layer.</li>
</ul>

<h3>How ML Systems Fail: The Technical Debt Paper</h3>
<p>The 2015 Google Research paper "Hidden Technical Debt in Machine Learning Systems" (Sculley et al.) identified several ML-specific failure modes that traditional software engineering practices do not address. Understanding these failure modes is critical for designing robust systems:</p>

<ul>
  <li><strong>Hidden Feedback Loops</strong>: when a model's predictions influence the data it will be trained on next (e.g., a recommendation model that changes user behaviour, which changes training data, which changes the model — a closed loop that can spiral). Days 51-52 (Evidently monitoring) detect distribution shift caused by feedback loops.</li>
  <li><strong>Undeclared Consumers</strong>: other systems begin consuming your model's outputs without your knowledge. If you change the model's output schema, those systems break silently. The structured output pattern (Pydantic schemas, Day 57-58) makes schemas explicit and versionable.</li>
  <li><strong>Data Dependency Debt</strong>: ML systems accumulate complex data dependencies that are hard to track. Removing an input feature requires understanding all models that depend on it. Feast's feature registry (Day 56) provides a central catalogue of data dependencies.</li>
  <li><strong>Configuration Debt</strong>: ML systems have many more hyperparameters, thresholds, and configuration flags than traditional software. MLflow's parameter logging (Day 45) creates an auditable history of every configuration that produced each model version.</li>
</ul>

<h3>AI Engineering Maturity Model</h3>
<p>Organisations progress through four maturity levels in their AI engineering capability. Self-assessing against this model reveals where to invest next:</p>

<table class="comparison-table">
  <tr><th>Level</th><th>Name</th><th>Characteristics</th><th>Key Gap to Next Level</th></tr>
  <tr><td>1</td><td>Ad-Hoc</td><td>Notebooks, manual deployment, no versioning, no monitoring</td><td>Reproducibility: DVC + MLflow</td></tr>
  <tr><td>2</td><td>Structured</td><td>Code in Git, basic CI, manual model promotion, some monitoring</td><td>Automation: CI/CD pipeline, model registry gates</td></tr>
  <tr><td>3</td><td>Automated</td><td>Full CI/CD, automated retraining triggers, drift detection, feature store</td><td>Self-healing: auto-rollback, shadow testing, A/B promotion</td></tr>
  <tr><td>4</td><td>Autonomous</td><td>Self-healing pipelines, automatic A/B promotion, continuous experimentation, full observability</td><td>Scale: multi-team governance, data mesh, model mesh</td></tr>
</table>

<h3>Rust vs Python in the AI Stack: A Principled Analysis</h3>
<p>The choice of Rust versus Python is not ideological — it is driven by the performance profile of each task:</p>

<table class="comparison-table">
  <tr><th>Task</th><th>Winner</th><th>Reason</th></tr>
  <tr><td>Tokenisation (at inference throughput)</td><td>Rust</td><td>HuggingFace tokenizers is Rust; Python tokenizers would be 10x slower at throughput</td></tr>
  <tr><td>Inference server (Candle/Burn)</td><td>Rust</td><td>No GIL, zero-copy tensor operations, predictable latency</td></tr>
  <tr><td>Data pipeline CLI tools</td><td>Rust</td><td>Single binary, 10x faster CSV/Parquet parsing than pandas</td></tr>
  <tr><td>Model training (PyTorch, JAX)</td><td>Python</td><td>Frameworks are Python-first; Rust bindings are incomplete</td></tr>
  <tr><td>Experiment orchestration (MLflow, Airflow)</td><td>Python</td><td>Entire ecosystem is Python; no Rust alternatives</td></tr>
  <tr><td>Prompt engineering / LLM chains</td><td>Python</td><td>LangChain, LiteLLM, instructor are Python-only</td></tr>
  <tr><td>API gateway (FastAPI, Axum)</td><td>Both</td><td>FastAPI for ML integration ease; Axum for maximum throughput</td></tr>
</table>

<h3>Career Architecture: Three Archetypes</h3>
<p>The AI engineering field has crystallised into three distinct career archetypes. Understanding which you are targeting allows you to identify the specific gaps in your portfolio after this course:</p>

<p><strong>ML Engineer (Model-Centric)</strong>: primary focus on model quality, training efficiency, and algorithm selection. Core skills: deep learning theory, PyTorch/JAX, distributed training (FSDP/DeepSpeed), evaluation methodology. This course covers the serving and infrastructure side that ML Engineers often lack — making you a T-shaped candidate.</p>

<p><strong>MLOps Engineer (Platform-Centric)</strong>: primary focus on the platform that ML teams use — feature stores, model registries, CI/CD pipelines, monitoring. Core skills: Kubernetes, Kubeflow, Airflow, Terraform. Days 45-55 of this course are directly the MLOps skillset.</p>

<p><strong>AI Engineer (Application-Centric)</strong>: primary focus on building products using LLMs and ML models — RAG systems, agents, prompt engineering, evaluation frameworks. This is the fastest-growing archetype in 2025-2026. Days 56-58 of this course are the core AI Engineering skillset. Rust adds a differentiating capability for performance-critical components.</p>

<h3>Contributing to Open Source Rust ML Projects</h3>
<p>The Rust ML ecosystem (Candle, Burn, tokenizers) is actively growing and welcomes contributors. The good-first-issue strategy: (1) clone the repo and run all tests, (2) find an issue labelled "good first issue" or "help wanted", (3) read all existing code in the relevant module before changing anything, (4) write a test that demonstrates the bug or new behaviour before implementing the fix, (5) open a draft PR early to get direction from maintainers, (6) respond to review within 48 hours. The Rust ML community is friendly to contributors who demonstrate they have read the existing code.</p>`,

  exercises: [
    {
      title: "Trace a User Click Through All 8 Architecture Layers",
      description: "Design a recommendation system (e.g., product recommendations for an e-commerce site) and trace the complete data flow for a single user click event through all 8 layers of the reference architecture. For each layer, specify: (1) what data enters the layer, (2) what transformation or decision happens, (3) what exits the layer, and (4) which tool handles it. Write this as a numbered list with concrete tool names and data schemas. For example: Layer 1 — User click event lands in Kafka topic 'user-events' (schema: {user_id, product_id, timestamp, action}), consumed by Airflow DAG 'ingest-clicks', written to GCS bucket gs://events/ as Parquet.",
      hint: "Work through layers sequentially. Key transitions to get right: click event → feature computation (Layer 1→2), feature materialisation (Layer 2→4), model prediction (Layer 3→4), API response (Layer 4→5), logging the prediction (Layer 4→6), schema in Git (Layer 7), PII handling of user_id (Layer 8)."
    },
    {
      title: "Portfolio Coverage Audit",
      description: "Create a table with 8 rows (one per architecture layer) and 3 columns: Layer Name, Projects That Cover It (from your 25 projects), and Remaining Gap. Be honest about gaps — they are learning opportunities, not failures. For each gap, write one sentence describing what you would build to fill it. Submit this as a markdown table in a file called portfolio_audit.md in the project root.",
      hint: "Layer 1 (Data Plane) is covered by Days 49-50. Layer 4 (Serving Plane) is covered by Days 17-22 and 46. Layer 8 (Security) is covered by Days 53-55. The likely gap is Layer 7 (GitOps/ArgoCD) since that requires a Kubernetes cluster. For gaps, think about what a 1-week side project would look like."
    },
    {
      title: "AI Engineering Maturity Self-Assessment",
      description: "Apply the 4-level maturity model to either your current employer's ML practices OR to this course itself as if it were a project team. For each of the 4 maturity dimensions (Reproducibility, Automation, Self-Healing, Scale & Governance), rate your subject on a scale of 1-4 and justify the rating with specific evidence. Then write a 90-day improvement plan: what one investment in tooling or process would move each dimension up one level?",
      hint: "Be specific about evidence: 'Reproducibility: Level 2 because we use MLflow for experiment tracking (Level 2 requirement: structured experiment logging) but DVC is not used so training data is not versioned (Level 3 requirement). 90-day plan: implement DVC with remote storage on GCS.' Vague self-assessments are not useful — the value is in the specificity."
    }
  ],

  resources: [
    { title: "Hidden Technical Debt in Machine Learning Systems (Google Research)", url: "https://proceedings.neurips.cc/paper_files/paper/2015/file/86df7dcfd896fcaf2674f757a2463eba-Paper.pdf", type: "paper" },
    { title: "Made With ML — End-to-End ML Curriculum", url: "https://madewithml.com/", type: "article" },
    { title: "DAIR.AI Machine Learning Resources", url: "https://github.com/dair-ai/ML-YouTube-Courses", type: "article" },
    { title: "Chip Huyen's MLOps Community", url: "https://huyenchip.com/", type: "article" },
    { title: "LF AI and Data Foundation — Open Source AI Projects", url: "https://lfaidata.foundation/", type: "official" },
    { title: "Google ML Universal Practitioner's Handbook", url: "https://developers.google.com/machine-learning/guides/rules-of-ml", type: "official" },
    { title: "Data Mesh Principles — Martin Fowler", url: "https://martinfowler.com/articles/data-mesh-principles.html", type: "article" },
    { title: "CNCF Cloud Native Landscape", url: "https://landscape.cncf.io/", type: "tool" },
    { title: "MLOps Community — Resources", url: "https://mlops.community/", type: "article" },
    { title: "Awesome MLOps — Curated GitHub List", url: "https://github.com/visenger/awesome-mlops", type: "tool" }
  ],

  quiz: [
    {
      question: "Which of the four Data Mesh principles prevents a centralised data team from becoming a bottleneck?",
      options: [
        "Federated Governance — central policies prevent duplication of data processing",
        "Domain Ownership — each product team owns the data they produce, eliminating the central data team bottleneck",
        "Data as a Product — treating data with software quality standards reduces the number of support requests to the central team",
        "Self-Serve Infrastructure — the platform team pre-builds all pipelines so domain teams never need to request changes"
      ],
      answer: 1,
      explanation: "Domain Ownership is the fundamental principle that breaks the centralised bottleneck. When domain teams own their data products (their dbt models, their Airflow DAGs, their feature views), they can ship new data products without waiting for a central data engineering team. The other three principles support this: Self-Serve Infrastructure gives domain teams the tools to act autonomously; Data as a Product ensures quality standards; Federated Governance maintains global policies without requiring central team involvement in every decision."
    },
    {
      question: "According to the Google 'Hidden Technical Debt in ML' paper, what is a 'hidden feedback loop' and why is it dangerous?",
      options: [
        "A feedback loop between the model's loss function and the optimiser that causes training instability",
        "When a model's predictions directly or indirectly influence the data it will be trained on in the future, creating a self-reinforcing cycle that is difficult to detect and can cause the model to diverge from real-world distributions",
        "A loop in the ML pipeline where the same data is processed multiple times, causing duplicate training examples",
        "When monitoring alerts cause engineers to retrain models so frequently that the model never converges"
      ],
      answer: 1,
      explanation: "Hidden feedback loops are insidious because they are not visible in the code — they exist in the sociotechnical system. Example: a recommendation model recommends popular items → users click popular items → training data becomes dominated by popular items → model recommends popular items even more → tail items disappear from recommendations entirely. This self-reinforcing loop causes a popularity bias that diverges from what users actually want. Detection requires comparing the model's input distribution over time (Evidently drift monitoring) against a baseline captured before the feedback loop begins."
    },
    {
      question: "At which AI Engineering maturity level does an organisation have automated retraining triggers and drift detection?",
      options: [
        "Level 1 — Ad-Hoc: some teams implement drift detection independently",
        "Level 2 — Structured: drift detection is the key requirement for moving from Level 2 to Level 3",
        "Level 3 — Automated: this level is characterised by automated retraining triggers, drift detection, and a feature store",
        "Level 4 — Autonomous: drift detection is a prerequisite for self-healing systems"
      ],
      answer: 2,
      explanation: "Level 3 (Automated) is defined by the presence of automation across the ML lifecycle: CI/CD pipelines (not just CI), automated model retraining on schedule or triggered by drift, drift detection with alerting, and a feature store ensuring training-serving consistency. Level 2 (Structured) has code in Git and basic CI but still requires manual model promotion. Level 4 (Autonomous) goes further: self-healing (automatic rollback on performance degradation), automatic A/B promotion when challenger beats champion, and continuous experimentation without human intervention."
    },
    {
      question: "In a production AI stack, which task is the strongest argument for using Rust instead of Python?",
      options: [
        "Training a large language model with PyTorch on a GPU cluster",
        "Writing Airflow DAGs for data pipeline orchestration",
        "Running a high-throughput tokenisation service that must process 50,000 token sequences per second with consistent sub-1ms latency per call",
        "Building a LangChain prompt chain for a customer-facing chatbot"
      ],
      answer: 2,
      explanation: "High-throughput, latency-sensitive tokenisation is the canonical use case where Rust decisively beats Python. The HuggingFace tokenizers library (Rust) is 10-100x faster than a pure Python implementation and is already what all major Python ML libraries use under the hood. Python's GIL prevents true multi-threaded throughput; Rust's thread safety without a GIL enables linear scaling with CPU cores. The other options are ecosystem-driven: PyTorch training requires Python; Airflow is Python-first; LangChain has no Rust equivalent. Rust shines where raw throughput and predictable latency matter, not where ecosystem breadth matters."
    }
  ]
};
