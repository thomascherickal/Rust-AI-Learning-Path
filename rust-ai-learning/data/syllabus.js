// ═══════════════════════════════════════════════════════════════
// SYLLABUS DATA — 90-Day Intensive Curriculum
// Non-linear: every stage is accessible at any time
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
    type: "lesson", title: "Cybersecurity & SecOps: Threat Modeling, SAST/DAST & Zero Trust",
    shortTitle: "Security & SecOps", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["rust", "python", "docker"],
    topics: ["stride-threat-modeling", "owasp-top-10", "sast", "dast", "zero-trust", "sbom", "secrets-management", "falco"],
    description: "Apply security-first engineering: STRIDE threat modeling, OWASP Top 10 mitigations, SAST/DAST pipeline integration, zero trust architecture, SBOM generation, and runtime security with Falco."
  },
  {
    day: 54, phase: 4, week: 11,
    type: "project", title: "PROJECT 23: SecOps Pipeline — Trivy, Snyk & OWASP ZAP Integration",
    shortTitle: "SecOps Pipeline", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["docker", "python", "rust"],
    topics: ["trivy-scanning", "snyk-audit", "owasp-zap", "secrets-detection", "cosign-signing", "sbom-syft"],
    description: "Build a complete SecOps pipeline: container scanning with Trivy, dependency auditing with Snyk, DAST testing with OWASP ZAP, image signing with Cosign, and SBOM with Syft."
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
    description: "Synthesize all 60 days into a coherent full-stack AI system architecture: data mesh to feature platform to model mesh to serving to observability to GitOps to SecOps."
  },
  {
    day: 60, phase: 4, week: 12,
    type: "lesson", title: "Phase 1–4 Capstone: Review, Portfolio Polish & Career Roadmap",
    shortTitle: "Capstone & Roadmap", estimatedTime: "4 hours", difficulty: "beginner",
    techPills: ["rust", "python", "ai", "gcp", "docker"],
    topics: ["portfolio-review", "career-roadmap", "open-source-contributions", "interview-prep", "community", "next-steps"],
    description: "Complete the first 60 days: review all 25 projects, polish your portfolio, and chart your path into the advanced stages of LLM Engineering, SLM, Local AI, and career launch."
  },

  // ═══════════════ PHASE 5: LLM ENGINEERING (Days 61–70) ═══════════════
  {
    day: 61, phase: 5, week: 13,
    type: "lesson", title: "LLM Engineering Foundations: Architecture, Tokenomics & API Design",
    shortTitle: "LLM Foundations", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["python", "ai", "llm"],
    topics: ["llm-architecture", "tokenomics", "context-windows", "openai-api", "anthropic-api", "gemini-api", "api-design"],
    description: "Master LLM Engineering fundamentals: how large models differ architecturally from SLMs, tokenomics and cost modeling, context window management, and unified API design across OpenAI, Anthropic, and Gemini."
  },
  {
    day: 62, phase: 5, week: 13,
    type: "lesson", title: "Advanced Prompt Engineering: Chain-of-Thought, Few-Shot & Structured Output",
    shortTitle: "Advanced Prompting", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["python", "ai", "llm"],
    topics: ["chain-of-thought", "few-shot", "zero-shot", "structured-output", "json-mode", "function-calling", "system-prompts"],
    description: "Master advanced prompting techniques: chain-of-thought reasoning, few-shot exemplars, structured JSON output via function calling, system prompt design, and prompt injection defense."
  },
  {
    day: 63, phase: 5, week: 13,
    type: "project", title: "PROJECT 26: Production Prompt Pipeline with LiteLLM + Guardrails",
    shortTitle: "Prompt Pipeline", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai", "llm"],
    topics: ["litellm-gateway", "guardrails-ai", "prompt-versioning", "fallback-chains", "rate-limiting", "cost-tracking"],
    description: "Build a production-grade prompt pipeline: LiteLLM unified gateway with fallback chains, Guardrails AI validation, prompt versioning with Git, rate limiting, and per-request cost tracking."
  },
  {
    day: 64, phase: 5, week: 13,
    type: "lesson", title: "LLM Fine-Tuning Strategies: Full Fine-Tune, LoRA, QLoRA & DPO",
    shortTitle: "LLM Fine-Tuning", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["pytorch", "python", "ai", "llm"],
    topics: ["full-fine-tuning", "lora", "qlora", "dpo", "rpo", "sft", "orpo", "instruction-tuning"],
    description: "Compare LLM fine-tuning strategies: when to use full fine-tuning vs. LoRA vs. QLoRA, implement DPO/ORPO preference alignment, and build instruction-following datasets from scratch."
  },
  {
    day: 65, phase: 5, week: 14,
    type: "project", title: "PROJECT 27: Fine-Tune LLaMA/Mistral with DPO + Deploy Inference API",
    shortTitle: "LLM DPO Fine-Tune", estimatedTime: "4 hours", difficulty: "expert",
    techPills: ["pytorch", "python", "ai", "llm"],
    topics: ["llama-factory", "dpo-training", "preference-dataset", "trl-dpo", "vllm-serving", "openai-compatible-api"],
    description: "Fine-tune a LLaMA-3 or Mistral model using DPO with LLaMA Factory, curate a preference dataset, and deploy the resulting model with vLLM behind an OpenAI-compatible FastAPI endpoint."
  },
  {
    day: 66, phase: 5, week: 14,
    type: "lesson", title: "LLM Evaluation: HELM, LM Eval Harness & Custom Benchmarks",
    shortTitle: "LLM Evaluation", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai", "llm"],
    topics: ["helm", "lm-eval-harness", "mmlu", "gsm8k", "custom-evals", "ragas", "faithfulness", "relevance"],
    description: "Evaluate LLMs rigorously: run HELM and LM Evaluation Harness benchmarks, design custom domain-specific evals, measure RAG faithfulness and relevance with RAGAS, and report results."
  },
  {
    day: 67, phase: 5, week: 14,
    type: "lesson", title: "LLM Security: Prompt Injection, Jailbreaks & Red-Teaming",
    shortTitle: "LLM Security", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai", "llm"],
    topics: ["prompt-injection", "jailbreaking", "red-teaming", "nemo-guardrails", "llm-firewall", "content-moderation", "safety-layers"],
    description: "Harden LLM deployments: understand prompt injection vectors, jailbreak taxonomies, implement NeMo Guardrails content policies, build an LLM firewall, and conduct systematic red-teaming."
  },
  {
    day: 68, phase: 5, week: 14,
    type: "project", title: "PROJECT 28: LLM Gateway with Auth, Rate Limits & Observability",
    shortTitle: "LLM Gateway", estimatedTime: "4 hours", difficulty: "expert",
    techPills: ["python", "ai", "llm", "docker"],
    topics: ["llm-proxy", "jwt-auth", "rate-limiting", "langfuse-tracing", "cost-allocation", "multi-tenant", "request-logging"],
    description: "Build an enterprise LLM gateway: JWT authentication, per-user rate limiting, multi-tenant cost allocation, full request/response logging with Langfuse, and fallback routing across providers."
  },
  {
    day: 69, phase: 5, week: 15,
    type: "lesson", title: "Multimodal LLMs: Vision, Audio & Code Understanding",
    shortTitle: "Multimodal LLMs", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai", "llm"],
    topics: ["gpt-4o", "gemini-pro-vision", "claude-3-vision", "image-understanding", "audio-llm", "code-llm", "multimodal-rag"],
    description: "Harness multimodal LLMs: GPT-4o vision pipelines, Gemini Pro image understanding, Claude 3 document analysis, audio transcription with Whisper, and multimodal RAG systems."
  },
  {
    day: 70, phase: 5, week: 15,
    type: "project", title: "PROJECT 29: Production RAG + Multimodal LLM Application",
    shortTitle: "Multimodal RAG App", estimatedTime: "4 hours", difficulty: "expert",
    techPills: ["python", "ai", "llm", "docker"],
    topics: ["multimodal-indexing", "image-embeddings", "pdf-extraction", "vision-llm", "hybrid-search", "streaming-response"],
    description: "Ship a production multimodal RAG application: index PDFs and images, embed visual content, implement hybrid text+image search, and stream responses via a vision LLM backend."
  },

  // ═══════════════ PHASE 6: SLM ENGINEERING & DEPLOYMENT (Days 71–75) ═══════════════
  {
    day: 71, phase: 6, week: 15,
    type: "lesson", title: "SLM Deep Dive: Phi-4, Gemma-3, Qwen-3 & SmolLM Architecture",
    shortTitle: "SLM Architecture", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["pytorch", "python", "ai", "slm"],
    topics: ["phi-4-mini", "gemma-3-2b", "qwen3-1b", "smollm", "grouped-query-attention", "sliding-window-attn", "model-merging"],
    description: "Deep architectural analysis of modern SLMs: Phi-4-mini's curriculum training, Gemma-3 2B's multi-query attention, Qwen3-1B MoE, SmolLM2 design, and model merging with SLERP/TIES."
  },
  {
    day: 72, phase: 6, week: 15,
    type: "project", title: "PROJECT 30: SLM Fine-Tune with Unsloth + GGUF Export & Quantize",
    shortTitle: "SLM Unsloth Fine-Tune", estimatedTime: "4 hours", difficulty: "expert",
    techPills: ["pytorch", "python", "ai", "slm"],
    topics: ["unsloth", "gguf-export", "q4-k-m-quantization", "llama-cpp", "benchmark-before-after", "task-specific-dataset"],
    description: "Fine-tune a Phi-4-mini or Gemma-3 with Unsloth (2x faster than standard), export to GGUF format, apply Q4_K_M quantization, and benchmark quality vs. size tradeoffs."
  },
  {
    day: 73, phase: 6, week: 16,
    type: "lesson", title: "SLM Deployment: vLLM, TGI & Edge Serving Strategies",
    shortTitle: "SLM Deployment", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai", "slm", "docker"],
    topics: ["vllm", "tgi", "continuous-batching", "paged-attention", "speculative-decoding", "awq", "gptq", "edge-inference"],
    description: "Deploy SLMs at scale: vLLM's PagedAttention and continuous batching, Text Generation Inference (TGI) on GPU, AWQ/GPTQ quantization for edge, and speculative decoding for 2x throughput."
  },
  {
    day: 74, phase: 6, week: 15,
    type: "lesson", title: "SLM for Specialised Domains: Medical, Legal, Code & Enterprise",
    shortTitle: "Domain-Specific SLMs", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "pytorch", "ai"],
    topics: ["biobert", "legal-bert", "codegemma", "domain-adaptation", "lora-adapter-switching", "multitenant"],
    description: "Adapt SLMs for specialised domains: medical Q&A with BioMistral, legal analysis with LexLM, enterprise code review with CodeGemma, and multi-tenant SLM deployment with LoRA adapter switching."
  },
  {
    day: 75, phase: 6, week: 15,
    type: "project", title: "PROJECT 30: Enterprise SLM Platform — Multi-Tenant API with Adapter Management",
    shortTitle: "Enterprise SLM Platform", estimatedTime: "5 hours", difficulty: "expert",
    techPills: ["python", "pytorch", "ai", "docker"],
    topics: ["enterprise-ai", "multitenant-api", "adapter-management", "self-service-ai", "usage-analytics"],
    description: "Build a production enterprise SLM platform: multi-tenant LoRA adapter management, usage analytics, domain-specific safety guardrails, and a self-service portal for customers to upload fine-tuning data."
  },

  // ═══════════════ PHASE 7: LOCAL LLM DEPLOYMENT (Days 76–80) ═══════════════
  {
    day: 76, phase: 7, week: 16,
    type: "lesson", title: "Local LLM Deployment: Ollama, LM Studio, llama.cpp & Jan",
    shortTitle: "Local LLM Setup", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["python", "ai"],
    topics: ["ollama", "lm-studio", "llamacpp-server", "jan", "local-ai", "openai-compatible-api", "hardware-requirements"],
    description: "Deploy LLMs completely locally: Ollama for one-command deployment, LM Studio GUI, llama.cpp server for production, hardware benchmarks per model size, and hybrid routing (local/cloud) for privacy-sensitive applications."
  },
  {
    day: 77, phase: 7, week: 16,
    type: "lesson", title: "Rust for Local LLM Inference: Candle, Mistral.rs & Edge AI",
    shortTitle: "Rust LLM Inference", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["rust", "ai"],
    topics: ["candle", "mistral-rs", "rust-inference", "edge-ai", "wasm-ai", "tokenizers"],
    description: "Implement local LLM inference in Rust with Candle, build a production inference service with mistral.rs, compile to WebAssembly for browser AI, and profile for P99 latency optimisation."
  },
  {
    day: 78, phase: 7, week: 16,
    type: "lesson", title: "RAG with Local Models: Private Knowledge Bases & Offline AI",
    shortTitle: "Local RAG Systems", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["python", "ai"],
    topics: ["local-embeddings", "chromadb-persistence", "offline-rag", "nomic-embed", "document-qa", "pgvector"],
    description: "Build fully local RAG systems: local embeddings with nomic-embed-text, ChromaDB on-disk storage, Ollama for generation, pgvector for production, and offline-capable document Q&A."
  },
  {
    day: 79, phase: 7, week: 16,
    type: "project", title: "PROJECT 31: Complete Local AI Platform — Privacy-First Enterprise Assistant",
    shortTitle: "Local AI Platform", estimatedTime: "5 hours", difficulty: "expert",
    techPills: ["python", "ai", "docker"],
    topics: ["local-ai-platform", "privacy-first", "local-rag", "multi-task-ai", "docker-compose", "streamlit-ui"],
    description: "Build a complete, privacy-first enterprise AI platform running 100% locally: document Q&A, code review, email drafting, and summarisation — all via Docker Compose with Ollama and ChromaDB."
  },
  {
    day: 80, phase: 7, week: 16,
    type: "lesson", title: "Edge AI & WebAssembly: On-Device Models, Browser AI & IoT Deployment",
    shortTitle: "Edge AI & WASM", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["rust", "python", "ai"],
    topics: ["edge-ai", "webllm", "tensorflow-lite", "onnx-runtime-edge", "raspberry-pi", "jetson-nano", "browser-inference"],
    description: "Deploy AI at the edge: run SLMs on Raspberry Pi and Jetson Nano, implement WebLLM for browser-native WebGPU inference, use TensorFlow Lite and ONNX Runtime for IoT, and build real-time AI pipelines."
  },

  // ═══════════════ PHASE 8: INTERVIEW PREP, PORTFOLIO & LINKEDIN (Days 81–90) ═══════════════
  {
    day: 81, phase: 8, week: 17,
    type: "lesson", title: "AI/ML Interview Preparation: Systems Design & ML Fundamentals",
    shortTitle: "Interview: Systems Design", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["python", "ai"],
    topics: ["ml-systems-design", "interview-prep", "llm-design-questions", "ml-coding", "star-method", "behavioral-interview"],
    description: "Apply a structured ML systems design framework to any design question, implement key ML coding problems (attention, beam search, BPM25), and craft compelling STAR stories for AI engineering interviews."
  },
  {
    day: 82, phase: 8, week: 17,
    type: "lesson", title: "Portfolio Building: GitHub Profile, Project READMEs & AI Demo Apps",
    shortTitle: "Portfolio Building", estimatedTime: "4 hours", difficulty: "beginner",
    techPills: ["python", "ai"],
    topics: ["github-profile", "readme-writing", "hf-spaces", "portfolio-website", "demo-deployment", "open-source-contribution"],
    description: "Create a GitHub profile README that showcases your AI expertise, write exceptional project READMEs with the inverted pyramid structure, deploy demos to HuggingFace Spaces, and select your 5 featured projects."
  },
  {
    day: 83, phase: 8, week: 17,
    type: "lesson", title: "LinkedIn Strategy for AI Engineers: Profile, Content & Outreach",
    shortTitle: "LinkedIn Strategy", estimatedTime: "3 hours", difficulty: "beginner",
    techPills: [],
    topics: ["linkedin-optimization", "personal-branding", "technical-content", "recruiter-strategy", "outreach-templates"],
    description: "Build a high-impact LinkedIn presence: optimise your profile for recruiter search, create a 30-day content calendar, write technical posts that go viral, and develop cold outreach templates with 40%+ response rates."
  },
  {
    day: 84, phase: 8, week: 17,
    type: "lesson", title: "Technical Blogging & Thought Leadership for AI Engineers",
    shortTitle: "Technical Blogging", estimatedTime: "3 hours", difficulty: "beginner",
    techPills: [],
    topics: ["technical-writing", "blogging", "seo", "hashnode", "dev-to", "medium", "content-strategy"],
    description: "Build a technical blog that establishes your AI engineering expertise: choose the right platform, write SEO-optimised posts with the BLUF structure, set up a cross-posting workflow, and build your content idea bank."
  },
  {
    day: 85, phase: 8, week: 17,
    type: "project", title: "PROJECT 32: Full Mock Interview Day + Portfolio Review",
    shortTitle: "Mock Interview Day", estimatedTime: "5 hours", difficulty: "intermediate",
    techPills: ["python", "ai"],
    topics: ["mock-interview", "portfolio-audit", "systems-design-practice", "coding-interview", "behavioral-interview"],
    description: "Run a complete mock interview day: ML systems design (45 min), ML coding (45 min), behavioural (30 min), and a full portfolio audit — with scoring rubrics and a structured improvement plan."
  },
  {
    day: 86, phase: 8, week: 18,
    type: "lesson", title: "Open Source Contribution & AI Community Building",
    shortTitle: "Open Source & Community", estimatedTime: "3 hours", difficulty: "beginner",
    techPills: ["python", "rust"],
    topics: ["open-source-contribution", "community-building", "github-contribution", "ai-community", "conference-speaking"],
    description: "Make meaningful contributions to AI open source projects (Candle, mistral.rs, RAGAS), write companion blog posts to amplify impact, join AI communities, and submit a talk proposal to an AI meetup or conference."
  },
  {
    day: 87, phase: 8, week: 18,
    type: "lesson", title: "Negotiation, Compensation Benchmarking & Career Roadmap for AI Engineers",
    shortTitle: "Negotiation & Career Roadmap", estimatedTime: "3 hours", difficulty: "beginner",
    techPills: [],
    topics: ["negotiation", "compensation", "equity", "career-roadmap", "offer-evaluation", "total-compensation"],
    description: "Negotiate your first AI engineering offer confidently: benchmark compensation with Levels.fyi, understand RSU vesting and startup equity, apply the 4-step negotiation framework, and map your 3-year career trajectory."
  },
  {
    day: 88, phase: 8, week: 18,
    type: "project", title: "PROJECT 33: Personal AI Portfolio Website — Your Professional Identity",
    shortTitle: "AI Portfolio Website", estimatedTime: "5 hours", difficulty: "intermediate",
    techPills: ["python", "ai"],
    topics: ["portfolio-website", "personal-branding", "web-deployment", "project-showcase"],
    description: "Build a stunning personal portfolio website: hero, projects, about, blog RSS feed, and contact — deployed live on GitHub Pages with Lighthouse score > 90. Includes a 2-minute demo video."
  },
  {
    day: 89, phase: 8, week: 18,
    type: "project", title: "PROJECT 34: Final Capstone — AI Showcase Application",
    shortTitle: "Final Capstone Project", estimatedTime: "5 hours", difficulty: "expert",
    techPills: ["python", "rust", "ai", "docker"],
    topics: ["capstone", "full-stack-ai", "project-showcase", "deployment", "evaluation"],
    description: "Build a production-quality AI showcase application that demonstrates 5+ skills from this course: RAG, fine-tuning, agents, local deployment, evaluation. Deploy publicly with RAGAS evaluation report."
  },
  {
    day: 90, phase: 8, week: 18,
    type: "lesson", title: "Day 90: Graduation — What You've Built, What Comes Next",
    shortTitle: "Graduation Day", estimatedTime: "3 hours", difficulty: "beginner",
    techPills: [],
    topics: ["reflection", "career-launch", "continuous-learning", "ai-engineer-roadmap"],
    description: "Celebrate 90 days: complete a self-assessment across all 8 phases, review your portfolio, build your 90-day post-graduation action plan, and take stock of what you can now build."
  },

  // ═══════════════ PHASE 9: AI AGENTS (Days 91–100) ═══════════════
  {
    day: 91, phase: 9, week: 19,
    type: "lesson", title: "AI Agent Foundations: Architectures, ReAct & Planning Loops",
    shortTitle: "Agent Foundations", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["agent-architectures", "react-pattern", "planning-loops", "perception-action-cycle", "tool-use", "agent-taxonomy"],
    description: "Build a rigorous mental model of AI agents: the perceive-plan-act-reflect loop, ReAct prompting, planning strategies (linear, tree, graph), and a taxonomy of agent architectures used in production."
  },
  {
    day: 92, phase: 9, week: 19,
    type: "lesson", title: "Agent Memory Systems: Short-Term, Long-Term & Episodic Memory",
    shortTitle: "Agent Memory Systems", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["working-memory", "episodic-memory", "long-term-memory", "vector-memory", "memory-consolidation", "context-compression"],
    description: "Design agent memory architectures: working memory buffers, episodic memory for past trajectories, long-term vector memory, and memory consolidation/summarisation strategies for long-running agents."
  },
  {
    day: 93, phase: 9, week: 19,
    type: "project", title: "PROJECT 35: Multi-Tool Autonomous Research Agent",
    shortTitle: "Research Agent", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["web-search-tool", "code-execution-tool", "citation-tracking", "structured-reporting", "tool-routing"],
    description: "Build an autonomous research agent from scratch: web search, code execution, and document retrieval tools, a planning loop with self-correction, and a structured, cited final report."
  },
  {
    day: 94, phase: 9, week: 19,
    type: "lesson", title: "Multi-Agent Orchestration: CrewAI, AutoGen & Swarm Patterns",
    shortTitle: "Multi-Agent Orchestration", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["crewai", "autogen", "swarm-pattern", "role-based-agents", "agent-handoffs", "supervisor-pattern"],
    description: "Coordinate teams of specialised agents: role-based crews with CrewAI, conversable agents with AutoGen, supervisor/worker hierarchies, and lightweight handoff patterns for agent swarms."
  },
  {
    day: 95, phase: 9, week: 19,
    type: "project", title: "PROJECT 36: Multi-Agent Collaborative System with Handoffs",
    shortTitle: "Multi-Agent System", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["crewai-crew", "agent-handoffs", "shared-state", "task-delegation", "conflict-resolution"],
    description: "Build a collaborative multi-agent system: a supervisor agent that delegates to specialist researcher, coder, and reviewer agents, with shared state and explicit handoff protocols."
  },
  {
    day: 96, phase: 9, week: 20,
    type: "lesson", title: "Agent Evaluation & Observability: Tracing, Benchmarks & Failure Analysis",
    shortTitle: "Agent Evaluation", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["agent-tracing", "trajectory-evaluation", "agentbench", "gaia-benchmark", "failure-taxonomy", "langfuse-agents"],
    description: "Evaluate agents rigorously: instrument full trajectories with tracing, benchmark against AgentBench/GAIA-style tasks, and build a failure taxonomy to diagnose planning vs. tool-use vs. reasoning errors."
  },
  {
    day: 97, phase: 9, week: 20,
    type: "project", title: "PROJECT 37: Agent Evaluation Harness with Trajectory Scoring",
    shortTitle: "Agent Eval Harness", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["trajectory-scoring", "llm-as-judge", "regression-suite", "trace-visualization", "eval-dashboard"],
    description: "Build an evaluation harness for your agents: an LLM-as-judge trajectory scorer, a regression test suite of tasks, trace visualisation, and a dashboard tracking success rate over time."
  },
  {
    day: 98, phase: 9, week: 20,
    type: "lesson", title: "Advanced Agent Patterns: Reflection, Self-Correction & Tree-of-Thought Planning",
    shortTitle: "Advanced Agent Patterns", estimatedTime: "4 hours", difficulty: "expert",
    techPills: ["python", "ai"],
    topics: ["reflexion", "self-correction", "tree-of-thought", "monte-carlo-planning", "critic-agent", "voting-ensembles"],
    description: "Master advanced reasoning patterns: Reflexion-style self-correction loops, Tree-of-Thought planning with backtracking, critic agents, and voting ensembles for higher-reliability decisions."
  },
  {
    day: 99, phase: 9, week: 20,
    type: "lesson", title: "Agentic RAG & Computer-Use Agents: Browsing, GUI Automation & Tool Synthesis",
    shortTitle: "Agentic RAG & Computer-Use", estimatedTime: "4 hours", difficulty: "expert",
    techPills: ["python", "ai"],
    topics: ["agentic-rag", "computer-use", "browser-automation", "playwright-agents", "dynamic-tool-synthesis", "gui-grounding"],
    description: "Extend agents beyond text: agentic RAG that plans its own retrieval steps, computer-use agents that browse and operate GUIs with Playwright, and agents that synthesise new tools on the fly."
  },
  {
    day: 100, phase: 9, week: 20,
    type: "project", title: "PROJECT 38: Capstone — Production-Grade Autonomous Agent Platform",
    shortTitle: "Agent Platform Capstone", estimatedTime: "5 hours", difficulty: "expert",
    techPills: ["python", "ai", "docker"],
    topics: ["agent-platform", "multi-agent-orchestration", "memory-store", "eval-harness", "observability", "deployment"],
    description: "Synthesise Days 91–99 into a deployable agent platform: multi-agent orchestration, persistent memory, tool registry, tracing/observability, an evaluation harness, and a Dockerised deployment."
  },

  // ═══════════════ PHASE 10: CLAUDE CODE (Days 101–105) ═══════════════
  {
    day: 101, phase: 10, week: 21,
    type: "lesson", title: "Claude Code Fundamentals: CLI, Subagents, Tools & the Permission Model",
    shortTitle: "Claude Code Fundamentals", estimatedTime: "3 hours", difficulty: "intermediate",
    techPills: ["python", "ai"],
    topics: ["claude-code-cli", "subagents", "tool-permissions", "plan-mode", "context-management", "claude-md"],
    description: "Set up and master Claude Code as a daily agentic coding driver: the CLI workflow, subagents, the tool permission model, plan mode, context/compaction behaviour, and effective CLAUDE.md files."
  },
  {
    day: 102, phase: 10, week: 21,
    type: "lesson", title: "Claude Code Skills, Hooks & MCP Servers: Extending the Agent",
    shortTitle: "Skills, Hooks & MCP", estimatedTime: "3 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["claude-code-skills", "hooks", "mcp-servers", "slash-commands", "custom-agents", "settings-json"],
    description: "Extend Claude Code's capabilities: author reusable Skills, wire up lifecycle hooks for guardrails and automation, connect MCP servers for external tools, and design custom subagents and slash commands."
  },
  {
    day: 103, phase: 10, week: 21,
    type: "project", title: "PROJECT 39: Build a Custom Claude Code Skill & Subagent Workflow",
    shortTitle: "Custom Skill & Subagent", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["skill-authoring", "subagent-design", "hook-scripting", "workflow-automation", "team-conventions"],
    description: "Author a complete custom Skill for a real workflow (e.g. code review or test scaffolding), pair it with a purpose-built subagent, and add hooks that enforce your team's conventions automatically."
  },
  {
    day: 104, phase: 10, week: 21,
    type: "lesson", title: "Loop Engineering: Autonomous Loops, Scheduled Agents & Self-Pacing Workflows",
    shortTitle: "Loop Engineering", estimatedTime: "3 hours", difficulty: "advanced",
    techPills: ["python", "ai"],
    topics: ["autonomous-loops", "self-pacing", "cron-agents", "wakeup-scheduling", "long-running-agents", "guardrails-for-loops"],
    description: "Engineer autonomous agent loops: dynamic self-pacing vs. fixed-interval loops, scheduled/cron-driven agents, safe long-running workflows, and the guardrails that keep unattended loops from running away."
  },
  {
    day: 105, phase: 10, week: 21,
    type: "project", title: "PROJECT 40: Capstone — Autonomous Development Loop with Claude Code",
    shortTitle: "Autonomous Loop Capstone", estimatedTime: "5 hours", difficulty: "expert",
    techPills: ["python", "ai", "docker"],
    topics: ["end-to-end-loop", "scheduled-agent", "custom-skills", "hooks", "observability", "final-capstone"],
    description: "Ship a complete autonomous development loop: a scheduled Claude Code agent running a custom Skill and subagent pipeline, with hooks for safety, logging for observability, and a final course capstone write-up."
  },
  {
    day: 106, phase: 11, week: 22,
    type: "project", title: "PROJECT 41: Go Dev Environment & Tooling",
    shortTitle: "Go Env & Tooling", estimatedTime: "4 hours", difficulty: "beginner",
    techPills: ["golang", "docker"],
    topics: ["go-toolchain", "go-modules", "docker", "golangci-lint", "workspaces"],
    description: "Set up the Go development environment, understand modules and workspaces, configure golangci-lint, and dockerize a basic Go application."
  },
  {
    day: 107, phase: 11, week: 22,
    type: "lesson", title: "Go Syntax, Basic Types, Control Flow & Functions",
    shortTitle: "Go Syntax & Types", estimatedTime: "4 hours", difficulty: "beginner",
    techPills: ["golang"],
    topics: ["syntax", "types", "control-flow", "functions", "multiple-returns"],
    description: "Master basic Go syntax: variable declarations, standard types, control flow structures, and writing functions with multiple return values."
  },
  {
    day: 108, phase: 11, week: 22,
    type: "lesson", title: "Pointers, Structs, Arrays, Slices & Maps in Go",
    shortTitle: "Data Structures in Go", estimatedTime: "4 hours", difficulty: "beginner",
    techPills: ["golang"],
    topics: ["pointers", "structs", "arrays", "slices", "maps", "memory-layout"],
    description: "Understand Go's data containers: pointers, custom structs, arrays, dynamic slices, key-value maps, and memory allocations."
  },
  {
    day: 109, phase: 11, week: 22,
    type: "project", title: "PROJECT 42: CLI Task Manager in Go",
    shortTitle: "Go CLI Task Manager", estimatedTime: "4 hours", difficulty: "beginner",
    techPills: ["golang"],
    topics: ["cli-flags", "json-storage", "file-io", "struct-tagging", "error-handling"],
    description: "Build a command-line task manager in Go that parses flags, performs file I/O, and serializes task data to JSON."
  },
  {
    day: 110, phase: 11, week: 22,
    type: "lesson", title: "Methods, Interfaces & Object-Oriented Patterns in Go",
    shortTitle: "Methods & Interfaces", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["golang"],
    topics: ["methods", "interfaces", "struct-embedding", "polymorphism", "implicit-satisfaction"],
    description: "Master Go's approach to polymorphism: custom methods on structures, implicit interface satisfaction, and composition via struct embedding."
  },
  {
    day: 111, phase: 11, week: 23,
    type: "project", title: "PROJECT 43: Go Concurrent Programming — Goroutines & Channels",
    shortTitle: "Goroutines & Channels", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["golang"],
    topics: ["goroutines", "channels", "select-statement", "buffered-channels", "concurrency"],
    description: "Implement core concurrent patterns: launching lightweight goroutines, passing data via channels, and orchestrating multiple channels using select."
  },
  {
    day: 112, phase: 11, week: 23,
    type: "lesson", title: "Synchronization Primitives & the Go Race Detector",
    shortTitle: "Go Synchronization", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["golang"],
    topics: ["sync-mutex", "sync-waitgroup", "sync-once", "atomic", "race-detector"],
    description: "Master shared memory access using standard sync primitives: Mutexes, WaitGroups, Once patterns, atomic operations, and detecting races."
  },
  {
    day: 113, phase: 11, week: 23,
    type: "lesson", title: "Defer, Panic, Recover & Custom Error Handling in Go",
    shortTitle: "Errors & Panic in Go", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["golang"],
    topics: ["defer", "panic", "recover", "error-interface", "sentinel-errors", "errors-wrap"],
    description: "Learn Go error handling conventions: defer for resource cleanup, panic and recover for exceptions, sentinel errors, and wrapping errors."
  },
  {
    day: 114, phase: 11, week: 23,
    type: "project", title: "PROJECT 44: Concurrent Web Scraper / Crawler in Go",
    shortTitle: "Concurrent Web Scraper", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["golang"],
    topics: ["http-client", "html-parsing", "concurrency-limits", "sync-map", "rate-limiting"],
    description: "Build a fast concurrent web scraper in Go that limits request concurrency, handles rate limits, and aggregates extracted page data."
  },
  {
    day: 115, phase: 11, week: 23,
    type: "lesson", title: "Go Modules, Package Structure & Testing Foundations",
    shortTitle: "Modules & Testing", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["golang"],
    topics: ["module-design", "internal-packages", "testing-package", "table-driven-tests", "benchmarking"],
    description: "Configure proper Go package layout, hide logic using internal packages, write table-driven unit tests, and measure speed using standard benchmarks."
  },
  {
    day: 116, phase: 11, week: 24,
    type: "project", title: "PROJECT 45: REST API in Go with net/http",
    shortTitle: "net/http REST API", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["golang"],
    topics: ["net-http", "routing", "request-parsing", "middleware", "json-writing"],
    description: "Construct a clean HTTP REST API from scratch using only Go's net/http package, handling routing, middleware, and request/response serialization."
  },
  {
    day: 117, phase: 11, week: 24,
    type: "lesson", title: "Database Access in Go: database/sql & pgx Connection Pools",
    shortTitle: "Database Access in Go", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["golang"],
    topics: ["database-sql", "pgx-pool", "sql-queries", "transactions", "migrations"],
    description: "Connect to databases using pgx and database/sql, use connection pools, write SQL queries safely against injection, and manage database transactions."
  },
  {
    day: 118, phase: 11, week: 24,
    type: "lesson", title: "Go Context Package: Timeouts, Cancellations & Metadata",
    shortTitle: "Go Context Package", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["golang"],
    topics: ["context-withtimeout", "context-withcancel", "metadata-propagation", "http-context", "goroutine-leaks"],
    description: "Master context propagation to handle request timeouts, bubble up cancellations, store scoped metadata, and prevent goroutine memory leaks."
  },
  {
    day: 119, phase: 11, week: 24,
    type: "project", title: "PROJECT 46: High-Performance Concurrent Web Server with DB Persistence",
    shortTitle: "High-Perf DB Server", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang"],
    topics: ["pgxpool", "sql-transactions", "concurrency-pooling", "graceful-shutdown", "context-handling"],
    description: "Assemble a robust Go server that handles heavy request concurrency, runs database transactions, propagates context timeouts, and performs clean shutdown."
  },
  {
    day: 120, phase: 11, week: 24,
    type: "lesson", title: "Go Reflection, Generics & Metaprogramming",
    shortTitle: "Reflection & Generics", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang"],
    topics: ["reflect-package", "generics-type-params", "type-constraints", "any-interface", "code-generation"],
    description: "Deep dive into dynamic Go: inspect structures via reflection, build reusable structures with Generics (type parameters/constraints), and compile-time code generation."
  },
  {
    day: 121, phase: 11, week: 25,
    type: "project", title: "PROJECT 47: gRPC Microservices with Protobuf in Go",
    shortTitle: "Go gRPC Microservices", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang"],
    topics: ["protobuf", "grpc-server", "grpc-client", "streaming-rpc", "grpc-middleware"],
    description: "Build an efficient RPC microservice architecture using Protocol Buffers, unary and streaming gRPC methods, and client/server interceptor middlewares."
  },
  {
    day: 122, phase: 11, week: 25,
    type: "lesson", title: "Advanced Concurrency Patterns: Worker Pools, Pipelines & Fan-Out",
    shortTitle: "Advanced Concurrency", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang"],
    topics: ["worker-pools", "fan-in-fan-out", "pipeline-pattern", "context-cancel-pipeline", "generator-pattern"],
    description: "Write highly complex async pipelines: map-reduce worker pools, data streaming pipelines, fan-in/fan-out models, and clean pipeline cancellation."
  },
  {
    day: 123, phase: 11, week: 25,
    type: "lesson", title: "Go Garbage Collection, Memory Tuning & Profiling",
    shortTitle: "GC & Profiling in Go", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang"],
    topics: ["garbage-collector", "gc-tuning", "pprof-profiling", "go-tool-trace", "escape-analysis"],
    description: "Profile Go memory and CPU bottlenecks: understand Go escape analysis, configure GC variables, analyze pprof profiles, and inspect runtime traces."
  },
  {
    day: 124, phase: 11, week: 25,
    type: "project", title: "PROJECT 48: High-Throughput PubSub / Message Queue Server in Go",
    shortTitle: "Go PubSub Server", estimatedTime: "4 hours", difficulty: "expert",
    techPills: ["golang"],
    topics: ["pubsub-pattern", "thread-safety", "broadcast-channels", "backpressure", "metrics-exporter"],
    description: "Implement a highly optimized, custom PubSub / message broker in Go featuring topic channels, thread-safe message delivery, and client backpressure handles."
  },
  {
    day: 125, phase: 11, week: 25,
    type: "lesson", title: "Clean Architecture & Dependency Injection in Go",
    shortTitle: "Clean Architecture", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang"],
    topics: ["clean-architecture", "dependency-injection", "wire-tool", "repository-pattern", "domain-driven-design"],
    description: "Organize large Go codebases: enforce boundary interfaces (repositories/use-cases), automate dependencies using compile-time Google Wire code generator."
  },
  {
    day: 126, phase: 11, week: 26,
    type: "project", title: "PROJECT 49: CLI App with Cobra and Viper",
    shortTitle: "Cobra & Viper CLI", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["golang"],
    topics: ["cobra-cli", "viper-config", "subcommands", "env-variables", "config-files"],
    description: "Build a production-grade command line interface using Cobra, managing configurations via Viper, reading configs from YAML files and environment variables."
  },
  {
    day: 127, phase: 11, week: 26,
    type: "lesson", title: "Go Web Frameworks (Gin/Fiber/Echo) & GORM/Ent ORMs",
    shortTitle: "Go Frameworks & ORMs", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["golang"],
    topics: ["gin-framework", "fiber-framework", "gorm", "ent-orm", "orm-schema-modeling"],
    description: "Explore the Go HTTP ecosystem: compare Gin and Fiber routing engines, model relational data, and perform database migrations with GORM and Ent."
  },
  {
    day: 128, phase: 11, week: 26,
    type: "lesson", title: "Logging, Metrics & Observability in Go: Zap, Prometheus & OpenTelemetry",
    shortTitle: "Go Observability Stack", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang"],
    topics: ["zap-logger", "prometheus-exporter", "opentelemetry", "metrics-tracing", "span-context"],
    description: "Instrument your Go app for telemetry: configure high-speed Zap structured logging, export Prometheus metrics, and propagate OpenTelemetry span contexts."
  },
  {
    day: 129, phase: 11, week: 26,
    type: "project", title: "PROJECT 50: Observability-Enabled REST API with Gin & OpenTelemetry",
    shortTitle: "Observed Gin API", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang"],
    topics: ["gin-middleware", "zap-structured-logs", "otel-http", "prometheus-metrics", "trace-headers"],
    description: "Deploy a Gin REST API equipped with Zap logger middleware, Prometheus endpoint exporter, and OpenTelemetry instrumentation tracing request lifecycles."
  },
  {
    day: 130, phase: 11, week: 26,
    type: "lesson", title: "Serialization Formats in Go: Protobuf, MsgPack & Gob",
    shortTitle: "Go Serialization", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["golang"],
    topics: ["protobuf-serialization", "msgpack", "gob-encoder", "benchmarking-formats", "zero-copy-deserialization"],
    description: "Benchmark data serialization speeds and payload sizes: compare standard JSON with MsgPack, binary Gob encoders, and ProtoBuf payloads in Go."
  },
  {
    day: 131, phase: 11, week: 27,
    type: "project", title: "PROJECT 51: Custom Go SDK / API Client for OpenAI & Gemini APIs",
    shortTitle: "Custom AI Go SDK", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang", "ai"],
    topics: ["http-requests-stream", "openai-api-go", "gemini-api-go", "streaming-json", "client-retries"],
    description: "Write a high-reliability Go wrapper/SDK client that interacts with OpenAI and Gemini API endpoints, supporting streaming JSON token responses."
  },
  {
    day: 132, phase: 11, week: 27,
    type: "lesson", title: "LLM Orchestration in Go: LangChainGo & Ollama Go API",
    shortTitle: "LLM Orchestration in Go", estimatedTime: "4 hours", difficulty: "intermediate",
    techPills: ["golang", "ai"],
    topics: ["langchaingo", "ollama-go-client", "prompt-templates", "chains", "llm-agents"],
    description: "Integrate LLMs in Go: build prompt templates and chains via LangChainGo, and launch local LLM models locally via the Ollama Go client library."
  },
  {
    day: 133, phase: 11, week: 27,
    type: "lesson", title: "Vector Databases in Go: Qdrant, Milvus & PGVector Client Interop",
    shortTitle: "Vector Databases in Go", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang", "ai"],
    topics: ["qdrant-go-sdk", "milvus-go-sdk", "pgvector-go", "vector-embeddings", "metadata-filters"],
    description: "Perform semantic database searches in Go: store embeddings and execute ANNs using Qdrant/Milvus official Go SDKs and pgvector SQL clients."
  },
  {
    day: 134, phase: 11, week: 27,
    type: "project", title: "PROJECT 52: Multi-Document RAG System in Go with Qdrant",
    shortTitle: "Multi-Doc Go RAG", estimatedTime: "5 hours", difficulty: "expert",
    techPills: ["golang", "ai"],
    topics: ["langchaingo-rag", "qdrant-vectors", "pdf-parsing", "semantic-search", "concurrency-ingestion"],
    description: "Build an offline RAG engine in Go: concurrently parse documents, generate embeddings, store vector indexes in Qdrant, query context, and synthesize answers."
  },
  {
    day: 135, phase: 11, week: 27,
    type: "lesson", title: "Graduation, Go AI Deployments & Performance Optimization",
    shortTitle: "Go AI Deployments", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang", "ai"],
    topics: ["cloud-run-deployment", "docker-multi-stage-go", "concurrency-tuning", "performance-optimizations", "course-review"],
    description: "Prepare Go AI apps for production: build minimal Docker scratch containers, tune runtime GOMAXPROCS concurrency, and review the full 135-day program."
  },
  {
    day: 136, phase: 12, week: 28,
    type: "project", title: "PROJECT 53: Neuro-Symbolic Cognitive Orchestrator — Part 1: Architecture & gRPC Pipelines",
    shortTitle: "Go gRPC Orchestrator", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang", "rust", "python", "pytorch", "ai"],
    topics: ["grpc-pipelines", "go-orchestrator", "gnn-reasoning", "multicore-scaling"],
    description: "Design and implement the high-throughput Go gRPC orchestrator that routes user inputs and handles tool calling concurrency."
  },
  {
    day: 137, phase: 12, week: 28,
    type: "project", title: "PROJECT 53: Neuro-Symbolic Cognitive Orchestrator — Part 2: GNN Reasoning & Embeddings",
    shortTitle: "GNN Reasoner", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "pytorch", "golang", "ai"],
    topics: ["gnn-reasoning", "pytorch-gnn", "python-interop", "tensor-exchange"],
    description: "Implement the Python-based Graph Neural Network (GNN) model using PyTorch to perform symbolic logical checks, embedding it into the Go orchestrator."
  },
  {
    day: 138, phase: 12, week: 28,
    type: "project", title: "PROJECT 53: Neuro-Symbolic Cognitive Orchestrator — Part 3: Tool Execution & E2E Validation",
    shortTitle: "E2E Cognitive System", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang", "rust", "python", "pytorch", "ai"],
    topics: ["tool-execution", "pprof-profiling", "system-testing", "e2e-benchmarks"],
    description: "Build the parallel tool runner, profile execution latency with pprof, and validate the complete neuro-symbolic reasoning system."
  },
  {
    day: 139, phase: 12, week: 28,
    type: "project", title: "PROJECT 54: Self-Healing SecOps Agent Loop — Part 1: eBPF Monitoring & Log Scanners",
    shortTitle: "Rust eBPF Monitor", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["rust", "security"],
    topics: ["ebpf-monitoring", "falco-rules", "log-parsing", "anomaly-detection"],
    description: "Construct the Rust daemon using eBPF or Falco log parsing to monitor container system calls and detect privilege escalation in real-time."
  },
  {
    day: 140, phase: 12, week: 28,
    type: "project", title: "PROJECT 54: Self-Healing SecOps Agent Loop — Part 2: Local SLM Patch Generator",
    shortTitle: "SLM Patch Generator", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang", "rust", "ai", "slm"],
    topics: ["local-slm-inference", "llama-cpp", "prompt-engineering", "patch-synthesis"],
    description: "Deploy a local, quantized Gemma-3 model via llama.cpp, feeding security logs to generate automated fix suggestions and patch files."
  },
  {
    day: 141, phase: 12, week: 29,
    type: "project", title: "PROJECT 54: Self-Healing SecOps Agent Loop — Part 3: GitOps Remediation & ArgoCD",
    shortTitle: "GitOps Self-Healing", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang", "rust", "gitops", "security"],
    topics: ["gitops-automation", "argocd-pipelines", "kubernetes-security", "self-healing-loop"],
    description: "Automate code changes: commit patches, trigger ArgoCD synchronization to reconcile state, and verify privilege escalation is neutralized."
  },
  {
    day: 142, phase: 12, week: 29,
    type: "project", title: "PROJECT 55: Decentralized Federated RAG Mesh — Part 1: P2P Network Setup & Libp2p",
    shortTitle: "libp2p Go Network", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang", "ai"],
    topics: ["libp2p-networking", "peer-to-peer", "go-networking", "dht-routing"],
    description: "Build a peer-to-peer network layer using libp2p in Go, allowing nodes to advertise vector indexes and discover neighbor peers."
  },
  {
    day: 143, phase: 12, week: 29,
    type: "project", title: "PROJECT 55: Decentralized Federated RAG Mesh — Part 2: Local pgvector Embeddings",
    shortTitle: "pgvector Indexer", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang", "ai", "database"],
    topics: ["pgvector-go", "local-vector-store", "semantic-search", "distributed-indexing"],
    description: "Configure node-local database stores using pgvector, enabling semantic indexing of local documents and similarity searches on incoming query fragments."
  },
  {
    day: 144, phase: 12, week: 29,
    type: "project", title: "PROJECT 55: Decentralized Federated RAG Mesh — Part 3: Distributed Retrieval & Candle LLM",
    shortTitle: "Decentralized RAG", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["rust", "golang", "ai", "candle"],
    topics: ["distributed-retrieval", "candle-inference", "rust-candle", "federated-rag"],
    description: "Implement federated search routing across the P2P mesh, and synthesize the aggregate context using a local Candle LLM written in Rust."
  },
  {
    day: 145, phase: 12, week: 29,
    type: "project", title: "PROJECT 56: Continuous ML Training & Shadow Serving Plane — Part 1: Routing Gateway",
    shortTitle: "Shadow Gateway", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang", "python", "ai"],
    topics: ["http-routing-gateway", "shadow-deployment", "traffic-mirroring", "go-multiplexing"],
    description: "Develop a high-performance Go gateway mirroring production traffic to both active serving endpoints and experimental shadow models."
  },
  {
    day: 146, phase: 12, week: 30,
    type: "project", title: "PROJECT 56: Continuous ML Training & Shadow Serving Plane — Part 2: TensorFlow Training",
    shortTitle: "Continuous Training", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["python", "tf", "ai"],
    topics: ["tensorflow-training", "active-learning", "concept-drift", "pipeline-automation"],
    description: "Implement the active learning pipeline in Python: detect data drift, capture anomalies, and trigger custom TensorFlow training loops."
  },
  {
    day: 147, phase: 12, week: 30,
    type: "project", title: "PROJECT 56: Continuous ML Training & Shadow Serving Plane — Part 3: Weights Validation",
    shortTitle: "Weights Validation", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["rust", "python", "gitops", "ai"],
    topics: ["weights-validation", "rust-performance-testing", "gitops-model-delivery", "e2e-deployment"],
    description: "Develop a Rust validation service checking model weights for bias and speed benchmarks before pushing updates automatically via GitOps."
  },
  {
    day: 148, phase: 12, week: 30,
    type: "project", title: "PROJECT 57: Autonomous Agentic IDE Copilot — Part 1: AST Parser & LSP Integration",
    shortTitle: "LSP AST Parser", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang", "rust"],
    topics: ["ast-parsing", "lsp-protocol", "rust-ast-analyzer", "code-tokens"],
    description: "Write a high-performance LSP-compatible client in Go, wrapping a Rust-based AST compiler tree parser to extract code scopes."
  },
  {
    day: 149, phase: 12, week: 30,
    type: "project", title: "PROJECT 57: Autonomous Agentic IDE Copilot — Part 2: Claude Code Agent Loop",
    shortTitle: "Claude Code Loop", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang", "ai"],
    topics: ["claude-code-api", "agentic-loops", "context-assembly", "self-correcting-code"],
    description: "Implement the autonomous agent loop querying Claude Code APIs, providing file system access to edit, compile, and run code."
  },
  {
    day: 150, phase: 12, week: 30,
    type: "project", title: "PROJECT 57: Autonomous Agentic IDE Copilot — Part 3: SecOps Audits & Graduation",
    shortTitle: "SecOps Copilot", estimatedTime: "4 hours", difficulty: "advanced",
    techPills: ["golang", "rust", "security", "ai"],
    topics: ["secops-auditing", "trivy-snyk", "pprof-performance", "graduation-synthesis"],
    description: "Run automated SecOps audits on patched code, run pprof benchmarks, export Prometheus metrics, and complete the 150-day mastery!"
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
    subtitle: "Algorithms · System Design · DevOps · MLOps · AIOps · DataOps · GitOps · SecOps · ML/AI Patterns",
    icon: "⚙️", color: "#f59e0b", gradient: "linear-gradient(135deg,#f59e0b,#ef4444)",
    days: [41, 60],
    description: "Master the full operational stack: algorithmic thinking in Rust, distributed system design, DevOps/MLOps automation, AIOps & DataOps pipelines, GitOps deployment, SecOps security hardening, and ML/AI design patterns — 20 days to engineering excellence."
  },
  5: {
    title: "Phase 5: LLM Engineering",
    subtitle: "Prompt Engineering · Fine-Tuning · DPO · Evaluation · Security · Multimodal LLMs",
    icon: "🧠", color: "#8b5cf6", gradient: "linear-gradient(135deg,#8b5cf6,#c084fc)",
    days: [61, 70],
    description: "Engineer production LLM systems from the ground up: advanced prompt engineering, DPO fine-tuning, rigorous evaluation with HELM and RAGAS, LLM security hardening, enterprise LLM gateways with Langfuse observability, and multimodal vision+text applications — 10 days of pure LLM mastery."
  },
  6: {
    title: "Phase 6: SLM Engineering & Deployment",
    subtitle: "Phi-4 · Gemma-3 · Qwen-3 · Unsloth · Domain Adaptation · Multi-Tenant Serving",
    icon: "⚡", color: "#06b6d4", gradient: "linear-gradient(135deg,#06b6d4,#0ea5e9)",
    days: [71, 75],
    description: "Master the full SLM stack: deep-dive architectures of Phi-4, Gemma-3, and Qwen-3, fine-tune with Unsloth for 2x speed, export to GGUF, adapt for medical/legal/code domains with LoRA adapter hot-swapping, and build a multi-tenant enterprise SLM platform with self-service fine-tuning — 5 focused days."
  },
  7: {
    title: "Phase 7: Local LLM Deployment",
    subtitle: "Ollama · llama.cpp · Rust Candle · Local RAG · Edge AI · WebLLM",
    icon: "🏠", color: "#10b981", gradient: "linear-gradient(135deg,#10b981,#34d399)",
    days: [76, 80],
    description: "Run powerful AI on your own hardware: master Ollama and llama.cpp for one-command local deployment, write Rust inference services with Candle and mistral.rs for 2x lower P99 latency, build fully offline RAG pipelines with nomic-embed-text and ChromaDB, deploy a privacy-first Docker platform, and run models on Raspberry Pi and in the browser with WebLLM — 5 days, zero cloud."
  },
  8: {
    title: "Phase 8: Interview Prep, Portfolio & Career Launch",
    subtitle: "Systems Design · ML Coding · Behavioural · Portfolio · LinkedIn · Blogging · Negotiation",
    icon: "🚀", color: "#f59e0b", gradient: "linear-gradient(135deg,#f59e0b,#ef4444)",
    days: [81, 90],
    description: "Launch your AI engineering career: master ML system design interviews with a 6-section framework, implement key ML algorithms (attention, beam search, BM25) from scratch, build a GitHub portfolio and HuggingFace Spaces demos, optimise LinkedIn for inbound recruiting, start a technical blog, contribute to open source, negotiate compensation confidently, deploy a portfolio website, build your final capstone, and graduate with a 90-day job search plan — 10 days to career launch."
  },
  9: {
    title: "Phase 9: AI Agents",
    subtitle: "Architectures · Memory · Multi-Agent Orchestration · Evaluation · Computer-Use Agents",
    icon: "🕸️", color: "#22c55e", gradient: "linear-gradient(135deg,#22c55e,#0ea5e9)",
    days: [91, 100],
    description: "A comprehensive, hands-on deep dive into AI agents: perceive-plan-act architectures, memory systems, CrewAI/AutoGen multi-agent orchestration, rigorous evaluation and observability, advanced reasoning patterns, and computer-use/agentic RAG — culminating in a production-grade agent platform."
  },
  10: {
    title: "Phase 10: Claude Code",
    subtitle: "CLI Mastery · Skills · Hooks · MCP · Subagents · Autonomous Loops",
    icon: "🌀", color: "#a855f7", gradient: "linear-gradient(135deg,#a855f7,#6366f1)",
    days: [101, 105],
    description: "Go deep on Claude Code as an agentic engineering tool: the CLI workflow and permission model, authoring Skills/hooks/MCP servers/subagents, and Loop Engineering — building safe, self-pacing autonomous development loops — culminating in a final capstone."
  },
  11: {
    title: "Phase 11: Golang & Generative AI",
    subtitle: "Foundations · Intermediate · Advanced · Libraries · Generative AI",
    icon: "🐹", color: "#00ADD8", gradient: "linear-gradient(135deg,#00ADD8,#007d9c)",
    days: [106, 135],
    description: "Master the Go programming language from scratch to production: language syntax, concurrent patterns, advanced structures, standard and external libraries, and building Generative AI applications with Go — 30 intensive days."
  },
  12: {
    title: "Phase 12: Final Capstones",
    subtitle: "Cross-Language Orchestration · Autonomous SecOps · Federated RAG · Active Learning · Agentic Tooling",
    icon: "🏆", color: "#10b981", gradient: "linear-gradient(135deg,#ec4899,#8b5cf6)",
    days: [136, 150],
    description: "Synthesize all skills in a series of 5 advanced capstone projects fusing Rust, Go, Python, PyTorch, TensorFlow, LLMs, and operational planes — 15 days of cutting-edge AI engineering."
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
  { icon: "🛡️", name: "SecOps", desc: "Trivy, Snyk, OWASP ZAP, SBOM, zero trust, Falco runtime", accent: "linear-gradient(135deg,#ef4444,#dc2626)", pill: "security" },
  { icon: "🎨", name: "ML & AI Design Patterns", desc: "Feature stores, router/fallback/ensemble, guardrails, RAG patterns", accent: "linear-gradient(135deg,#8b5cf6,#ec4899)", pill: "patterns" },
  { icon: "🧠", name: "LLM Engineering", desc: "DPO fine-tuning, prompt pipelines, evaluation, security, multimodal", accent: "linear-gradient(135deg,#8b5cf6,#c084fc)", pill: "llm" },
  { icon: "⚡", name: "SLM Engineering", desc: "Phi-4, Gemma-3, Qwen-3, Unsloth, vLLM, TGI, GGUF", accent: "linear-gradient(135deg,#06b6d4,#0ea5e9)", pill: "slm" },
  { icon: "🏠", name: "Local LLM Deployment", desc: "Ollama, llama.cpp, Open WebUI, private RAG, GGUF optimization", accent: "linear-gradient(135deg,#10b981,#34d399)", pill: "local-llm" },
  { icon: "🚀", name: "Career Launch", desc: "Interview prep, portfolio, LinkedIn strategy, offer negotiation", accent: "linear-gradient(135deg,#f59e0b,#ef4444)", pill: "career" },
  { icon: "🕸️", name: "AI Agents", desc: "Agent architectures, memory, CrewAI/AutoGen, evaluation, computer-use", accent: "linear-gradient(135deg,#22c55e,#0ea5e9)", pill: "ai" },
  { icon: "🌀", name: "Claude Code", desc: "CLI mastery, Skills, hooks, MCP servers, subagents, autonomous loops", accent: "linear-gradient(135deg,#a855f7,#6366f1)", pill: "ai" },
  { icon: "🐹", name: "Golang & GenAI", desc: "Go basics, concurrency/channels, web servers, cobra, LangChainGo, Ollama", accent: "linear-gradient(135deg,#00ADD8,#007d9c)", pill: "golang" }
];

export const START_DATE = new Date("2026-08-01");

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
