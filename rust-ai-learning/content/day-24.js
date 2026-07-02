// ═══════════════════════════════════════════════════════════════
// DAY 24 — PROJECT 10: Deep Learning in Rust with Burn
// Phase 2, Week 5 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 24, phase: 2, week: 5,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 10: Deep Learning in Rust with Burn",
  shortTitle: "Burn Deep Learning",
  description: "Build and train a neural network entirely in Rust using the Burn framework \u2014 define model architecture, configure backends, write a training loop, and serialize weights.",
  topics: ["burn", "deep-learning-rust", "wgpu", "tensors-burn", "model-training", "model-serialization"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["rust"],

  objectives: [
    "Configure Burn backends: NdArray (CPU), WGPU (GPU without CUDA), and LibTorch",
    "Define neural network architectures using Burn's Module derive macro",
    "Implement the forward pass and connect loss functions and optimizers",
    "Write a training loop using Burn's Learner API",
    "Serialize trained model weights with Burn's record system",
    "Evaluate model accuracy and compare performance with PyTorch equivalents"
  ],

  theory: `<h3>Why Burn? Rust Deep Learning Without Compromise</h3>
<p>Burn is a deep learning framework written entirely in Rust. Unlike bindings to LibTorch, Burn compiles to native Rust — enabling static binaries, compile-time model safety, and cross-platform GPU via WGPU (WebGPU/Vulkan/Metal/DX12). No Python runtime required in production.</p>

<h3>Cargo.toml Setup</h3>
<pre><code class="language-toml">[dependencies]
burn = { version = "0.13", features = ["train", "wgpu", "ndarray"] }
burn-ndarray = "0.13"
burn-wgpu    = "0.13"
burn-train   = "0.13"
serde        = { version = "1", features = ["derive"] }
anyhow       = "1"</code></pre>

<h3>Model Architecture with Module Derive</h3>
<pre><code class="language-rust">use burn::prelude::*;
use burn::nn::{Linear, LinearConfig, Relu, BatchNorm, BatchNormConfig, Dropout, DropoutConfig};

#[derive(Module, Debug)]
pub struct MlpModel&lt;B: Backend&gt; {
    linear1: Linear&lt;B&gt;,
    bn1:     BatchNorm&lt;B, 1&gt;,
    relu:    Relu,
    dropout: Dropout,
    linear2: Linear&lt;B&gt;,
    linear3: Linear&lt;B&gt;,
}

impl&lt;B: Backend&gt; MlpModel&lt;B&gt; {
    pub fn new(device: &amp;B::Device) -&gt; Self {
        Self {
            linear1: LinearConfig::new(784, 256).init(device),
            bn1:     BatchNormConfig::new(256).init(device),
            relu:    Relu::new(),
            dropout: DropoutConfig::new(0.3).init(),
            linear2: LinearConfig::new(256, 128).init(device),
            linear3: LinearConfig::new(128, 10).init(device),
        }
    }

    pub fn forward(&amp;self, x: Tensor&lt;B, 2&gt;) -&gt; Tensor&lt;B, 2&gt; {
        let x = self.linear1.forward(x);
        let x = self.bn1.forward(x);
        let x = self.relu.forward(x);
        let x = self.dropout.forward(x);
        let x = self.linear2.forward(x);
        let x = self.relu.forward(x);
        self.linear3.forward(x)
    }
}</code></pre>

<h3>Training with Burn's Learner API</h3>
<pre><code class="language-rust">use burn::optim::AdamConfig;
use burn::train::{LearnerBuilder, ClassificationOutput};
use burn::train::metric::{AccuracyMetric, LossMetric};

#[derive(Module, Debug)]
pub struct MnistClassifier&lt;B: Backend&gt; { model: MlpModel&lt;B&gt; }

impl&lt;B: Backend&gt; TrainStep&lt;MnistBatch&lt;B&gt;, ClassificationOutput&lt;B&gt;&gt; for MnistClassifier&lt;B&gt; {
    fn step(&amp;self, batch: MnistBatch&lt;B&gt;) -&gt; TrainOutput&lt;ClassificationOutput&lt;B&gt;&gt; {
        let output = self.model.forward(batch.images);
        let output = ClassificationOutput::new(
            cross_entropy_with_logits_loss(output.clone(), batch.targets.clone()),
            output, batch.targets,
        );
        TrainOutput::new(self, output.loss.backward(), output)
    }
}

fn train&lt;B: AutodiffBackend&gt;(device: B::Device) {
    let model = MnistClassifier { model: MlpModel::new(&amp;device) };
    let optimizer = AdamConfig::new().with_weight_decay(Some(1e-4)).init();

    let learner = LearnerBuilder::new("./artefacts")
        .metric_train_numeric(AccuracyMetric::new())
        .metric_valid_numeric(AccuracyMetric::new())
        .metric_train_numeric(LossMetric::new())
        .with_file_checkpointer(1)
        .num_epochs(10)
        .build(model, optimizer, 1e-3);

    let trained = learner.fit(train_ds, valid_ds);
    trained.model.save_file("mnist_model", &amp;CompactRecorder::new()).unwrap();
}</code></pre>

<h3>Backend Selection — CPU vs GPU</h3>
<pre><code class="language-rust">use burn_ndarray::NdArray;      // Pure Rust CPU
use burn_wgpu::Wgpu;            // GPU via WGPU (no CUDA required)

// Development: CPU with NdArray
type DevBackend = NdArray&lt;f32&gt;;
train::&lt;burn::backend::Autodiff&lt;DevBackend&gt;&gt;(Default::default());

// Production: GPU with WGPU (Vulkan/Metal/DX12/WebGPU)
type ProdBackend = Wgpu&lt;f32, i32&gt;;
train::&lt;burn::backend::Autodiff&lt;ProdBackend&gt;&gt;(Default::default());</code></pre>

<div class="info-box tip">💡 <strong>Zero Python Dependency:</strong> A trained Burn model can be compiled into a single statically-linked binary with all weights embedded, deployable to any Linux/macOS/Windows system without Python, CUDA drivers, or any runtime installation.</div>`,

  project: {
    icon: "\ud83d\udd25",
    num: 10,
    title: "Deep Learning in Rust with Burn",
    requirements: ["MlpModel struct with at least 3 layers using Module derive",
        "Training loop using Burn's Learner API with accuracy and loss metrics",
        "WGPU or NdArray backend configured and running",
        "Model saved with CompactRecorder and loaded successfully"],
    deliverables: ["Cargo project compiling with `cargo build --release`",
        "Training output showing loss and accuracy per epoch",
        "Saved model file (model.bin or model.mpk)",
        "Test accuracy >= 96% on MNIST validation set"],
    steps: ["cargo new burn-mnist && add Burn dependencies to Cargo.toml",
        "Implement the MlpModel struct with Module derive",
        "Create MnistBatch struct and data loaders",
        "Implement TrainStep and ValidStep for MnistClassifier",
        "Configure LearnerBuilder with metrics and checkpointing",
        "Run training for 10 epochs and monitor accuracy curve",
        "Save the trained model and verify load round-trip"]
  },

  resources: [
    { title: "Burn Framework Official Website", url: "https://burn.dev/", type: "official" },
    { title: "Burn GitHub Repository", url: "https://github.com/tracel-ai/burn", type: "official" },
    { title: "Burn Book (Official Guide)", url: "https://burn.dev/book/", type: "official" },
    { title: "Burn WGPU Backend Docs", url: "https://docs.rs/burn-wgpu/latest/burn_wgpu/", type: "official" },
    { title: "burn-train Learner API", url: "https://docs.rs/burn-train/latest/burn_train/", type: "official" },
    { title: "Burn Examples (GitHub)", url: "https://github.com/tracel-ai/burn/tree/main/examples", type: "github" },
    { title: "wgpu GitHub Repository", url: "https://github.com/gfx-rs/wgpu", type: "github" },
    { title: "burn crate docs.rs", url: "https://docs.rs/burn/latest/burn/", type: "official" },
    { title: "burn-ndarray crate docs.rs", url: "https://docs.rs/burn-ndarray/latest/burn_ndarray/", type: "official" },
    { title: "Burn Book — Basic Workflow", url: "https://burn.dev/book/basic-workflow/", type: "official" }
  ],

  exercises: [
    { title: "Add convolutional layers", description: "Modify MlpModel to use Conv2d layers for the first two layers instead of Linear (suitable for 28x28 MNIST images). Configure Conv2dConfig with appropriate kernel sizes and use AdaptiveAvgPool2d before the final linear layer.", hint: "Use burn::nn::conv::{Conv2d, Conv2dConfig}. Input shape becomes [batch, 1, 28, 28]." },
    { title: "Weight serialization round-trip", description: "Save a trained model with CompactRecorder, then load it back into a fresh MlpModel instance. Verify that the loaded model produces identical outputs as the saved model for 5 random inputs.", hint: "Use model.save_file('path', &CompactRecorder::new()) and load_file for the round-trip." }
  ],

  quiz: [
    { question: "What makes Burn's WGPU backend unique compared to CUDA-based backends?", options: ["It is slower", "WGPU compiles GPU shaders to Vulkan, Metal, DX12, or WebGPU \u2014 enabling GPU acceleration on any modern GPU without installing CUDA or proprietary drivers", "It only works on Linux", "It requires PyTorch to be installed"], answer: 1, explanation: "WGPU is a safe, cross-platform graphics API. Burn's WGPU backend enables GPU-accelerated training on consumer GPUs (AMD, Intel, Apple Silicon) that don't support CUDA \u2014 democratizing GPU ML in Rust." },
    { question: "What does the `#[derive(Module)]` macro do in Burn?", options: ["It compiles the struct to WASM", "It automatically generates Module trait implementations for parameter discovery, device transfer, gradient tracking, and serialization", "It creates a REST API for the model", "It validates the model architecture"], answer: 1, explanation: "The Module derive macro instruments the struct so Burn can automatically find all trainable Tensor fields, move them between devices, apply gradient operations, and serialize/deserialize them without manual boilerplate." }
  ]
};
