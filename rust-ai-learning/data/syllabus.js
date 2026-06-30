// ═══════════════════════════════════════════════════════════════
// SYLLABUS DATA — 40-Day Intensive Curriculum
// All 40 working days (Mon–Fri, excl. weekends)
// Projects every Monday & Thursday | 4 hours/day
// ═══════════════════════════════════════════════════════════════

export const SYLLABUS = [
  // ═══════════════ PHASE 1: FOUNDATIONS (Days 1–15) ═══════════════
  {
    day: 1, phase: 1, week: 1,
    type: "project", title: "PROJECT 1: Dev Environment + Docker Setup",
    shortTitle: "Dev & Docker", estimatedTime: "4 hours", difficulty: "beginner",
    techPills: ["rust", "python", "docker"],
    topics: ["rust-toolchain", "python-uv", "docker", "vs-code", "ai-tools"],
    description: "Configure the full Rust + Python + Docker ecosystem, AI coding assistants, and verify every tool is working end-to-end."
  },
  {
    day: 2, phase: 1, week: 1,
    type: "lesson", title: "Rust Ownership, Borrowing & the Borrow Checker",
    shortTitle: "Ownership & Borrowing", estimatedTime: "4 hours", difficulty: "beginner",
    techPills: ["rust"],
    topics: ["ownership", "borrowing", "lifetimes", "move-semantics", "borrow-checker"],
    description: "Master Rust's core memory model — the zero-cost ownership system that eliminates entire classes of runtime bugs at compile time."
  },
  {
    day: 3, phase: 1, week: 1,
    type: "lesson", title: "Rust Structs, Enums, Pattern Matching & Error Handling",
    shortTitle: "Structs, Enums & Errors", estimatedTime: "4 hours", difficulty: "beginner",
    techPills: ["rust"],
    topics: ["structs", "enums", "pattern-matching", "result", "option", "thiserror", "anyhow"],
    description: "Build complex data models with Rust algebraic types, exhaustive pattern matching, and idiomatic error propagation with thiserror and anyhow."
  },
  {
    day: 4, phase: 1, week: 1,
    type: "project", title: "PROJECT 2: CLI Data Analysis Tool with Rust + Polars",
    shortTitle: "Rust Polars CLI", estimatedTime: "4 hours", difficulty: "beginner",
    techPills: ["rust", "polars"],
    topics: ["polars-rust", "clap", "serde", "csv", "dataframes", "lazy-eval"],
    description: "Build a blazing-fast CLI for data exploration using Polars LazyFrames, Clap argument parsing, and Serde for JSON output."
  },
  {
    day: 5, phase: 1, week: 1,
    type: "lesson", title: "Rust Traits, Generics, Async/Await & Tokio",
    shortTitle: "Traits, Generics & Async", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["rust"],
    topics: ["traits", "generics", "async", "await", "tokio", "futures", "channels"],
    description: "Master polymorphism via traits and generics, then dive into async programming with Tokio's runtime, tasks, and channels."
  },
  {
    day: 6, phase: 1, week: 2,
    type: "project", title: "PROJECT 3: Advanced Python — Metaclasses, Decorators & asyncio",
    shortTitle: "Advanced Python", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["python"],
    topics: ["decorators", "context-managers", "metaclasses", "asyncio", "protocols", "type-hints"],
    description: "Deep-dive into Python metaprogramming: custom class creation, decorator factories, context managers, async coroutines, and static analysis with mypy."
  },
  {
    day: 7, phase: 1, week: 2,
    type: "lesson", title: "FastAPI Deep Dive + Postman API Testing",
    shortTitle: "FastAPI & Postman", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["python", "fastapi"],
    topics: ["fastapi", "pydantic-v2", "dependency-injection", "postman", "openapi", "jwt"],
    description: "Build production-grade async REST APIs with FastAPI, validate schemas with Pydantic v2, add JWT auth, and test every endpoint with Postman collections."
  },
  {
    day: 8, phase: 1, week: 2,
    type: "lesson", title: "Rust Axum REST API + Polars Shared State",
    shortTitle: "Axum + Polars API", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["rust", "polars"],
    topics: ["axum", "rest-api", "state-management", "polars-query", "middleware", "routing"],
    description: "Construct a high-throughput Rust HTTP server with Axum, load large Polars DataFrames as shared application state, and expose data via JSON endpoints."
  },
  {
    day: 9, phase: 1, week: 2,
    type: "project", title: "PROJECT 4: Dockerized Microservices — FastAPI + Axum + Compose",
    shortTitle: "Docker Microservices", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["python", "rust", "docker"],
    topics: ["docker-compose", "multi-stage-builds", "fastapi", "axum", "networking", "health-checks"],
    description: "Containerize a two-service architecture: Python FastAPI gateway calls a Rust Axum analytics backend via Docker Compose networking with health checks."
  },
  {
    day: 10, phase: 1, week: 2,
    type: "lesson", title: "Advanced Python: Type System, Protocols & Pydantic v2",
    shortTitle: "Python Types & Pydantic", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["python"],
    topics: ["type-hints", "protocols", "generics", "pydantic-v2", "mypy", "dataclasses"],
    description: "Write safe, self-documenting Python with modern type hints, structural typing with Protocols, Pydantic v2 models for data validation, and mypy static analysis."
  },
  {
    day: 11, phase: 1, week: 3,
    type: "project", title: "PROJECT 5: TensorFlow Fundamentals + Keras Sequential & Functional API",
    shortTitle: "TensorFlow & Keras", estimatedTime: "4 hours", difficulty: "beginner",
    techPills: ["tf", "python"],
    topics: ["tensorflow", "keras", "sequential-api", "functional-api", "tensors", "eager-mode"],
    description: "Master TensorFlow 2.x: tensor operations, eager execution, the Keras Sequential and Functional APIs, and train your first CNN on MNIST."
  },
  {
    day: 12, phase: 1, week: 3,
    type: "lesson", title: "TensorFlow: Custom Training Loops, GradientTape & tf.data",
    shortTitle: "TF Custom Training", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["tf", "python"],
    topics: ["gradient-tape", "custom-training", "tf-data", "prefetching", "augmentation", "callbacks"],
    description: "Take full control with GradientTape, build efficient tf.data input pipelines with prefetching and augmentation, and implement production-grade callbacks."
  },
  {
    day: 13, phase: 1, week: 3,
    type: "lesson", title: "PyTorch Fundamentals: Tensors, Autograd & nn.Module",
    shortTitle: "PyTorch Fundamentals", estimatedTime: "4 hours", difficulty: "beginner",
    techPills: ["pytorch", "python"],
    topics: ["pytorch", "tensors", "autograd", "nn-module", "optim", "cuda"],
    description: "Master PyTorch tensor mechanics, the autograd computation graph, building models with nn.Module, optimizers, and CUDA device management."
  },
  {
    day: 14, phase: 1, week: 3,
    type: "project", title: "PROJECT 6: PyTorch CNN + Custom DataLoaders",
    shortTitle: "PyTorch CNN", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["pytorch", "python"],
    topics: ["cnn", "custom-dataset", "dataloader", "transforms", "training-loop", "torchmetrics"],
    description: "Build and train a CNN from scratch on CIFAR-10 with custom Dataset/DataLoader, advanced data augmentation, and comprehensive metrics tracking."
  },
  {
    day: 15, phase: 1, week: 3,
    type: "lesson", title: "PyTorch Lightning + Experiment Tracking + MLflow",
    shortTitle: "Lightning & MLflow", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["pytorch", "python"],
    topics: ["lightning", "trainer", "callbacks", "mlflow", "experiment-tracking", "checkpointing"],
    description: "Refactor PyTorch with Lightning's clean abstractions, track experiments with MLflow, manage model checkpoints, and scale to multi-GPU setups."
  },

  // ═══════════════ PHASE 2: AI + RUST FOR ML (Days 16–28) ═══════════════
  {
    day: 16, phase: 2, week: 4,
    type: "project", title: "PROJECT 7: HuggingFace Deep Dive — Hub, Transformers & Pipelines",
    shortTitle: "HuggingFace Deep Dive", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["pytorch", "python", "ai"],
    topics: ["huggingface", "transformers", "pipelines", "model-hub", "auto-classes", "model-cards"],
    description: "Explore the full HuggingFace ecosystem: Hub model cards, AutoModel/AutoTokenizer, pipeline abstraction, and build a multi-task NLP app."
  },
  {
    day: 17, phase: 2, week: 4,
    type: "lesson", title: "HuggingFace Tokenizers: BPE, WordPiece & Rust-Backed Speed",
    shortTitle: "HF Tokenizers", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["python", "rust", "ai"],
    topics: ["tokenizers", "bpe", "wordpiece", "sentencepiece", "rust-tokenizers", "special-tokens"],
    description: "Deep dive into tokenization algorithms: train custom BPE/WordPiece tokenizers, understand the Rust backend for 100x speedups, and manage special tokens."
  },
  {
    day: 18, phase: 2, week: 4,
    type: "lesson", title: "HuggingFace Datasets, PEFT & TRL Ecosystem",
    shortTitle: "HF Datasets & PEFT", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["pytorch", "python", "ai"],
    topics: ["hf-datasets", "peft", "trl", "lora-config", "sft-trainer", "reward-modeling"],
    description: "Master HuggingFace's Datasets library for streaming large corpora, configure PEFT LoRA adapters, and set up SFT + DPO training with TRL."
  },
  {
    day: 19, phase: 2, week: 4,
    type: "project", title: "PROJECT 8: Fine-tune BERT/RoBERTa for Text Classification",
    shortTitle: "Fine-tune BERT", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["pytorch", "python", "ai"],
    topics: ["bert", "roberta", "fine-tuning", "classification", "evaluate", "wandb"],
    description: "Fine-tune BERT or RoBERTa on a custom text classification task with HuggingFace Trainer, compute metrics with evaluate, and track with Weights & Biases."
  },
  {
    day: 20, phase: 2, week: 4,
    type: "lesson", title: "AI Code Reading Lab: Transformer Architecture + Frontier Research",
    shortTitle: "Transformers & Research", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["attention", "flash-attention-2", "diffusion-lm", "deepseek-mla", "moe-architecture", "rotary-embeddings"],
    description: "Dissect transformer source code, then survey cutting-edge architecture research: FlashAttention-2, Diffusion LMs, DeepSeek MLA, Mixture-of-Experts, and RoPE."
  },
  {
    day: 21, phase: 2, week: 5,
    type: "project", title: "PROJECT 9: Rust ML with ndarray, linfa & Polars",
    shortTitle: "Rust ML: ndarray + linfa", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["rust"],
    topics: ["ndarray", "linfa", "clustering", "regression", "polars-rust", "numerical-computing"],
    description: "Perform numerical computing with ndarray, train classical ML models (regression, k-means) with linfa, and integrate Polars DataFrames in a Rust pipeline."
  },
  {
    day: 22, phase: 2, week: 5,
    type: "lesson", title: "HuggingFace Candle: High-Performance Rust Inference",
    shortTitle: "HF Candle", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["rust", "ai"],
    topics: ["candle", "safetensors", "gguf", "quantization", "cuda-candle", "tokenization-rust"],
    description: "Master Candle's tensor API, load safetensors and GGUF model weights, implement quantized forward passes, and run local LLM inference in Rust."
  },
  {
    day: 23, phase: 2, week: 5,
    type: "lesson", title: "Burn: Deep Learning Framework in Pure Rust",
    shortTitle: "Burn Framework", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["rust"],
    topics: ["burn-ml", "wgpu-backend", "model-training", "autodiff", "serialization", "ndarray-backend"],
    description: "Build and train neural networks with Burn's type-safe module system, explore WGPU/NdArray/LibTorch backends, and serialize model weights in Rust."
  },
  {
    day: 24, phase: 2, week: 5,
    type: "project", title: "PROJECT 10: PyO3 Python Extension in Rust with Polars Interop",
    shortTitle: "PyO3 + Polars", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["rust", "python", "polars"],
    topics: ["pyo3", "maturin", "polars-interop", "zero-copy", "rayon", "benchmarking"],
    description: "Build a Python extension library in Rust that operates on Polars DataFrames with zero-copy Arrow interop, parallelised with Rayon, and benchmarked vs Python."
  },
  {
    day: 25, phase: 2, week: 5,
    type: "lesson", title: "SLMs: Phi-4, Gemma-3, Qwen-3 & DeepSeek Architecture",
    shortTitle: "Small Language Models", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["pytorch", "python", "ai"],
    topics: ["slm", "phi-4", "gemma-3", "qwen-3", "deepseek-v3", "moe", "mla"],
    description: "Survey state-of-the-art SLMs: Phi-4, Gemma-3, Qwen-3 design choices, then deep dive into DeepSeek V3/V4's MoE and Multi-Latent Attention architecture."
  },
  {
    day: 26, phase: 2, week: 6,
    type: "project", title: "PROJECT 11: ML Engineering — Model Serving + Production Patterns",
    shortTitle: "ML Engineering", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "pytorch", "fastapi"],
    topics: ["model-serving", "torchserve", "onnx", "quantization", "batching", "latency-optimization"],
    description: "Export models to ONNX, serve with FastAPI and TorchServe, implement request batching, dynamic quantization, and latency/throughput benchmarking."
  },
  {
    day: 27, phase: 2, week: 6,
    type: "lesson", title: "LangChain, LlamaIndex & LiteLLM — The AI Orchestration Stack",
    shortTitle: "AI Orchestration Stack", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["python", "ai"],
    topics: ["langchain", "llamaindex", "litellm", "prompt-templates", "chains", "llm-routing"],
    description: "Master LLM application orchestration: LangChain chains and memory, LlamaIndex document indexing, and LiteLLM for unified multi-provider routing with fallbacks."
  },
  {
    day: 28, phase: 2, week: 6,
    type: "lesson", title: "Vector Databases Deep Dive: FAISS, Chroma & Pinecone",
    shortTitle: "Vector Databases", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["python", "ai"],
    topics: ["faiss", "chromadb", "pinecone", "hnsw", "ivf-flat", "metadata-filtering"],
    description: "Master ANN algorithms (HNSW, IVF-Flat), build FAISS indices, deploy ChromaDB locally, configure Pinecone cloud namespaces, and implement metadata filtering."
  },

  // ═══════════════ PHASE 3: AI ENGINEERING & GCP (Days 29–40) ═══════════════
  {
    day: 29, phase: 3, week: 6,
    type: "project", title: "PROJECT 12: Multi-Document RAG System with LlamaIndex + LiteLLM",
    shortTitle: "Multi-Doc RAG", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["llamaindex", "litellm", "rag", "hybrid-retrieval", "reranking", "context-window"],
    description: "Build a production RAG system: ingest PDFs/JSONs with LlamaIndex, hybrid BM25+vector retrieval, rerank with cross-encoders, and generate via LiteLLM."
  },
  {
    day: 30, phase: 3, week: 7,
    type: "lesson", title: "AI Agents: LangGraph State Machines + Tool Use",
    shortTitle: "AI Agents & LangGraph", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["langgraph", "state-machines", "tool-calling", "human-in-loop", "multi-agent", "crewai"],
    description: "Design stateful agent architectures with LangGraph, implement robust tool-calling workflows, add human-in-the-loop checkpoints, and explore CrewAI multi-agent systems."
  },
  {
    day: 31, phase: 3, week: 7,
    type: "project", title: "PROJECT 13: AI Agent with Tool Use, Memory & LangGraph",
    shortTitle: "LangGraph Agent", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["langgraph", "tool-use", "long-term-memory", "reflection", "structured-output"],
    description: "Build a sophisticated AI research agent with LangGraph: web search, code execution, document retrieval tools, reflection loops, and structured JSON output."
  },
  {
    day: 32, phase: 3, week: 7,
    type: "lesson", title: "LLMOps: Monitoring, RAGAS Evaluation & Prompt A/B Testing",
    shortTitle: "LLMOps & RAGAS", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["llmops", "ragas", "observability", "langfuse", "prompt-versioning", "ab-testing"],
    description: "Operate LLMs in production: instrument with Langfuse tracing, evaluate RAG pipelines with RAGAS metrics, version prompts, and run statistical A/B tests."
  },
  {
    day: 33, phase: 3, week: 7,
    type: "project", title: "PROJECT 14: Fine-tune SLM with QLoRA + Serve with FastAPI",
    shortTitle: "QLoRA Fine-tune + Serve", estimatedTime: "4 hours", difficulty: "expert",
    techPills: ["pytorch", "python", "ai"],
    topics: ["qlora", "peft", "bitsandbytes", "sft-trainer", "fastapi-serving", "quantization-inference"],
    description: "Fine-tune a Qwen-3 or Phi-4 SLM with QLoRA 4-bit quantization on a custom dataset using TRL's SFTTrainer, then deploy as a FastAPI inference service."
  },
  {
    day: 34, phase: 3, week: 7,
    type: "lesson", title: "Frontier AI Research: MiMo, MiniMax M3, Claude Code & Diffusion LMs",
    shortTitle: "Frontier AI Research", estimatedTime: "4 hours", difficulty: "expert",
    techPills: ["python", "ai"],
    topics: ["mimo-ai", "minimax-m3", "claude-code", "diffusion-lm", "mdlm", "reasoning-models"],
    description: "Survey 2025's most impactful AI breakthroughs: MiMo reasoning, MiniMax M3 multimodal, Claude Code agentic AI, Diffusion LMs, and Masked Diffusion Language Models."
  },
  {
    day: 35, phase: 3, week: 8,
    type: "project", title: "PROJECT 15: GCP Deep Dive — Vertex AI, BigQuery ML & Cloud Run",
    shortTitle: "GCP AI Platform", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["gcp", "python", "ai"],
    topics: ["vertex-ai", "bigquery-ml", "cloud-run", "artifact-registry", "iam", "gcs"],
    description: "Configure GCP from scratch: set up Vertex AI model endpoints, train with BigQuery ML, build Docker images, push to Artifact Registry, and deploy to Cloud Run."
  },
  {
    day: 36, phase: 3, week: 8,
    type: "lesson", title: "DeepSeek V3/V4: MoE, Multi-Latent Attention & Inference Optimization",
    shortTitle: "DeepSeek Architecture", estimatedTime: "4 hours", difficulty: "expert",
    techPills: ["python", "ai"],
    topics: ["deepseek-v3", "moe-routing", "multi-latent-attention", "fp8-training", "kv-cache", "speculative-decoding"],
    description: "Deep technical analysis of DeepSeek V3's innovations: MoE load balancing, Multi-Latent Attention (MLA), FP8 mixed-precision training, and KV-cache compression."
  },
  {
    day: 37, phase: 3, week: 8,
    type: "lesson", title: "Rust WebAssembly + Rust for AI Production Systems",
    shortTitle: "Rust WASM & Production", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["rust", "ai"],
    topics: ["wasm", "wasm-pack", "wasm-bindgen", "candle-wasm", "pyo3-production", "distributed-inference"],
    description: "Compile Rust+Candle to WebAssembly for in-browser AI inference, and design distributed Rust AI inference systems with gRPC and Tonic."
  },
  {
    day: 38, phase: 3, week: 8,
    type: "lesson", title: "HuggingFace Spaces, Gradio & Full Ecosystem Capstone",
    shortTitle: "HF Spaces & Gradio", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["python", "ai"],
    topics: ["hf-spaces", "gradio", "hub-api", "model-deployment", "inference-endpoints", "dataset-cards"],
    description: "Deploy AI demos on HuggingFace Spaces with Gradio, programmatically manage the Hub, configure Inference Endpoints, and write production-grade dataset/model cards."
  },
  {
    day: 39, phase: 3, week: 8,
    type: "project", title: "PROJECT 16: Capstone — AI Service with Rust Backend + GCP Deployment",
    shortTitle: "Capstone Project", estimatedTime: "4 hours", difficulty: "expert",
    techPills: ["rust", "python", "ai", "gcp", "docker"],
    topics: ["axum-api", "candle-inference", "fastapi-gateway", "gcp-cloud-run", "docker-compose", "ci-cd"],
    description: "Build and deploy the complete course capstone: Rust Axum+Candle inference backend, Python FastAPI gateway, containerized with Docker Compose and deployed on GCP Cloud Run."
  },
  {
    day: 40, phase: 3, week: 8,
    type: "lesson", title: "Review, Portfolio Polish, Career Roadmap & What's Next",
    shortTitle: "Portfolio & Roadmap", estimatedTime: "4 hours", difficulty: "beginner",
    techPills: ["rust", "python", "ai", "gcp"],
    topics: ["portfolio", "career-roadmap", "open-source", "interview-prep", "next-steps", "community"],
    description: "Review all 40 days, polish your 16-project portfolio, prepare for AI Engineering interviews, and chart your learning roadmap into research and production systems."
  },

  // ═══════════════ PHASE 4: OPERATIONS EXCELLENCE & DESIGN PATTERNS (Days 41–60) ═══════════════
  {
    day: 41, phase: 4, week: 9,
    type: "lesson", title: "Algorithms & Data Structures: Core Patterns for Engineers",
    shortTitle: "Algorithms & DS", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["rust", "python"],
    topics: ["graphs", "dynamic-programming", "trees", "bfs-dfs", "binary-search", "sliding-window", "complexity-analysis"],
    description: "Master essential algorithm patterns: graph traversal, dynamic programming, tree algorithms, sliding window, and complexity analysis — implemented in both Rust and Python."
  },
  {
    day: 42, phase: 4, week: 9,
    type: "project", title: "PROJECT 17: Graph & DP Algorithm Library in Rust",
    shortTitle: "Rust Algorithms", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["rust"],
    topics: ["dijkstra", "topological-sort", "union-find", "lru-cache", "memoization", "benchmarking"],
    description: "Build a comprehensive graph algorithm library in Rust: Dijkstra's shortest path, topological sort, union-find, LRU cache, and benchmark against Python equivalents."
  },
  {
    day: 43, phase: 4, week: 9,
    type: "lesson", title: "System Design: Scalability, Distributed Patterns & CAP Theorem",
    shortTitle: "System Design", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["rust", "python", "docker"],
    topics: ["cap-theorem", "load-balancing", "caching", "database-sharding", "message-queues", "eventual-consistency", "rate-limiting"],
    description: "Master system design fundamentals: CAP theorem trade-offs, horizontal scaling, caching strategies, database sharding, message queues, and distributed consensus."
  },
  {
    day: 44, phase: 4, week: 9,
    type: "project", title: "PROJECT 18: Design & Build a Distributed ML Serving System",
    shortTitle: "Distributed ML System", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["rust", "python", "docker"],
    topics: ["service-mesh", "load-balancer", "model-serving", "api-gateway", "health-checks", "circuit-breaker"],
    description: "Design and implement a production ML serving system: Rust model server, Python gateway, Redis caching layer, circuit breaker pattern, and health monitoring."
  },
  {
    day: 45, phase: 4, week: 9,
    type: "lesson", title: "DevOps & CI/CD: GitHub Actions, Terraform & Infrastructure as Code",
    shortTitle: "DevOps & CI/CD", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["docker", "python"],
    topics: ["github-actions", "terraform", "iac", "blue-green-deployment", "canary-releases", "helm", "ansible"],
    description: "Master DevOps automation: GitHub Actions multi-stage pipelines, Terraform IaC for cloud resources, Helm chart packaging, and blue-green/canary deployment strategies."
  },
  {
    day: 46, phase: 4, week: 10,
    type: "project", title: "PROJECT 19: Full CI/CD Pipeline for ML — GitHub Actions + Docker + Cloud",
    shortTitle: "ML CI/CD Pipeline", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["docker", "python", "gcp"],
    topics: ["github-actions", "docker-build", "pytest", "model-testing", "artifact-registry", "cloud-deploy"],
    description: "Build an end-to-end CI/CD pipeline for ML: automated test suite, Docker multi-stage build, model validation gate, push to Artifact Registry, and deploy to Cloud Run."
  },
  {
    day: 47, phase: 4, week: 10,
    type: "lesson", title: "MLOps Deep Dive: Model Registry, Feature Stores & Drift Detection",
    shortTitle: "MLOps Deep Dive", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["mlflow", "dvc", "feast", "evidently-ai", "model-drift", "data-drift", "retraining-triggers"],
    description: "Master the MLOps lifecycle: version models and datasets with MLflow + DVC, serve features with Feast, detect data/model drift with Evidently AI, and automate retraining."
  },
  {
    day: 48, phase: 4, week: 10,
    type: "project", title: "PROJECT 20: End-to-End MLOps Pipeline with MLflow + DVC + Evidently",
    shortTitle: "MLOps Pipeline", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["experiment-tracking", "model-versioning", "data-versioning", "drift-monitoring", "model-stage-transitions", "webhook-retraining"],
    description: "Implement a complete MLOps pipeline: DVC data versioning, MLflow experiment tracking and model registry, automated drift monitoring with Evidently, and webhook-triggered retraining."
  },
  {
    day: 49, phase: 4, week: 10,
    type: "lesson", title: "AIOps & DataOps: AI-Driven Operations & Data Pipeline Engineering",
    shortTitle: "AIOps & DataOps", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["aiops", "anomaly-detection", "log-intelligence", "airflow", "dbt", "great-expectations", "data-lineage"],
    description: "Apply AI to IT operations (AIOps): anomaly detection in logs/metrics, intelligent alerting. Then master DataOps: Airflow DAGs, dbt transformations, and Great Expectations quality gates."
  },
  {
    day: 50, phase: 4, week: 10,
    type: "project", title: "PROJECT 21: DataOps Pipeline with Apache Airflow + dbt + Data Quality",
    shortTitle: "DataOps Pipeline", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python"],
    topics: ["airflow-dags", "dbt-models", "great-expectations-suites", "data-lineage", "sla-monitoring", "data-catalog"],
    description: "Build a production DataOps pipeline: ingest raw data with Airflow DAGs, transform with dbt models, validate quality with Great Expectations, and document with a data catalog."
  },
  {
    day: 51, phase: 4, week: 11,
    type: "lesson", title: "GitOps & Platform Engineering: ArgoCD, Flux & Internal Developer Platforms",
    shortTitle: "GitOps & Platform Eng", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["docker", "python"],
    topics: ["gitops", "argocd", "flux", "backstage", "golden-paths", "idp", "kubernetes-operators"],
    description: "Master GitOps: declarative deployments with ArgoCD and Flux, automated sync policies, and build an Internal Developer Platform with Backstage golden-path templates."
  },
  {
    day: 52, phase: 4, week: 11,
    type: "project", title: "PROJECT 22: GitOps Deployment Stack with ArgoCD & Kubernetes",
    shortTitle: "GitOps Stack", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["docker", "python", "gcp"],
    topics: ["argocd-setup", "kubernetes-manifests", "sync-policies", "automated-rollback", "multi-env", "progressive-delivery"],
    description: "Deploy a multi-environment GitOps stack: configure ArgoCD applications, write Kubernetes manifests, implement automated rollback policies, and progressive delivery with Argo Rollouts."
  },
  {
    day: 53, phase: 4, week: 11,
    type: "lesson", title: "Cybersecurity & DevSecOps: Threat Modeling, SAST/DAST & Zero Trust",
    shortTitle: "Security & DevSecOps", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["rust", "python", "docker"],
    topics: ["stride-threat-modeling", "owasp-top-10", "sast", "dast", "zero-trust", "sbom", "secrets-management", "falco"],
    description: "Apply security-first engineering: STRIDE threat modeling, OWASP Top 10 mitigations, SAST/DAST pipeline integration, zero trust architecture, SBOM generation, and runtime security with Falco."
  },
  {
    day: 54, phase: 4, week: 11,
    type: "project", title: "PROJECT 23: DevSecOps Pipeline — Trivy, Snyk & OWASP ZAP Integration",
    shortTitle: "DevSecOps Pipeline", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["docker", "python", "rust"],
    topics: ["trivy-scanning", "snyk-audit", "owasp-zap", "secrets-detection", "cosign-signing", "sbom-syft"],
    description: "Build a complete DevSecOps pipeline: container scanning with Trivy, dependency auditing with Snyk, DAST testing with OWASP ZAP, image signing with Cosign, and SBOM with Syft."
  },
  {
    day: 55, phase: 4, week: 12,
    type: "lesson", title: "ML Design Patterns: Feature, Training, Serving & Reproducibility",
    shortTitle: "ML Design Patterns", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["feature-store-pattern", "transform-pattern", "multimodal-input", "rebalancing", "checkpoints", "two-phase-predictions", "cascade"],
    description: "Master 12 essential ML design patterns: Transform, Rebalancing, Feature Store, Multimodal Input, Cascade, Two-Phase Predictions, Checkpointing, and Reproducibility patterns."
  },
  {
    day: 56, phase: 4, week: 12,
    type: "project", title: "PROJECT 24: Feature Store + Model Registry + Serving Pattern Implementation",
    shortTitle: "ML Patterns in Practice", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["feast-feature-store", "mlflow-registry", "two-phase-prediction", "canary-serving", "shadow-mode", "a-b-testing"],
    description: "Implement three key ML design patterns end-to-end: a Feast feature store pipeline, MLflow model registry with stage gates, and a two-phase prediction serving system."
  },
  {
    day: 57, phase: 4, week: 12,
    type: "lesson", title: "AI Design Patterns: Prompt Engineering, RAG & Agentic Patterns",
    shortTitle: "AI Design Patterns", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["prompt-chaining", "router-pattern", "fallback-pattern", "ensemble-llm", "self-critique", "rag-patterns", "guardrails", "structured-output"],
    description: "Master production AI design patterns: Prompt Chaining, Router, Fallback, LLM Ensemble, Self-Critique, Retrieval-Augmented patterns, Guardrails, and Structured Output."
  },
  {
    day: 58, phase: 4, week: 12,
    type: "project", title: "PROJECT 25: Production AI Application with Multiple Design Patterns",
    shortTitle: "AI Patterns in Practice", estimatedTime: "4 hours", difficulty: "expert",
    techPills: ["python", "ai"],
    topics: ["router-pattern-impl", "fallback-chain", "self-critique-loop", "guardrails-impl", "structured-output", "observability"],
    description: "Build a production-grade AI application combining Router, Fallback, Self-Critique, and Guardrails patterns: a robust multi-model research assistant with full observability."
  },
  {
    day: 59, phase: 4, week: 12,
    type: "lesson", title: "Advanced Integration: Connecting Data to Model to Serve to Monitor to Secure",
    shortTitle: "Full-Stack AI Integration", estimatedTime: "4 hours", difficulty: "expert",
    techPills: ["rust", "python", "ai", "gcp", "docker"],
    topics: ["end-to-end-architecture", "data-mesh", "feature-platform", "model-mesh", "observability-stack", "security-posture"],
    description: "Synthesize all 60 days into a coherent full-stack AI system architecture: data mesh to feature platform to model mesh to serving to observability to GitOps to DevSecOps."
  },
  {
    day: 60, phase: 4, week: 12,
    type: "lesson", title: "Course Capstone: 60-Day Review, Portfolio Polish & Career Roadmap",
    shortTitle: "Capstone & Roadmap", estimatedTime: "4 hours", difficulty: "beginner",
    techPills: ["rust", "python", "ai", "gcp", "docker"],
    topics: ["portfolio-review", "career-roadmap", "open-source-contributions", "interview-prep", "community", "next-steps"],
    description: "Complete the 60-day journey: review all 25 projects, polish your portfolio, prepare for senior AI/ML engineering interviews, and chart your path into research and principal engineering."
  }
];

