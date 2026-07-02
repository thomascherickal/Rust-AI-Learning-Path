// ═══════════════════════════════════════════════════════════════
// DAY 76 — Lesson: Local LLM Deployment with Ollama & LM Studio
// Phase 7, Week 16 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 76, phase: 7, week: 16,
  weekday: "Monday",
  type: "lesson",
  title: "Local LLM Deployment: Ollama, LM Studio, llama.cpp & Jan",
  shortTitle: "Local LLM Setup",
  description: "Deploy LLMs completely locally: Ollama for one-command deployment, LM Studio GUI, llama.cpp server for production, Jan for desktop. Benchmark hardware requirements and set up OpenAI-compatible local APIs.",
  topics: ["ollama", "lm-studio", "llamacpp-server", "jan", "local-ai", "openai-compatible-api", "hardware-requirements"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["python", "ai"],

  objectives: [
    "Install and configure Ollama for one-command local LLM deployment and use the OpenAI-compatible API from Python",
    "Select appropriate model sizes for available hardware: identify the minimum RAM/VRAM requirements for each quantization format and model size",
    "Set up a local model server that is a drop-in replacement for the OpenAI API — no code changes required in existing OpenAI applications",
    "Benchmark local vs API inference: measure tokens/second, TTFT, and cost savings for common use cases",
    "Configure llama.cpp server for production-grade local deployment: multiple concurrent requests, KV cache sizing, context length configuration",
    "Implement a hybrid routing strategy: route privacy-sensitive requests to local models, route complex tasks to cloud APIs"
  ],

  theory: `<h3>1. Why Local LLMs?</h3>
<p>Local deployment eliminates three cloud-AI problems: data privacy (sensitive data never leaves your machine), cost (no per-token fees for high-volume applications), and reliability (works without internet, no API rate limits). The tradeoffs: lower throughput than cloud APIs, higher upfront hardware cost, and smaller effective model size within your hardware budget.</p>

<table class="comparison-table">
  <tr><th>Use Case</th><th>Local Better</th><th>Cloud Better</th></tr>
  <tr><td>Healthcare/Legal data</td><td>✓ Data stays on-premise</td><td>—</td></tr>
  <tr><td>High-volume batch processing</td><td>✓ No per-token cost</td><td>—</td></tr>
  <tr><td>Low-latency applications</td><td>✓ No network round-trip</td><td>—</td></tr>
  <tr><td>Complex multi-step reasoning</td><td>—</td><td>✓ Access to GPT-4/Claude-3.5</td></tr>
  <tr><td>Real-time internet knowledge</td><td>—</td><td>✓ Up-to-date models</td></tr>
  <tr><td>Intermittent usage</td><td>—</td><td>✓ No idle hardware cost</td></tr>
</table>

<h3>2. Hardware Requirements per Model Size</h3>
<table class="comparison-table">
  <tr><th>Model</th><th>Format</th><th>RAM/VRAM</th><th>Speed (Apple M2)</th><th>Speed (RTX 3080)</th></tr>
  <tr><td>1B (Llama-3.2-1B)</td><td>Q4_K_M</td><td>~1 GB</td><td>~60 t/s</td><td>~120 t/s</td></tr>
  <tr><td>3B (Phi-4-mini)</td><td>Q4_K_M</td><td>~2.5 GB</td><td>~35 t/s</td><td>~80 t/s</td></tr>
  <tr><td>7B (Llama-3.1-7B)</td><td>Q4_K_M</td><td>~5 GB</td><td>~18 t/s</td><td>~45 t/s</td></tr>
  <tr><td>7B (Llama-3.1-7B)</td><td>Q8_0</td><td>~8 GB</td><td>~12 t/s</td><td>~35 t/s</td></tr>
  <tr><td>13B (Llama-3.1-8B)</td><td>Q4_K_M</td><td>~8 GB</td><td>~10 t/s</td><td>~28 t/s</td></tr>
  <tr><td>70B (Llama-3.1-70B)</td><td>Q4_K_M</td><td>~40 GB</td><td>CPU only ~3 t/s</td><td>Multi-GPU needed</td></tr>
</table>

<h3>3. Ollama: One-Command Local AI</h3>
<pre><code class="language-bash"># Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# Pull and run a model (downloads automatically)
ollama pull phi4-mini           # Microsoft Phi-4-mini (3.8B)
ollama pull qwen2.5:7b          # Alibaba Qwen 2.5 7B
ollama pull llama3.2:3b         # Meta Llama 3.2 3B
ollama pull codestral:7b        # Mistral's code model
ollama pull nomic-embed-text    # Embedding model

# Run interactively
ollama run phi4-mini

# Ollama server runs automatically on http://localhost:11434
# OpenAI-compatible endpoint at /api/chat</code></pre>

<pre><code class="language-python">from openai import OpenAI

# ── Use Ollama's OpenAI-compatible API ────────────────────────────────────
# Drop-in replacement: change base_url only, keep all existing OpenAI code!
client = OpenAI(
    base_url="http://localhost:11434/v1",
    api_key="ollama",   # Required by client but ignored by Ollama
)

def local_chat(message: str, model: str = "phi4-mini") -> str:
    response = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": message}],
        temperature=0.7,
        max_tokens=500,
    )
    return response.choices[0].message.content

# Works with streaming too
def local_stream(message: str, model: str = "phi4-mini") -> None:
    stream = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": message}],
        stream=True,
    )
    for chunk in stream:
        if chunk.choices[0].delta.content:
            print(chunk.choices[0].delta.content, end="", flush=True)
    print()

# Embeddings via Ollama
def local_embed(text: str, model: str = "nomic-embed-text") -> list[float]:
    response = client.embeddings.create(model=model, input=text)
    return response.data[0].embedding

# List available models
import httpx
models = httpx.get("http://localhost:11434/api/tags").json()["models"]
print([m["name"] for m in models])

# Test
print(local_chat("What is Rust's ownership model? Answer in 2 sentences."))
embedding = local_embed("Rust ownership prevents memory leaks at compile time")
print(f"Embedding dimension: {len(embedding)}")   # nomic-embed-text: 768</code></pre>

<h3>4. llama.cpp Server for Production</h3>
<pre><code class="language-bash"># Build llama.cpp with CUDA support
git clone https://github.com/ggerganov/llama.cpp && cd llama.cpp
cmake -B build -DGGML_CUDA=ON   # For NVIDIA GPU
cmake --build build --config Release -j8

# Start the server (OpenAI-compatible)
./build/bin/llama-server \
  --model ./models/phi-4-mini-Q4_K_M.gguf \
  --host 0.0.0.0 \
  --port 8080 \
  --n-gpu-layers 999 \   # All layers on GPU
  --ctx-size 4096 \      # Context window
  --n-parallel 4 \       # 4 concurrent requests
  --batch-size 512 \     # Batch size for prompt processing
  --flash-attn \         # Enable Flash Attention
  --cache-type-k f16 \   # KV cache type
  --mlock                # Lock model in RAM (prevents swapping)</code></pre>

<pre><code class="language-python"># Use llama.cpp server with OpenAI client
client = OpenAI(base_url="http://localhost:8080/v1", api_key="not-needed")

# All standard OpenAI API calls work
response = client.chat.completions.create(
    model="phi-4-mini",
    messages=[{"role": "user", "content": "Explain attention mechanisms"}],
    max_tokens=200,
)
print(response.choices[0].message.content)

# ── Advanced: llama-cpp-python for embedded use ────────────────────────────
# No separate server process — model runs directly in Python
from llama_cpp import Llama

llm = Llama(
    model_path="./models/phi-4-mini-Q4_K_M.gguf",
    n_gpu_layers=-1,    # -1 = all layers on GPU
    n_ctx=4096,         # Context window
    n_batch=512,        # Batch size
    verbose=False,
)

output = llm.create_chat_completion(
    messages=[{"role": "user", "content": "Write a haiku about Rust."}],
    max_tokens=100,
    temperature=0.7,
)
print(output["choices"][0]["message"]["content"])</code></pre>

<h3>5. Hybrid Routing: Local + Cloud</h3>
<pre><code class="language-python">from openai import OpenAI
import re

local_client = OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")
cloud_client = OpenAI()   # Uses real OpenAI API

PII_PATTERNS = [
    r'\b\d{3}-\d{2}-\d{4}\b',          # SSN
    r'\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b',  # Credit card
    r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}',  # Email
    r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b',  # Phone
]

def is_sensitive(prompt: str) -> bool:
    """Detect if prompt contains PII or confidential patterns."""
    for pattern in PII_PATTERNS:
        if re.search(pattern, prompt):
            return True
    return False

def is_complex_task(prompt: str) -> bool:
    """Heuristic: long prompts or multi-step reasoning → cloud model."""
    complexity_keywords = ["analyze", "compare", "design", "architect", "critique", "synthesize"]
    word_count = len(prompt.split())
    has_complexity = any(kw in prompt.lower() for kw in complexity_keywords)
    return word_count > 200 or has_complexity

def hybrid_complete(prompt: str, model_local: str = "phi4-mini",
                    model_cloud: str = "gpt-4o-mini") -> dict:
    """Route to local or cloud based on sensitivity and complexity."""
    use_local = is_sensitive(prompt) or not is_complex_task(prompt)
    
    client = local_client if use_local else cloud_client
    model  = model_local  if use_local else model_cloud
    
    response = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=300,
    )
    
    return {
        "content":  response.choices[0].message.content,
        "provider": "local" if use_local else "cloud",
        "model":    model,
        "reason":   "sensitive_data" if is_sensitive(prompt) else
                    ("simple_task" if use_local else "complex_task"),
    }</code></pre>`,

  exercises: [
    {
      title: "Set Up and Benchmark a Local LLM Stack",
      description: "Install Ollama on your machine. Pull 3 models: llama3.2:3b, phi4-mini, qwen2.5:7b (or the largest that fits your hardware). Build a benchmark suite: 20 prompts across categories (code, reasoning, creative, factual). For each model × prompt combination, measure: TTFT (time to first token), total latency, tokens per second, and accuracy (GPT-4 judge score 1-5). Create a comprehensive results table and a Pareto chart of quality vs speed. Identify the 'sweet spot' model for your hardware — the one with the best quality-per-token-per-second. Also test: does streaming vs non-streaming affect quality? Does it affect latency?",
      hint: "Measure TTFT with streaming: from openai import OpenAI; import time; client = OpenAI(base_url='http://localhost:11434/v1', api_key='ollama'); start = time.perf_counter(); for chunk in client.chat.completions.create(..., stream=True): if chunk.choices[0].delta.content: first_token_time = time.perf_counter() - start; break. For the judge: rate each response 1-5 on correctness and helpfulness, then compute correlation with speed metrics."
    },
    {
      title: "Build a Privacy-First Local AI Assistant",
      description: "Create a Streamlit app that's a document Q&A assistant running 100% locally. The app: (1) lets users upload PDFs (PyMuPDF for extraction), (2) chunks text with 200-word chunks + 50-word overlap, (3) embeds with nomic-embed-text via Ollama, (4) stores in ChromaDB (in-memory for single session), (5) for each user question: retrieves top-3 chunks, passes to phi4-mini or qwen2.5:7b via Ollama, streams the answer, (6) shows source passages in an expander. The entire stack must work with zero internet connection after initial model download. Add a 'Privacy Mode' toggle that: when ON, all text goes local; when OFF, uses GPT-4 for better quality. Display 'This session has cost $0.00 — running locally' when in privacy mode.",
      hint: "For offline check: try httpx.get('https://api.openai.com', timeout=2) and catch exceptions to detect internet availability. For the ChromaDB local store: chromadb.Client() (in-memory, no persistence). For the embedding pipeline: use Ollama's /api/embeddings endpoint directly. Test with a real PDF like a company policy document and verify no network requests are made during Q&A."
    }
  ],

  resources: [
    { title: "Ollama Documentation", url: "https://ollama.ai/docs", type: "official" },
    { title: "llama.cpp GitHub", url: "https://github.com/ggerganov/llama.cpp", type: "tool" },
    { title: "LM Studio — Local AI GUI", url: "https://lmstudio.ai/", type: "tool" },
    { title: "Jan — Offline-First Local AI Desktop App", url: "https://jan.ai/", type: "tool" },
    { title: "LocalAI — Self-Hosted OpenAI Replacement", url: "https://localai.io/", type: "tool" },
    { title: "llama-cpp-python Documentation", url: "https://llama-cpp-python.readthedocs.io/", type: "official" },
    { title: "Ollama — GitHub Repository", url: "https://github.com/ollama/ollama", type: "github" },
    { title: "r/LocalLLaMA — Community Hardware Benchmarks", url: "https://www.reddit.com/r/LocalLLaMA/", type: "article" },
    { title: "GGUF Format Documentation", url: "https://github.com/ggerganov/ggml/blob/master/docs/gguf.md", type: "article" },
    { title: "OpenAI-Compatible API — Ollama Docs", url: "https://github.com/ollama/ollama/blob/main/docs/openai.md", type: "official" }
  ],

  quiz: [
    {
      question: "When configuring llama.cpp server with --n-gpu-layers 999 and --n-parallel 4, what do these parameters control?",
      options: [
        "--n-gpu-layers controls model parallelism across 4 GPUs; --n-parallel controls speculative decoding",
        "--n-gpu-layers 999 offloads all transformer layers to the GPU (999 is larger than any real model's layer count, so all layers go to GPU); --n-parallel 4 enables concurrent handling of 4 simultaneous requests using separate KV cache slots",
        "--n-gpu-layers controls the quantization depth; --n-parallel controls the batch size for prompt processing",
        "--n-gpu-layers 999 enables all CUDA optimization features; --n-parallel controls the number of CPU threads"
      ],
      answer: 1,
      explanation: "--n-gpu-layers controls how many transformer layers are offloaded to the GPU. Setting it to a very large number (999) means 'all layers go to GPU' regardless of how many the model actually has — this is the maximum GPU acceleration setting. Leaving some layers on CPU (e.g., --n-gpu-layers 20 for a 32-layer model) allows you to use models that don't fully fit in VRAM by running some layers on CPU at the cost of lower throughput. --n-parallel 4 pre-allocates 4 separate KV cache slots, allowing the server to process 4 concurrent requests in parallel. The total VRAM needed is: model_size + (n_parallel × ctx_size × kv_cache_per_token). Setting n_parallel too high without enough VRAM causes OOM errors."
    },
    {
      question: "For a privacy-sensitive application at a healthcare company that needs LLM capabilities, what is the primary argument for local deployment over cloud API, and what is the main technical limitation?",
      options: [
        "Primary argument: local models are always faster; limitation: they require more engineering expertise",
        "Primary argument: PHI (Protected Health Information) must not leave the healthcare organization's network under HIPAA — cloud APIs where data is processed on third-party servers create compliance risk; limitation: local hardware typically limits model size to 7-13B parameters, which may not match the reasoning quality of GPT-4",
        "Primary argument: local models are free; limitation: they cannot handle long documents",
        "Primary argument: local models have lower latency due to no network overhead; limitation: they cannot be fine-tuned"
      ],
      answer: 1,
      explanation: "HIPAA's Privacy Rule and Security Rule require covered entities (healthcare providers, insurers) to implement safeguards for PHI. Processing PHI through a cloud API means transmitting it to a third-party server — which requires a Business Associate Agreement (BAA) with the cloud provider, and still creates breach risk. Local deployment eliminates the PHI-leaving-network problem entirely. The main technical limitation is hardware-constrained model size: a hospital with standard server hardware (1-2 GPUs × 16-24GB VRAM) can run Q4_K_M 7B-13B models at reasonable throughput. These models are significantly less capable than GPT-4 on complex clinical reasoning tasks. The engineering solution is a hybrid approach: local SLM for triage/routing/simple Q&A, with cloud models used only when absolutely necessary for complex cases with de-identified data."
    }
  ]
};
