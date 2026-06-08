export default {
  day: 31, date: "2026-07-20", phase: 2, week: 7, weekday: "Monday",
  type: "project", title: "PROJECT 13: Rust ML Inference Engine",
  shortTitle: "Rust Inference", difficulty: "expert",
  estimatedTime: "5 hours", techPills: ["rust", "ai"],
  topics: ["candle", "gguf", "llama", "inference", "quantization", "performance", "axum"],
  description: "Build a high-performance ML inference engine in Rust using candle — serve a quantized LLaMA model over HTTP with Axum.",
  objectives: [
    "Load a GGUF-quantized model (LLaMA 3.2 1B) with candle",
    "Implement autoregressive token generation",
    "Build an HTTP inference server with Axum (streaming responses)",
    "Benchmark: tokens/second vs Python llama.cpp Python bindings",
    "Add model caching and concurrent request handling",
    "Implement sampling strategies: greedy, top-k, top-p"
  ],
  theory: `
<h3>Quantized LLM Inference Architecture</h3>
<pre><code class="language-toml">[dependencies]
candle-core = { version = "0.6", features = ["cuda", "flash-attn"] }
candle-transformers = "0.6"
candle-nn = "0.6"
tokenizers = "0.19"
hf-hub = "0.3"
axum = { version = "0.7", features = ["multipart"] }
tokio = { version = "1", features = ["full"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
anyhow = "1"
tracing = "0.1"
tracing-subscriber = "0.3"
</code></pre>

<pre><code class="language-rust">use anyhow::Result;
use candle_core::{DType, Device, Tensor};
use candle_transformers::generation::LogitsProcessor;
use candle_transformers::models::llama::{Cache, Config, Llama};
use candle_nn::VarBuilder;
use tokenizers::Tokenizer;
use std::sync::Arc;
use tokio::sync::Mutex;

// ── Inference Engine ──────────────────────────────────────────
pub struct InferenceEngine {
    model: Llama,
    tokenizer: Tokenizer,
    device: Device,
    cache: Cache,
}

impl InferenceEngine {
    pub fn new(model_id: &str) -> Result<Self> {
        let device = Device::Cpu; // Use Device::new_cuda(0)? for GPU

        let hf_api = hf_hub::api::sync::Api::new()?;
        let repo = hf_api.repo(hf_hub::Repo::with_revision(
            model_id.to_string(),
            hf_hub::RepoType::Model,
            "main".to_string(),
        ));

        let tokenizer = Tokenizer::from_file(repo.get("tokenizer.json")?)?;
        let config: Config = serde_json::from_reader(
            std::fs::File::open(repo.get("config.json")?)?
        )?;

        // Load safetensors shards
        let model_files: Vec<_> = (1..=2)
            .map(|i| repo.get(&format!("model-0000{i}-of-00002.safetensors")))
            .collect::<Result<_, _>>()?;

        let vb = VarBuilder::from_mmaped_safetensors(&model_files, DType::F32, &device)?;
        let cache = Cache::new(true, DType::F32, &config, &device)?;
        let model = Llama::load(vb, &config)?;

        Ok(Self { model, tokenizer, device, cache })
    }

    pub fn generate(&mut self, prompt: &str, max_tokens: usize, temperature: f64) -> Result<String> {
        // Encode prompt
        let encoding = self.tokenizer.encode(prompt, true)
            .map_err(|e| anyhow::anyhow!("{e}"))?;
        let mut tokens: Vec<u32> = encoding.get_ids().to_vec();

        let mut logits_processor = LogitsProcessor::new(
            42,                    // seed
            Some(temperature),     // temperature
            Some(0.9),             // top_p
        );

        let mut generated = String::new();

        for _ in 0..max_tokens {
            let input = Tensor::new(tokens.as_slice(), &self.device)?.unsqueeze(0)?;
            let logits = self.model.forward(&input, tokens.len() - 1, &mut self.cache)?;
            let logits = logits.squeeze(0)?.squeeze(0)?;

            let next_token = logits_processor.sample(&logits)?;
            tokens.push(next_token);

            // Decode token
            if let Ok(text) = self.tokenizer.decode(&[next_token], true) {
                generated.push_str(&text);
            }

            // Stop on EOS
            if next_token == self.tokenizer.token_to_id("</s>").unwrap_or(2) {
                break;
            }
        }

        Ok(generated)
    }
}
</code></pre>

<pre><code class="language-rust">// ── Axum HTTP Server ──────────────────────────────────────────
use axum::{extract::State, response::Json, routing::post, Router};
use serde::{Deserialize, Serialize};

#[derive(Deserialize)]
struct GenerateRequest {
    prompt: String,
    #[serde(default = "default_max_tokens")]
    max_tokens: usize,
    #[serde(default = "default_temperature")]
    temperature: f64,
}

fn default_max_tokens() -> usize { 256 }
fn default_temperature() -> f64 { 0.7 }

#[derive(Serialize)]
struct GenerateResponse {
    text: String,
    tokens_generated: usize,
    latency_ms: u64,
}

type SharedEngine = Arc<Mutex<InferenceEngine>>;

async fn generate_handler(
    State(engine): State<SharedEngine>,
    Json(req): Json<GenerateRequest>,
) -> Json<GenerateResponse> {
    let start = std::time::Instant::now();
    let mut engine = engine.lock().await;

    let text = engine.generate(&req.prompt, req.max_tokens, req.temperature)
        .unwrap_or_else(|e| format!("Error: {e}"));

    let tokens = text.split_whitespace().count();
    Json(GenerateResponse {
        text,
        tokens_generated: tokens,
        latency_ms: start.elapsed().as_millis() as u64,
    })
}

#[tokio::main]
async fn main() -> Result<()> {
    tracing_subscriber::fmt::init();

    let engine = Arc::new(Mutex::new(
        InferenceEngine::new("meta-llama/Llama-3.2-1B")?
    ));

    let app = Router::new()
        .route("/generate", post(generate_handler))
        .with_state(engine);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await?;
    tracing::info!("Inference server listening on :3000");
    axum::serve(listener, app).await?;
    Ok(())
}
</code></pre>
  `,
  project: {
    icon: "⚡",
    num: 13,
    title: "Rust ML Inference Engine",
    requirements: [
      "candle-based model loading and inference",
      "Autoregressive generation with top-p sampling",
      "Axum HTTP server with /generate endpoint",
      "Arc<Mutex<>> for thread-safe shared model state",
      "Benchmark: measure tokens/second throughput"
    ],
    deliverables: [
      "Working HTTP inference server (cargo run)",
      "curl demo generating text from a prompt",
      "Benchmark report: latency P50/P95/P99 under load",
      "Comparison vs Python (transformers) on same model",
      "Notes: what bottlenecks did you find?"
    ],
    steps: [
      "Set up Cargo project with all candle dependencies",
      "Implement InferenceEngine struct with model loading",
      "Test generate() function in a simple main()",
      "Build Axum server with /generate POST endpoint",
      "Add Arc<Mutex<>> for shared model state",
      "Test with curl: POST {prompt: 'Once upon a time'}",
      "Benchmark with wrk or k6: measure throughput and latency",
      "Document: how does it compare to Python?"
    ]
  },
  resources: [
    { title: "candle LLaMA Example", url: "https://github.com/huggingface/candle/tree/main/candle-examples/examples/llama", type: "tool" },
    { title: "candle-transformers crate", url: "https://docs.rs/candle-transformers/", type: "official" },
    { title: "GGUF Format Explained", url: "https://github.com/ggerganov/ggml/blob/master/docs/gguf.md", type: "article" },
    { title: "Axum 0.7 Documentation", url: "https://docs.rs/axum/", type: "official" },
    { title: "LLaMA 3.2 1B (HuggingFace)", url: "https://huggingface.co/meta-llama/Llama-3.2-1B", type: "tool" }
  ],
  exercises: [
    { title: "Streaming Response", description: "Convert the Axum endpoint to stream tokens as they're generated using Server-Sent Events (SSE). The client should see each token appear in real time rather than waiting for the full response.", hint: "axum::response::Sse and axum::response::sse::Event. Create a tokio::sync::mpsc channel, spawn generation in a task, stream tokens to client." },
    { title: "Add Batching", description: "Implement dynamic batching: queue incoming requests and process them as a batch when either 10ms has passed or the batch reaches 8 requests. Measure throughput improvement with batching enabled.", hint: "Use tokio::time::sleep and Arc<Mutex<Vec<Request>>>. Process the batch together with batched tensor operations." }
  ],
  aiCode: `
<pre><code class="language-rust">// AI-generated: KV-cache implementation for efficient autoregressive generation
use candle_core::{Tensor, Device, DType, Result};

pub struct KVCache {
    keys:   Vec<Option<Tensor>>,  // One per layer
    values: Vec<Option<Tensor>>,
    max_seq_len: usize,
}

impl KVCache {
    pub fn new(num_layers: usize, max_seq_len: usize) -> Self {
        Self {
            keys:   vec![None; num_layers],
            values: vec![None; num_layers],
            max_seq_len,
        }
    }

    pub fn update(&mut self, layer: usize, key: Tensor, value: Tensor) -> Result<(Tensor, Tensor)> {
        let (k, v) = match (&self.keys[layer], &self.values[layer]) {
            (Some(past_k), Some(past_v)) => {
                // Concatenate past keys/values with new ones along sequence dim
                (Tensor::cat(&[past_k, &key], 2)?,
                 Tensor::cat(&[past_v, &value], 2)?)
            }
            _ => (key, value)
        };

        // Trim to max_seq_len to prevent OOM
        let seq_len = k.dim(2)?;
        let (k, v) = if seq_len > self.max_seq_len {
            (k.narrow(2, seq_len - self.max_seq_len, self.max_seq_len)?,
             v.narrow(2, seq_len - self.max_seq_len, self.max_seq_len)?)
        } else { (k, v) };

        self.keys[layer]   = Some(k.clone());
        self.values[layer] = Some(v.clone());
        Ok((k, v))
    }
}
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — KV Cache:</strong>
  <ol>
    <li>What is the KV cache and why is it critical for inference efficiency? Without it, what must be recomputed?</li>
    <li>The cache is trimmed to max_seq_len — why? What are the memory implications of a very long sequence?</li>
    <li>dim(2) accesses the sequence dimension — assuming shape [B, H, T, D_k], what are B, H, T, D_k?</li>
    <li>This cache is not thread-safe. What would you add to make it safe for concurrent requests?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "Why is memory-mapped loading (mmaped_safetensors) important for large models?",
    options: [
      "It enables GPU acceleration automatically",
      "Memory-mapped files let the OS load only the needed model weights on demand — a 7B model can 'load' instantly even if all weights aren't in RAM, with the OS paging them in as needed",
      "It compresses the model weights to save disk space",
      "It enables multi-GPU parallelism"
    ],
    answer: 1,
    explanation: "With torch.load(), Python reads ALL weights into RAM before the model is usable. mmap() creates a file mapping — the model 'loads' in milliseconds, with the OS paging in only the weights that are actually accessed. For inference servers that serve many different models, this means models appear available immediately and share physical memory when possible."
  }]
};