export const PHASES = {
  1: {
    title: "Phase 1: Foundations",
    subtitle: "Rust + Python + Docker + TensorFlow + PyTorch",
    icon: "🦀", color: "var(--clr-rust)", gradient: "var(--grad-rust)",
    days: [1, 15],
    description: "Build unshakeable foundations: Rust's ownership model, advanced Python meta-programming, Docker microservices, TensorFlow production patterns, and PyTorch mastery — 15 days, no filler."
  },
  2: {
    title: "Phase 2: AI + Rust for ML",
    subtitle: "HuggingFace Deep Dive + Candle + Burn + SLMs + ML Engineering",
    icon: "🤖", color: "var(--clr-purple)", gradient: "var(--grad-ai)",
    days: [16, 28],
    description: "Full HuggingFace ecosystem deep dive, Rust-native ML with Candle and Burn, small language model fine-tuning, PyO3 interop, and production ML engineering patterns."
  },
  3: {
    title: "Phase 3: AI Engineering & GCP",
    subtitle: "RAG + Agents + LLMOps + Frontier Research + GCP",
    icon: "☁️", color: "var(--clr-cyan)", gradient: "var(--grad-quantum)",
    days: [29, 40],
    description: "Production AI Engineering: multi-document RAG, LangGraph agents, LLMOps, QLoRA fine-tuning, frontier research (DeepSeek, MiMo, Claude Code), and GCP Cloud Run deployment."
  },
  4: {
    title: "Phase 4: Operations Excellence & Design Patterns",
    subtitle: "Algorithms · System Design · DevOps · MLOps · AIOps · DataOps · GitOps · DevSecOps · ML/AI Patterns",
    icon: "⚙️", color: "#f59e0b", gradient: "linear-gradient(135deg,#f59e0b,#ef4444)",
    days: [41, 60],
    description: "Master the full operational stack: algorithmic thinking in Rust, distributed system design, DevOps/MLOps automation, AIOps & DataOps pipelines, GitOps deployment, DevSecOps security hardening, and ML/AI design patterns — 20 days to engineering excellence."
  }
};

