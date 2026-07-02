// ═══════════════════════════════════════════════════════════════
// DAY 29 — PROJECT 12: Rust ML Inference Engine with HuggingFace Candle
// Phase 3, Week 6 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 29, phase: 3, week: 6,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 12: Rust ML Inference Engine with HuggingFace Candle",
  shortTitle: "Candle Inference CLI",
  description: "Build a production CLI that downloads models from HuggingFace Hub and runs BERT/LLM inference entirely in Rust using the Candle framework with GGUF quantisation support.",
  topics: ["candle", "safetensors", "gguf", "quantisation", "hf-hub", "rust-inference", "embeddings"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["rust", "ai"],

  objectives: [
    "Download model weights from HuggingFace Hub using the hf-hub crate with caching",
    "Load safetensors model files and map weights into Candle Tensor objects",
    "Implement BERT embedding inference: tokenise \u2192 forward pass \u2192 mean pooling",
    "Load GGUF quantised models for efficient CPU inference of LLMs",
    "Build a CLI with subcommands: embed (semantic embeddings) and generate (text generation)",
    "Benchmark inference throughput and compare with Python transformers pipeline"
  ],

  theory: `<h3>Project Architecture: candle-cli</h3>
<p>We build a standalone Rust CLI that downloads transformer models from HuggingFace Hub and runs inference without any Python dependency. The binary is ~8MB and runs on any Linux/macOS system.</p>

<pre><code class="language-bash">$ candle-cli embed "The Rust programming language is blazing fast."
Embedding: [0.342, -0.218, 0.891, ...] (768 dims)

$ candle-cli embed --compare "Rust is fast." "Python is slow."
Cosine similarity: 0.847

$ candle-cli generate --model tinyllama --prompt "Explain Rust ownership in one sentence:"
Rust ownership ensures each value has exactly one owner, preventing memory leaks.</code></pre>

<h3>Cargo.toml Dependencies</h3>
<pre><code class="language-toml">[dependencies]
candle-core         = { version = "0.6", features = [] }
candle-nn           = "0.6"
candle-transformers = "0.6"
hf-hub              = { version = "0.3", features = ["tokio"] }
tokenizers          = { version = "0.19", features = ["http"] }
clap                = { version = "4", features = ["derive"] }
anyhow              = "1"
tokio               = { version = "1", features = ["full"] }
serde               = { version = "1", features = ["derive"] }
serde_json          = "1"</code></pre>

<h3>BERT Embedding Inference in Candle</h3>
<pre><code class="language-rust">use candle_core::{Device, DType, Tensor};
use candle_nn::VarBuilder;
use candle_transformers::models::bert::{BertModel, Config};
use hf_hub::{api::sync::Api, Repo, RepoType};
use tokenizers::Tokenizer;

pub struct EmbeddingPipeline {
    model:     BertModel,
    tokenizer: Tokenizer,
    device:    Device,
}

impl EmbeddingPipeline {
    pub fn load(model_id: &amp;str) -&gt; anyhow::Result&lt;Self&gt; {
        let device = Device::Cpu;
        let api = Api::new()?;
        let repo = api.repo(Repo::new(model_id.to_string(), RepoType::Model));

        // Download files (cached after first download)
        let config_path    = repo.get("config.json")?;
        let weights_path   = repo.get("model.safetensors")?;
        let tokenizer_path = repo.get("tokenizer.json")?;

        // Load config
        let config: Config = serde_json::from_reader(std::fs::File::open(config_path)?)?;

        // Load weights
        let vb = unsafe {
            VarBuilder::from_mmaped_safetensors(&amp;[weights_path], DType::F32, &amp;device)?
        };
        let model = BertModel::load(vb, &amp;config)?;
        let tokenizer = Tokenizer::from_file(tokenizer_path).map_err(|e| anyhow::anyhow!("{e}"))?;

        Ok(Self { model, tokenizer, device })
    }

    pub fn embed(&amp;self, text: &amp;str) -&gt; anyhow::Result&lt;Vec&lt;f32&gt;&gt; {
        let encoding = self.tokenizer.encode(text, true)
            .map_err(|e| anyhow::anyhow!("{e}"))?;

        let input_ids = Tensor::new(encoding.get_ids(), &amp;self.device)?.unsqueeze(0)?;
        let token_type_ids = Tensor::zeros_like(&amp;input_ids)?;
        let attention_mask = Tensor::new(encoding.get_attention_mask(), &amp;self.device)?.unsqueeze(0)?;

        let output = self.model.forward(&amp;input_ids, &amp;token_type_ids, Some(&amp;attention_mask))?;

        // Mean pooling over token dimension
        let mask = attention_mask.unsqueeze(2)?.to_dtype(DType::F32)?;
        let sum = output.broadcast_mul(&amp;mask)?.sum(1)?;
        let count = mask.sum(1)?;
        let mean = sum.broadcast_div(&amp;count)?;

        Ok(mean.squeeze(0)?.to_vec1::<f32>()?)
    }

    pub fn cosine_similarity(a: &amp;[f32], b: &amp;[f32]) -&gt; f32 {
        let dot: f32 = a.iter().zip(b).map(|(x, y)| x * y).sum();
        let norm_a: f32 = a.iter().map(|x| x * x).sum::<f32>().sqrt();
        let norm_b: f32 = b.iter().map(|x| x * x).sum::<f32>().sqrt();
        dot / (norm_a * norm_b + 1e-8)
    }
}</code></pre>

<h3>CLI with Clap</h3>
<pre><code class="language-rust">use clap::{Parser, Subcommand};

#[derive(Parser)]
#[command(name = "candle-cli", about = "🦀 Rust ML Inference with Candle")]
struct Cli {
    #[command(subcommand)]
    cmd: Commands,
}

#[derive(Subcommand)]
enum Commands {
    /// Generate text embeddings
    Embed {
        text: String,
        #[arg(short, long)] compare: Option&lt;String&gt;,
        #[arg(short, long, default_value = "sentence-transformers/all-MiniLM-L6-v2")]
        model: String,
    },
}

#[tokio::main]
async fn main() -&gt; anyhow::Result&lt;()&gt; {
    let cli = Cli::parse();
    match cli.cmd {
        Commands::Embed { text, compare, model } =&gt; {
            println!("Loading model: {model}...");
            let pipeline = EmbeddingPipeline::load(&amp;model)?;
            let emb_a = pipeline.embed(&amp;text)?;
            println!("Embedding ({} dims): [{:.3}, {:.3}, ...]",
                     emb_a.len(), emb_a[0], emb_a[1]);
            if let Some(b) = compare {
                let emb_b = pipeline.embed(&amp;b)?;
                let sim = EmbeddingPipeline::cosine_similarity(&amp;emb_a, &amp;emb_b);
                println!("Cosine similarity: {sim:.4}");
            }
        }
    }
    Ok(())
}</code></pre>

<div class="info-box tip">💡 <strong>HF Hub Caching:</strong> The hf-hub crate caches downloaded files in <code>~/.cache/huggingface/hub/</code>. First run downloads the model; subsequent runs use the local cache. For production, bake the model into your Docker image.</div>`,

  project: {
    icon: "\ud83e\udd80",
    num: 12,
    title: "Rust ML Inference Engine with HuggingFace Candle",
    requirements: ["EmbeddingPipeline that downloads and caches models from HF Hub",
        "BERT forward pass producing 768-dim embeddings",
        "Cosine similarity computation between two embeddings",
        "CLI with embed subcommand working end-to-end"],
    deliverables: ["cargo build --release produces a working binary",
        "candle-cli embed 'Hello world' outputs a vector",
        "candle-cli embed --compare 'cat' 'dog' outputs similarity ~0.8+",
        "Benchmark: embedding throughput in sentences/second"],
    steps: ["cargo new candle-cli && add Candle dependencies to Cargo.toml",
        "Implement EmbeddingPipeline::load() with hf-hub and safetensors",
        "Implement embed() with tokenisation, forward pass, and mean pooling",
        "Implement cosine_similarity() as a static method",
        "Build CLI with Clap: embed subcommand with --model and --compare flags",
        "Test: cargo run -- embed 'Rust is fast' --compare 'Go is fast'",
        "Add batch embedding support for multiple texts",
        "Build release binary and measure inference time per sentence"]
  },

  resources: [
    { title: "Candle GitHub Repository", url: "https://github.com/huggingface/candle", type: "official" },
    { title: "Candle Book and Examples", url: "https://huggingface.github.io/candle/", type: "official" },
    { title: "candle-transformers crate docs", url: "https://docs.rs/candle-transformers/latest/candle_transformers/", type: "official" },
    { title: "hf-hub crate documentation", url: "https://docs.rs/hf-hub/latest/hf_hub/", type: "official" },
    { title: "safetensors format specification", url: "https://huggingface.co/docs/safetensors/index", type: "official" },
    { title: "sentence-transformers models on HF Hub", url: "https://huggingface.co/sentence-transformers", type: "official" },
    { title: "candle-nn crate documentation", url: "https://docs.rs/candle-nn/latest/candle_nn/", type: "official" },
    { title: "clap crate documentation", url: "https://docs.rs/clap/latest/clap/", type: "official" },
    { title: "Tokio — Official Documentation", url: "https://tokio.rs/", type: "official" },
    { title: "llama.cpp GitHub Repository (GGUF quantisation)", url: "https://github.com/ggerganov/llama.cpp", type: "github" }
  ],

  exercises: [
    { title: "Add batch embedding", description: "Extend EmbeddingPipeline with an embed_batch(texts: &[&str]) method that tokenises all texts with padding and runs a single batched forward pass. Compare throughput vs calling embed() in a loop for 100 texts.", hint: "Use tokenizer.encode_batch() for batched tokenisation. Stack individual tensors with Tensor::stack()." },
    { title: "Cosine similarity search", description: "Build a simple in-memory semantic search: embed 20 sentences from a text file, store them. Given a query sentence, find the top-3 most similar by cosine similarity. Print the matched sentences and scores.", hint: "Store embeddings in a Vec<(String, Vec<f32>)>. Iterate and compute cosine_similarity for each, then sort by score descending." }
  ],

  quiz: [
    { question: "What is the key advantage of Candle over Python transformers for production inference?", options: ["It supports more model types", "Candle produces a statically-linked Rust binary with no Python runtime, no CUDA drivers, and no pip dependencies \u2014 deployable anywhere", "It is faster for training", "It has a GUI"], answer: 1, explanation: "Candle-based inference binaries are ~8MB and run on any Linux/macOS system without installing Python, pip packages, or CUDA drivers. This dramatically simplifies deployment to edge devices, serverless functions, and bare-metal servers." },
    { question: "What does mean pooling do in BERT embedding generation?", options: ["It averages the attention weights", "It averages all token output vectors (weighted by attention mask) to produce a single fixed-size sentence embedding", "It picks the [CLS] token only", "It applies max-pooling over the sequence"], answer: 1, explanation: "BERT outputs one vector per token. Mean pooling averages these across the sequence length (using attention mask to ignore padding), producing a single fixed-size representation for the whole sentence that works well for semantic similarity." }
  ]
};
