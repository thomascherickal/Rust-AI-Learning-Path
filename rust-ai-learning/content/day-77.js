// ═══════════════════════════════════════════════════════════════
// DAY 77 — Lesson: Rust for Local LLM Inference
// Phase 7, Week 16 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 77, phase: 7, week: 16,
  weekday: "Tuesday",
  type: "lesson",
  title: "Rust for Local LLM Inference: Candle, Mistral.rs & Edge AI",
  shortTitle: "Rust LLM Inference",
  description: "Implement local LLM inference in Rust using Candle (HuggingFace's ML framework) and mistral.rs for production-grade performance. Benchmark against Python implementations and build a Rust inference service.",
  topics: ["candle", "mistral-rs", "rust-inference", "edge-ai", "wasm-ai", "tokenizers"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["rust", "ai"],

  objectives: [
    "Implement text generation inference in Rust using Candle: load a GGUF model, tokenize input, run a generation loop with KV caching, and detokenize output",
    "Compare Candle's Rust inference against llama.cpp Python bindings on identical hardware — quantify the latency and memory advantages",
    "Build a production Rust inference service using mistral.rs: configure quantization, context length, and concurrent request handling",
    "Compile a Rust LLM inference module to WebAssembly and run it in the browser: demonstrate AI inference without a server",
    "Profile Rust inference code with cargo flamegraph: identify and eliminate performance bottlenecks in the inference loop",
    "Understand the Candle tensor operations API: compare to PyTorch, identify missing operations, and implement a custom CUDA kernel binding"
  ],

  theory: `<h3>1. Why Rust for LLM Inference?</h3>
<p>Python's GIL prevents true multi-threading; async is cooperative concurrency. Rust's async runtime (tokio) provides true multi-threading with zero-cost abstractions, no GIL, and predictable latency without garbage collection pauses. For inference services where P99 latency matters, Rust's deterministic memory management eliminates GC pause spikes that inflate P99 in Python services.</p>

<table class="comparison-table">
  <tr><th>Criterion</th><th>Python (llama-cpp-python)</th><th>Rust (mistral.rs / Candle)</th></tr>
  <tr><td>P50 latency</td><td>~200ms (7B, Q4)</td><td>~180ms (similar compute)</td></tr>
  <tr><td>P99 latency</td><td>~350ms (GC spike risk)</td><td>~195ms (no GC)</td></tr>
  <tr><td>Memory overhead</td><td>~150MB Python runtime</td><td>~2MB binary</td></tr>
  <tr><td>Concurrent requests</td><td>Limited by GIL</td><td>True tokio multi-threading</td></tr>
  <tr><td>Compilation target</td><td>x86_64 only</td><td>Any target: ARM, WASM, RISC-V</td></tr>
  <tr><td>Cold start (serverless)</td><td>~3-5s</td><td>~200ms</td></tr>
</table>

<h3>2. Candle: HuggingFace's Rust ML Framework</h3>
<pre><code class="language-rust">// Cargo.toml
// [dependencies]
// candle-core = { version = "0.8", features = ["cuda"] }
// candle-nn = "0.8"
// candle-transformers = "0.8"
// tokenizers = "0.21"
// hf-hub = "0.3"
// anyhow = "1"
// tokio = { version = "1", features = ["full"] }

use anyhow::Result;
use candle_core::{Device, Tensor, DType};
use candle_transformers::models::llama::{Llama, LlamaConfig, Cache};
use tokenizers::Tokenizer;
use hf_hub::{api::sync::Api, Repo, RepoType};

/// Minimal LLM inference with Candle — greedy decoding
pub fn run_inference(
    model_id: &str,
    prompt: &str,
    max_new_tokens: usize,
    device: &Device,
) -> Result<String> {
    let api = Api::new()?;
    let repo = api.repo(Repo::new(model_id.to_string(), RepoType::Model));
    
    // Load tokenizer
    let tokenizer_path = repo.get("tokenizer.json")?;
    let tokenizer = Tokenizer::from_file(tokenizer_path)
        .map_err(|e| anyhow::anyhow!("Tokenizer error: {}", e))?;
    
    // Load model config
    let config_path = repo.get("config.json")?;
    let config: LlamaConfig = serde_json::from_reader(
        std::fs::File::open(config_path)?
    )?;
    
    // Tokenize input
    let tokens = tokenizer
        .encode(prompt, true)
        .map_err(|e| anyhow::anyhow!("{}", e))?;
    let input_ids: Vec<u32> = tokens.get_ids().to_vec();
    let mut input_tensor = Tensor::new(input_ids.as_slice(), device)?
        .unsqueeze(0)?;  // Add batch dimension: [1, seq_len]
    
    // Load model weights (simplified — in practice use safetensors)
    let vb = candle_nn::VarBuilder::from_pth(
        repo.get("pytorch_model.bin")?,
        DType::F16,
        device,
    )?;
    let mut model = Llama::load(vb, &config)?;
    
    // KV cache for efficient generation
    let mut cache = Cache::new(true, DType::F16, &config, device)?;
    
    // Generation loop — greedy decoding
    let mut generated_tokens: Vec<u32> = Vec::new();
    let mut position = 0usize;
    
    for _ in 0..max_new_tokens {
        // Forward pass
        let logits = model.forward(&input_tensor, position, &mut cache)?;
        
        // Greedy: take argmax of the last token's logits
        let next_token = logits
            .squeeze(0)?       // Remove batch dim: [seq_len, vocab_size]
            .get(logits.dim(0)? - 1)?  // Last token: [vocab_size]
            .argmax(0)?        // Index of max logit
            .to_scalar::<u32>()?;
        
        generated_tokens.push(next_token);
        
        // Check for EOS token
        if next_token == config.eos_token_id.unwrap_or(2) {
            break;
        }
        
        // Next input: just the new token (KV cache handles prior tokens)
        input_tensor = Tensor::new(&[next_token], device)?.unsqueeze(0)?;
        position += 1;
    }
    
    // Decode generated tokens
    let decoded = tokenizer
        .decode(&generated_tokens, true)
        .map_err(|e| anyhow::anyhow!("{}", e))?;
    
    Ok(decoded)
}</code></pre>

<h3>3. mistral.rs: Production Rust Inference Server</h3>
<pre><code class="language-bash"># Install mistral.rs
git clone https://github.com/EricLBuehler/mistral.rs
cd mistral.rs
cargo build --release --features cuda   # CUDA-accelerated

# Run OpenAI-compatible server
./target/release/mistralrs-server \
  --port 1234 \
  --log info \
  plain \
    --model-id microsoft/Phi-4-mini-instruct \
    --arch phi3 \
    --dtype bfloat16 \
    gguf \
      --quantized-model-id bartowski/Phi-4-mini-instruct-GGUF \
      --quantized-filename Phi-4-mini-instruct-Q4_K_M.gguf</code></pre>

<pre><code class="language-rust">// Rust client for mistral.rs server (or any OpenAI-compatible server)
use reqwest::Client;
use serde::{Deserialize, Serialize};

#[derive(Serialize)]
struct ChatRequest {
    model:       String,
    messages:    Vec<Message>,
    max_tokens:  u32,
    temperature: f32,
}

#[derive(Serialize, Deserialize)]
struct Message {
    role:    String,
    content: String,
}

#[derive(Deserialize)]
struct ChatResponse {
    choices: Vec<Choice>,
}

#[derive(Deserialize)]
struct Choice {
    message: Message,
}

pub async fn local_llm_complete(
    base_url: &str,
    model: &str,
    user_message: &str,
) -> anyhow::Result<String> {
    let client = Client::new();
    
    let request = ChatRequest {
        model:       model.to_string(),
        messages:    vec![Message { role: "user".to_string(), content: user_message.to_string() }],
        max_tokens:  200,
        temperature: 0.7,
    };
    
    let response: ChatResponse = client
        .post(format!("{base_url}/v1/chat/completions"))
        .header("Authorization", "Bearer not-needed")
        .json(&request)
        .send()
        .await?
        .json()
        .await?;
    
    Ok(response.choices[0].message.content.clone())
}

// Axum server wrapping local inference
use axum::{routing::post, Router, Json, extract::State};
use std::sync::Arc;

pub fn build_inference_server(model_path: String) -> Router {
    let state = Arc::new(model_path);
    Router::new()
        .route("/v1/chat/completions", post(chat_handler))
        .with_state(state)
}

async fn chat_handler(
    State(model_path): State<Arc<String>>,
    Json(req): Json<ChatRequest>,
) -> Json<ChatResponse> {
    // In practice: call into Candle/mistral.rs inference here
    let response_text = format!("[Local inference from {}]", model_path);
    Json(ChatResponse {
        choices: vec![Choice { message: Message { role: "assistant".to_string(), content: response_text } }],
    })
}</code></pre>

<h3>4. WebAssembly AI with Candle</h3>
<pre><code class="language-rust">// src/lib.rs — compile to WASM for browser inference
use wasm_bindgen::prelude::*;
use candle_core::{Device, Tensor};

#[wasm_bindgen]
pub struct BrowserInference {
    // Lightweight model weights loaded from browser IndexedDB or fetch
}

#[wasm_bindgen]
impl BrowserInference {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Self {
        BrowserInference {}
    }
    
    /// Run inference in the browser — no server required!
    #[wasm_bindgen]
    pub fn generate(&self, prompt: &str) -> String {
        // In practice: use candle_core with CPU device for WASM
        // Current limitation: WASM can't use GPU; CPU-only at ~2-5 t/s for 1-3B models
        format!("Browser AI response to: {}", prompt)
    }
}

// Build for WASM:
// wasm-pack build --target web --release --features wasm</code></pre>`,

  exercises: [
    {
      title: "Build a Rust Inference CLI with Candle",
      description: "Create a Rust CLI tool (use clap for argument parsing) that: (1) accepts --model (HuggingFace model ID or local path), --prompt, --max-tokens, --device (cpu/cuda), (2) loads the model using Candle (start with a small model like TinyLlama-1.1B), (3) runs greedy decoding generation, (4) prints the output with timing: 'Generated N tokens in X.Xs (Y tok/s)'. Add a --benchmark flag that runs the same prompt 5 times and reports P50/P95 latency. Compare your implementation's throughput against llama-cpp-python running the same model. Profile with cargo flamegraph and identify where most time is spent.",
      hint: "Use candle_transformers::models::llama for TinyLlama. Load weights from HuggingFace: use hf-hub crate with api.model('TinyLlama/TinyLlama-1.1B-Chat-v1.0'). For the timing: use std::time::Instant::now() before and after the generation loop. The flamegraph will likely show most time in the attention computation — this is expected and confirms you need Flash Attention or CUDA kernels for production performance."
    },
    {
      title: "Profile and Optimise a Rust Inference Server for Low P99 Latency",
      description: "Build an Axum-based Rust inference server that wraps Ollama's HTTP API (avoiding the Python wrapper overhead). Implement: (1) connection pooling to Ollama (use reqwest::Client with pool_max_idle_per_host=10), (2) request queuing with tokio::sync::Semaphore to limit concurrent inference to avoid GPU memory contention, (3) request-level tracing with tokio-tracing and opentelemetry export to Jaeger. Run a load test with 20 concurrent users for 60 seconds using wrk or hey. Record P50, P95, P99 latency. Then deliberately introduce a bug (unbounded semaphore) and re-run the load test to show that P99 spikes. Fix it and show the improvement. Document: why does the semaphore matter? At what concurrency does GPU memory contention begin to hurt latency?",
      hint: "The Semaphore pattern: let semaphore = Arc::new(Semaphore::new(4)); let _permit = semaphore.acquire().await.unwrap(); // forward request to Ollama. Without semaphore, 20 concurrent GPU requests compete for VRAM → memory pressure → latency spikes. With Semaphore(4), at most 4 requests run simultaneously on the GPU; others queue. Install hey: go install github.com/rakyll/hey@latest. Run: hey -n 1000 -c 20 http://localhost:3000/v1/chat/completions."
    }
  ],

  resources: [
    { title: "Candle — Minimalist ML Framework in Rust", url: "https://github.com/huggingface/candle", type: "official" },
    { title: "mistral.rs — Blazingly Fast LLM Inference in Rust", url: "https://github.com/EricLBuehler/mistral.rs", type: "tool" },
    { title: "wasm-pack — WebAssembly Packaging Tool", url: "https://rustwasm.github.io/docs/wasm-pack/", type: "official" },
    { title: "cargo-flamegraph — Rust Profiling", url: "https://github.com/flamegraph-rs/flamegraph", type: "tool" },
    { title: "Axum — Ergonomic Async Rust Web Framework", url: "https://docs.rs/axum/latest/axum/", type: "official" },
    { title: "tokenizers — HuggingFace Tokenizers Rust Library", url: "https://docs.rs/tokenizers/latest/tokenizers/", type: "official" },
    { title: "wasm-bindgen Guide", url: "https://rustwasm.github.io/docs/wasm-bindgen/", type: "official" },
    { title: "The Rust Performance Book", url: "https://nnethercote.github.io/perf-book/", type: "article" },
    { title: "Tonic — Rust gRPC Implementation", url: "https://docs.rs/tonic/latest/tonic/", type: "official" },
    { title: "candle-transformers — Model Implementations", url: "https://github.com/huggingface/candle/tree/main/candle-transformers", type: "github" }
  ],

  quiz: [
    {
      question: "Why does Rust-based LLM inference typically have lower P99 latency than Python-based inference, even though the P50 latency may be similar?",
      options: [
        "Rust uses more efficient matrix multiplication algorithms than Python's NumPy",
        "Python's garbage collector and GIL can cause unpredictable stop-the-world pauses and thread contention that inflate P99 latency. Rust has no GC (memory is freed at scope exit, deterministically) and no GIL (tokio enables true parallel processing), making latency more predictable",
        "Rust inference uses a larger context window than Python, reducing the number of forward passes needed",
        "Python APIs add HTTP serialization overhead that accumulates in the 99th percentile distribution"
      ],
      answer: 1,
      explanation: "P50 (median) latency is dominated by the actual GPU computation — this is roughly the same in Python and Rust because both ultimately call into the same CUDA kernels (cuBLAS, cuDNN). The difference appears at P99 (99th percentile) where outlier latencies live. In Python: the GIL means only one OS thread runs Python bytecode at a time; async concurrency is cooperative, not preemptive; the garbage collector runs periodically and can pause all threads (especially if reference cycles are detected). These mechanisms cause occasional latency spikes of 50-200ms. In Rust: memory deallocation is deterministic (happens exactly when values go out of scope), there is no GIL (tokio uses OS thread pools with async I/O), and there are no GC pauses. For a P99 SLO of <500ms, Rust eliminates a major class of violations that Python cannot reliably prevent."
    }
  ]
};