export const TECH_CARDS = [
  { icon: "🦀", name: "Rust", desc: "Ownership, async/Tokio, Axum APIs, Polars, ndarray, linfa", accent: "var(--grad-rust)", pill: "rust" },
  { icon: "🐍", name: "Python", desc: "Advanced metaprogramming, async, Pydantic v2, type system", accent: "linear-gradient(135deg,#3b82f6,#60a5fa)", pill: "python" },
  { icon: "🐳", name: "Docker & FastAPI", desc: "Containerized microservices, multi-stage builds, Postman", accent: "var(--grad-blockchain)", pill: "docker" },
  { icon: "🧠", name: "TensorFlow", desc: "Custom training loops, GradientTape, tf.data, Keras APIs", accent: "linear-gradient(135deg,#f59e0b,#fbbf24)", pill: "tf" },
  { icon: "🔥", name: "PyTorch", desc: "Autograd, Lightning, LoRA fine-tuning, torch.compile", accent: "linear-gradient(135deg,#ec4899,#f43f5e)", pill: "pytorch" },
  { icon: "🤗", name: "HuggingFace", desc: "Full ecosystem: Hub, Transformers, Datasets, PEFT, TRL, Spaces", accent: "linear-gradient(135deg,#f59e0b,#ec4899)", pill: "ai" },
  { icon: "🕯️", name: "Candle & Burn", desc: "Rust-native ML frameworks, GGUF inference, WGPU training", accent: "linear-gradient(135deg,#10b981,#34d399)", pill: "candle" },
  { icon: "🤖", name: "AI Engineering", desc: "RAG, LangGraph agents, LLMOps, LiteLLM, RAGAS, QLoRA", accent: "var(--grad-ai)", pill: "ai" },
  { icon: "☁️", name: "GCP Cloud", desc: "Vertex AI, BigQuery ML, Cloud Run, Artifact Registry", accent: "linear-gradient(135deg,#00d4ff,#06b6d4)", pill: "gcp" },
  { icon: "🔬", name: "Frontier Research", desc: "DeepSeek V4, MiMo AI, MiniMax M3, Claude Code, Diffusion LMs", accent: "linear-gradient(135deg,#8b5cf6,#a78bfa)", pill: "ai" },
  { icon: "⚡", name: "Algorithms & System Design", desc: "Graphs, DP, CAP theorem, sharding, distributed ML systems", accent: "linear-gradient(135deg,#f59e0b,#ef4444)", pill: "algorithms" },
  { icon: "🔄", name: "DevOps & MLOps", desc: "CI/CD, Terraform, MLflow, DVC, Evidently, Feast feature stores", accent: "linear-gradient(135deg,#22c55e,#16a34a)", pill: "devops" },
  { icon: "🗄️", name: "AIOps & DataOps", desc: "Anomaly detection, Airflow DAGs, dbt models, Great Expectations", accent: "linear-gradient(135deg,#06b6d4,#0284c7)", pill: "dataops" },
  { icon: "🔱", name: "GitOps & Platform Eng", desc: "ArgoCD, Flux, Backstage, golden paths, progressive delivery", accent: "linear-gradient(135deg,#a855f7,#7c3aed)", pill: "gitops" },
  { icon: "🛡️", name: "DevSecOps", desc: "Trivy, Snyk, OWASP ZAP, SBOM, zero trust, Falco runtime", accent: "linear-gradient(135deg,#ef4444,#dc2626)", pill: "security" },
  { icon: "🎨", name: "ML & AI Design Patterns", desc: "Feature stores, router/fallback/ensemble, guardrails, RAG patterns", accent: "linear-gradient(135deg,#8b5cf6,#ec4899)", pill: "patterns" }
];

export const START_DATE = new Date("2026-07-01");

(function() {
  const wdNames = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  let curr = new Date(START_DATE);
  curr.setHours(0,0,0,0);
  for (let i = 0; i < SYLLABUS.length; i++) {
    while (curr.getDay() === 0 || curr.getDay() === 6) curr.setDate(curr.getDate() + 1);
    const y = curr.getFullYear();
    const m = String(curr.getMonth()+1).padStart(2,'0');
    const d = String(curr.getDate()).padStart(2,'0');
    SYLLABUS[i].date = `${y}-${m}-${d}`;
    SYLLABUS[i].weekday = wdNames[curr.getDay()];
    curr.setDate(curr.getDate() + 1);
  }
})();
