// ═══════════════════════════════════════════════════════════════
// DAY 28 — HuggingFace Candle: Rust ML Inference Framework
// Phase 2, Week 6 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 28, phase: 2, week: 6,
  weekday: "Tuesday",
  type: "lesson",
  title: "HuggingFace Candle: Rust ML Inference Framework",
  shortTitle: "Candle Inference",
  description: "Learn the Candle ML framework from HuggingFace \u2014 a minimalist Rust tensor library with CUDA/Metal support. Run text embedding inference with real transformer weights downloaded from the Hub.",
  topics: ["candle", "safetensors", "rust-inference", "embeddings", "gguf", "quantization", "hf-hub"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["rust", "ai"],

  objectives: [
    "Explain Candle's design philosophy vs PyTorch and LibTorch",
    "Create and operate on Candle Tensor objects with different backends",
    "Download model weights from HuggingFace Hub using the hf-hub crate",
    "Load safetensors weight files into Candle tensors",
    "Run a BERT-style embedding model forward pass end-to-end in Rust",
    "Benchmark Candle inference throughput vs transformers (Python) on the same hardware"
  ],

  theory: `<h3>Candle — HuggingFace's Rust ML Framework</h3>
<p>Candle is a minimalist ML framework for Rust written by HuggingFace. Unlike LibTorch bindings, Candle is 100% Rust — no C++ compilation, no dynamic linking. It supports CPU, CUDA, and Metal backends and focuses on inference rather than training.</p>

<table class="comparison-table">
  <tr><th>Framework</th><th>Language</th><th>Target</th><th>Binary Size</th></tr>
  <tr><td>Candle</td><td>Rust</td><td>Inference</td><td>~5MB static</td></tr>
  <tr><td>LibTorch bindings</td><td>Rust + C++</td><td>Train+Infer</td><td>~700MB</td></tr>
  <tr><td>ONNX Runtime</td><td>C++ bindings</td><td>Inference</td><td>~80MB</td></tr>
  <tr><td>Burn (WGPU)</td><td>Rust</td><td>Train+Infer</td><td>~15MB</td></tr>
</table>

<h3>Cargo.toml Setup</h3>
<pre><code class="language-toml">[dependencies]
candle-core         = { version = "0.6", features = ["cuda"] }
candle-nn           = "0.6"
candle-transformers = "0.6"
hf-hub              = { version = "0.3", features = ["tokio"] }
tokenizers          = "0.19"
anyhow              = "1"
tokio               = { version = "1", features = ["full"] }</code></pre>

<h3>Tensor Basics in Candle</h3>
<pre><code class="language-rust">use candle_core::{Device, DType, Tensor};

fn main() -&gt; anyhow::Result&lt;()&gt; {
    let device = Device::cuda_if_available(0)?;   // GPU or CPU fallback

    // Create tensors
    let a = Tensor::randn(0f32, 1.0, (3, 4), &amp;device)?;
    let b = Tensor::zeros((4, 2), DType::F32, &amp;device)?;

    // Operations
    let c = a.matmul(&amp;b)?;                // (3, 2) result
    let d = a.broadcast_add(&amp;Tensor::new(&amp;[1f32], &amp;device)?)?;
    let e = a.relu()?;

    // Shape inspection
    println!("Shape: {:?}", c.shape());   // [3, 2]
    println!("DType: {:?}", c.dtype());   // F32

    // Move to specific device
    let cpu_tensor = a.to_device(&amp;Device::Cpu)?;
    let data: Vec&lt;f32&gt; = cpu_tensor.flatten_all()?.to_vec1()?;
    println!("Values: {:?}", &amp;data[..4]);

    Ok(())
}</code></pre>

<h3>Downloading from HuggingFace Hub & Loading Safetensors</h3>
<pre><code class="language-rust">use hf_hub::{api::sync::Api, Repo, RepoType};
use candle_core::{Device, Tensor};
use std::collections::HashMap;

fn download_model(repo_id: &amp;str, filename: &amp;str) -&gt; anyhow::Result&lt;std::path::PathBuf&gt; {
    let api = Api::new()?;
    let repo = api.repo(Repo::new(repo_id.to_string(), RepoType::Model));
    let path = repo.get(filename)?;   // Downloads to HF cache (~/.cache/huggingface)
    println!("Downloaded to: {}", path.display());
    Ok(path)
}

fn load_safetensors(path: std::path::PathBuf, device: &amp;Device)
    -&gt; anyhow::Result&lt;HashMap&lt;String, Tensor&gt;&gt;
{
    let tensors = candle_core::safetensors::load(path, device)?;
    println!("Loaded {} tensors", tensors.len());
    for (name, tensor) in &amp;tensors {
        println!("  {}: {:?} {:?}", name, tensor.shape(), tensor.dtype());
    }
    Ok(tensors)
}</code></pre>

<h3>Running BERT Embeddings with Candle</h3>
<pre><code class="language-rust">use candle_transformers::models::bert::{BertModel, Config};
use candle_core::{Device, Tensor};
use tokenizers::Tokenizer;

async fn compute_embeddings(sentences: &amp;[&amp;str]) -&gt; anyhow::Result&lt;Tensor&gt; {
    let device = Device::cuda_if_available(0)?;

    // Download model and tokenizer
    let api = hf_hub::api::sync::Api::new()?;
    let repo  = api.repo(hf_hub::Repo::new("sentence-transformers/all-MiniLM-L6-v2".into(),
                                            hf_hub::RepoType::Model));
    let config_path    = repo.get("config.json")?;
    let weights_path   = repo.get("model.safetensors")?;
    let tokenizer_path = repo.get("tokenizer.json")?;

    // Load config, weights, tokenizer
    let config: Config = serde_json::from_reader(std::fs::File::open(config_path)?)?;
    let weights = candle_core::safetensors::load(weights_path, &amp;device)?;
    let vb = candle_nn::VarBuilder::from_tensors(weights, candle_core::DType::F32, &amp;device);
    let model = BertModel::load(vb, &amp;config)?;
    let tokenizer = Tokenizer::from_file(tokenizer_path)?;

    // Tokenise and encode
    let encoding = tokenizer.encode_batch(sentences.to_vec(), true)?;
    let token_ids: Vec&lt;u32&gt; = encoding[0].get_ids().to_vec();
    let input_ids = Tensor::new(token_ids.as_slice(), &amp;device)?.unsqueeze(0)?;

    // Forward pass — get [CLS] embedding
    let output = model.forward(&amp;input_ids, &amp;input_ids.ones_like()?, None)?;
    let cls_embedding = output.i((.., 0, ..))?;   // [batch, hidden_size]

    println!("Embedding shape: {:?}", cls_embedding.shape()); // [1, 384]
    Ok(cls_embedding)
}</code></pre>

<div class="info-box important">⚠️ <strong>Safetensors vs GGUF:</strong> Use safetensors for standard HuggingFace models (full precision, FP32/BF16). Use GGUF format (via candle's GGUF support) for quantised local LLMs (4-bit, 8-bit). GGUF allows running 7B parameter models on a laptop CPU.</div>`,

  resources: [
    { title: "Candle GitHub Repository", url: "https://github.com/huggingface/candle", type: "official" },
    { title: "Candle Official Examples", url: "https://github.com/huggingface/candle/tree/main/candle-examples", type: "official" },
    { title: "hf-hub Crate Documentation", url: "https://docs.rs/hf-hub/latest/hf_hub/", type: "official" },
    { title: "Safetensors Format Specification", url: "https://huggingface.co/docs/safetensors/index", type: "official" },
    { title: "Candle \u2014 Running LLaMA 3 Example", url: "https://github.com/huggingface/candle/tree/main/candle-examples/examples/llama", type: "official" },
    { title: "GGUF File Format Specification", url: "https://github.com/ggerganov/ggml/blob/master/docs/gguf.md", type: "doc" },
    { title: "candle-core Crate Documentation", url: "https://docs.rs/candle-core/latest/candle_core/", type: "official" },
    { title: "HuggingFace Hub Documentation", url: "https://huggingface.co/docs/hub/index", type: "official" },
    { title: "HuggingFace tokenizers GitHub Repository", url: "https://github.com/huggingface/tokenizers", type: "github" },
    { title: "sentence-transformers/all-MiniLM-L6-v2 Model Card", url: "https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2", type: "doc" }
  ],

  exercises: [
    { title: "Tensor operations benchmark", description: "Create two 1024x1024 f32 tensors in Candle (CPU backend). Compute matmul, relu, and softmax. Measure wall time for each operation. Compare with PyTorch for the same operations.", hint: "Use candle_core::Device::Cpu. For timing: std::time::Instant::now() before and .elapsed() after each op." },
    { title: "Download and inspect model weights", description: "Use hf-hub to download 'bert-base-uncased/model.safetensors'. Load the weights into a HashMap<String, Tensor>. Print the names and shapes of all tensors whose name contains 'attention'.", hint: "Filter with: tensors.iter().filter(|(k,_)| k.contains('attention')).for_each(...)" }
  ],

  quiz: [
    { question: "What is the main architectural difference between Candle and LibTorch Rust bindings?", options: ["Candle is slower", "Candle is written entirely in Rust with no C++ dependency, producing small static binaries, while LibTorch bindings require the full PyTorch C++ runtime (~700MB)", "Candle doesn't support CUDA", "LibTorch bindings are open-source; Candle is proprietary"], answer: 1, explanation: "LibTorch bindings call into the C++ PyTorch library, which requires dynamic linking against large .so files. Candle implements tensor operations natively in Rust \u2014 the entire stack compiles to a single Rust binary with no external ML framework dependency." },
    { question: "Why is the safetensors format preferred over pickle (.bin) for model weights?", options: ["Safetensors files are smaller", "Safetensors is safe (no arbitrary code execution during loading unlike pickle), supports zero-copy mmap loading, and includes metadata for fast tensor inspection", "Safetensors supports more data types", "Pickle format is deprecated"], answer: 1, explanation: "Python pickle can execute arbitrary code during deserialization \u2014 a security risk when downloading community models. Safetensors is a simple, safe format that supports memory-mapped loading (zero-copy) and is language-agnostic." }
  ]
};
