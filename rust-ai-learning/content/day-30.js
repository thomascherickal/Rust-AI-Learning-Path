export default {
  day: 30, date: "2026-07-17", phase: 2, week: 6, weekday: "Friday",
  type: "lesson", title: "Rust for AI: ndarray, linfa & candle",
  shortTitle: "Rust ML Libraries", difficulty: "advanced",
  estimatedTime: "3.5 hours", techPills: ["rust", "ai"],
  topics: ["ndarray", "linfa", "candle", "rust-ml", "inference", "huggingface-rust"],
  description: "Explore Rust's growing ML ecosystem — from numerical computing with ndarray to running LLMs locally with Hugging Face candle.",
  objectives: [
    "Perform numerical computing with ndarray (Rust's NumPy equivalent)",
    "Train classical ML models with linfa (scikit-learn for Rust)",
    "Run inference with candle (Rust's PyTorch equivalent from HuggingFace)",
    "Understand why Rust is compelling for AI inference: safety + speed",
    "Load and run a BERT model in pure Rust",
    "Benchmark Rust vs Python inference latency"
  ],
  theory: `
<h3>ndarray — Numerical Computing in Rust</h3>
<pre><code class="language-toml"># Cargo.toml
[dependencies]
ndarray = { version = "0.16", features = ["rayon", "serde"] }
ndarray-rand = "0.15"
ndarray-stats = "0.5"
linfa = "0.7"
linfa-linear = "0.7"
linfa-clustering = "0.7"
candle-core = { version = "0.6", features = ["cuda"] }
candle-transformers = "0.6"
candle-nn = "0.6"
tokenizers = "0.19"
</code></pre>

<pre><code class="language-rust">use ndarray::{Array1, Array2, Axis, s};
use ndarray_rand::{RandomExt, rand_distr::Normal};
use ndarray_stats::QuantileExt;

fn ndarray_demo() {
    // Create arrays
    let a: Array2<f64> = Array2::zeros((3, 4));
    let b: Array2<f64> = Array2::eye(3);  // Identity matrix
    let c = Array1::from_vec(vec![1.0, 2.0, 3.0, 4.0]);

    // Random arrays
    let rand_mat: Array2<f64> = Array2::random((100, 50), Normal::new(0.0, 1.0).unwrap());

    // Slicing (like NumPy)
    let slice = rand_mat.slice(s![..10, ..5]);  // First 10 rows, 5 cols

    // Operations
    let transposed = rand_mat.t();                    // Transpose
    let col_means = rand_mat.mean_axis(Axis(0)).unwrap(); // Mean per column
    let matrix_product = rand_mat.dot(&transposed);  // MatMul [100x50] @ [50x100] = [100x100]

    // Statistics
    println!("Max: {}", rand_mat.max().unwrap());
    println!("Min: {}", rand_mat.min().unwrap());
    println!("Mean: {:.4}", rand_mat.mean().unwrap());
}

// Linear Regression with linfa
use linfa::prelude::*;
use linfa_linear::LinearRegression;
use ndarray::Array;

fn train_linear_regression() -> Result<(), Box<dyn std::error::Error>> {
    // Generate synthetic data: y = 2x + 1 + noise
    let n = 1000usize;
    let x: Array2<f64> = Array::random((n, 1), Normal::new(0.0, 1.0)?);
    let noise: Array1<f64> = Array::random(n, Normal::new(0.0, 0.1)?);
    let y: Array1<f64> = x.column(0).mapv(|v| 2.0 * v + 1.0) + noise;

    let dataset = Dataset::new(x, y).split_with_ratio(0.8);
    let (train, test) = dataset;

    // Train
    let model = LinearRegression::default().fit(&train)?;
    println!("Intercept: {:.4}", model.intercept());
    println!("Slope: {:.4}", model.params()[0]);  // Should be ~2.0

    // Evaluate
    let predictions = model.predict(&test);
    let mse: f64 = (predictions - test.targets()).mapv(|e| e.powi(2)).mean().unwrap();
    println!("Test MSE: {:.6}", mse);  // Should be ~0.01
    Ok(())
}
</code></pre>

<h3>candle — Run LLMs in Rust</h3>
<pre><code class="language-rust">// Run BERT inference with candle (HuggingFace)
use candle_core::{Device, Tensor, DType};
use candle_nn::VarBuilder;
use candle_transformers::models::bert::{BertModel, Config};
use tokenizers::Tokenizer;
use hf_hub::{api::sync::Api, Repo, RepoType};

fn bert_embeddings() -> candle_core::Result<()> {
    let device = Device::Cpu;  // Device::new_cuda(0)? for GPU

    // Download model from HuggingFace Hub
    let api = Api::new()?;
    let repo = api.repo(Repo::new("bert-base-uncased".to_string(), RepoType::Model));

    let tokenizer_file = repo.get("tokenizer.json")?;
    let weights_file   = repo.get("model.safetensors")?;
    let config_file    = repo.get("config.json")?;

    // Load tokenizer
    let tokenizer = Tokenizer::from_file(tokenizer_file).unwrap();

    // Load model config
    let config: Config = serde_json::from_reader(std::fs::File::open(config_file)?)?;

    // Load weights
    let vb = VarBuilder::from_safetensors(&[weights_file], DType::F32, &device)?;
    let model = BertModel::load(vb, &config)?;

    // Tokenize
    let text = "The ownership model makes Rust memory safe.";
    let encoding = tokenizer.encode(text, true).unwrap();

    let input_ids  = Tensor::new(encoding.get_ids(), &device)?.unsqueeze(0)?;     // [1, T]
    let token_type = Tensor::zeros(input_ids.shape(), DType::U32, &device)?;      // [1, T]
    let attn_mask  = Tensor::ones(input_ids.shape(), DType::U8, &device)?;        // [1, T]

    // Forward pass
    let embeddings = model.forward(&input_ids, &token_type, Some(&attn_mask))?;
    println!("Embeddings shape: {:?}", embeddings.shape());  // [1, T, 768]

    // Mean pooling -> sentence embedding
    let sentence_embedding = embeddings.mean(1)?;  // [1, 768]
    println!("Sentence embedding shape: {:?}", sentence_embedding.shape());

    Ok(())
}
</code></pre>
  `,
  resources: [
    { title: "ndarray Documentation", url: "https://docs.rs/ndarray/", type: "official" },
    { title: "linfa — Rust ML Framework", url: "https://rust-ml.github.io/linfa/", type: "official" },
    { title: "candle — HuggingFace Rust ML", url: "https://github.com/huggingface/candle", type: "official" },
    { title: "candle Examples", url: "https://github.com/huggingface/candle/tree/main/candle-examples", type: "tool" },
    { title: "Rust ML Ecosystem Overview", url: "https://www.arewelearningyet.com/", type: "article" },
    { title: "hf-hub crate", url: "https://docs.rs/hf-hub/", type: "official" }
  ],
  exercises: [
    { title: "K-Means Clustering in Rust", description: "Use linfa-clustering to cluster the Iris dataset (download as CSV). Apply KMeans with k=3, evaluate purity score, and compare with Python sklearn. Visualize cluster assignments by printing a summary.", hint: "use linfa_clustering::KMeans; dataset.shuffle(); KMeans::params(3).fit(&dataset)." },
    { title: "Sentence Similarity with candle", description: "Load sentence-transformers/all-MiniLM-L6-v2 using candle. Embed 10 sentences. Compute the cosine similarity matrix. Find the most similar pair. Benchmark: compare latency vs Python sentence-transformers.", hint: "Cosine similarity: dot(a, b) / (||a|| * ||b||). Use Tensor::matmul() for the full similarity matrix." }
  ],
  aiCode: `
<pre><code class="language-rust">// AI-generated: Neural network from scratch with candle
use candle_core::{Device, Tensor, DType, Result};
use candle_nn::{Module, linear, Linear, relu, Dropout, VarMap, VarBuilder, SGD};

struct TwoLayerMLP {
    fc1: Linear,
    fc2: Linear,
    fc3: Linear,
    dropout: Dropout,
}

impl TwoLayerMLP {
    fn new(vb: VarBuilder) -> Result<Self> {
        Ok(Self {
            fc1: linear(784, 256, vb.pp("fc1"))?,
            fc2: linear(256, 128, vb.pp("fc2"))?,
            fc3: linear(128, 10,  vb.pp("fc3"))?,
            dropout: Dropout::new(0.2),
        })
    }
}

impl Module for TwoLayerMLP {
    fn forward(&self, x: &Tensor) -> Result<Tensor> {
        let x = relu(&self.fc1.forward(x)?)?;
        let x = self.dropout.forward(&x, true)?;
        let x = relu(&self.fc2.forward(&x)?)?;
        self.fc3.forward(&x)
    }
}
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — candle Neural Net:</strong>
  <ol>
    <li>What does vb.pp("fc1") do? Why is this namespace important for weight loading/saving?</li>
    <li>The dropout.forward() takes a second bool — what is it for? What happens if you pass false?</li>
    <li>There's no softmax in forward() — where should it be applied? (Hint: CrossEntropyLoss in candle)</li>
    <li>Compare this to PyTorch: what API similarities do you see? What is different?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "Why is Rust a compelling choice for ML inference (vs Python) in production?",
    options: [
      "Rust has better GPU support than Python",
      "Rust provides: zero-cost abstractions (no GC pauses), memory safety without runtime overhead, easy deployment (single binary), thread safety by compiler, and predictable latency — critical for production SLAs",
      "Rust can access more GPU memory than PyTorch",
      "Rust models are automatically quantized"
    ],
    answer: 1,
    explanation: "Python's GIL, GC overhead, and runtime make it unsuitable for low-latency inference (< 10ms p99). Rust's zero-cost abstractions mean you pay only for what you use. The type system catches data races at compile time. A Rust inference server is a single binary with no dependency hell. Cloudflare, Discord, and many AI companies use Rust for their performance-critical inference paths."
  }]
};
