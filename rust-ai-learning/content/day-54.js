export default {
  day: 54, date: "2026-08-20", phase: 3, week: 11, weekday: "Thursday",
  type: "project", title: "PROJECT 22: Full-Stack AI App (Rust API + PyTorch + Frontend)",
  shortTitle: "Full-Stack AI App", difficulty: "expert",
  estimatedTime: "6 hours", techPills: ["rust", "pytorch", "python", "ai"],
  topics: ["axum", "pytorch", "rest-api", "ml-serving", "frontend", "end-to-end"],
  description: "Build a complete AI-powered application end-to-end: a Rust Axum API server that serves predictions from a PyTorch image classifier, with a minimal HTML/JS frontend.",

  objectives: [
    "Build a PyTorch image classifier and export it to TorchScript",
    "Write a Rust Axum service that loads and runs the TorchScript model via tch-rs",
    "Design a clean REST API with multipart file upload, JSON responses, and error handling",
    "Create a single-page HTML frontend that uploads images and displays predictions",
    "Wire the full stack together and benchmark end-to-end latency",
    "Deploy the complete app as a single binary + static assets"
  ],

  theory: `
<h3>Architecture Overview</h3>
<pre><code class="language-text">Browser (HTML/JS)
    │  POST /predict  multipart/form-data
    ▼
Rust Axum Server  (port 3000)
    │  tch-rs  →  TorchScript model (.pt)
    ▼
PyTorch ResNet18 (pre-trained, fine-tuned on CIFAR-10)
</code></pre>

<h3>Step 1: Train & Export PyTorch Model</h3>
<pre><code class="language-python">import torch
import torch.nn as nn
import torchvision
import torchvision.transforms as T
from torchvision.models import resnet18, ResNet18_Weights
from torch.utils.data import DataLoader

# ── Fine-tune ResNet18 on CIFAR-10 ────────────────────────────
CLASSES = ['airplane','automobile','bird','cat','deer','dog','frog','horse','ship','truck']
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

transform = T.Compose([
    T.Resize(224),
    T.ToTensor(),
    T.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])

train_ds = torchvision.datasets.CIFAR10(root="./data", train=True, download=True, transform=transform)
train_dl = DataLoader(train_ds, batch_size=64, shuffle=True, num_workers=4)

model = resnet18(weights=ResNet18_Weights.DEFAULT)
model.fc = nn.Linear(512, 10)   # CIFAR-10 has 10 classes
model = model.to(DEVICE)

optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-4)
scheduler = torch.optim.lr_scheduler.OneCycleLR(optimizer, max_lr=1e-2, epochs=5, steps_per_epoch=len(train_dl))
criterion = nn.CrossEntropyLoss()

for epoch in range(5):
    model.train()
    total_loss = 0
    for x, y in train_dl:
        x, y = x.to(DEVICE), y.to(DEVICE)
        optimizer.zero_grad()
        loss = criterion(model(x), y)
        loss.backward()
        optimizer.step()
        scheduler.step()
        total_loss += loss.item()
    print(f"Epoch {epoch+1}/5  loss={total_loss/len(train_dl):.4f}")

# ── Export to TorchScript ──────────────────────────────────────
model.eval()
example_input = torch.randn(1, 3, 224, 224).to(DEVICE)
scripted = torch.jit.trace(model.cpu(), example_input.cpu())
scripted.save("cifar10_model.pt")
print("Model saved to cifar10_model.pt")
</code></pre>

<h3>Step 2: Rust Axum Server with tch-rs</h3>
<pre><code class="language-toml"># Cargo.toml
[package]
name = "ai-server"
version = "0.1.0"
edition = "2021"

[dependencies]
axum = { version = "0.7", features = ["multipart"] }
tokio = { version = "1", features = ["full"] }
tch = "0.16"
image = "0.25"
serde = { version = "1", features = ["derive"] }
serde_json = "1"
tower-http = { version = "0.5", features = ["cors", "fs"] }
anyhow = "1"
tracing = "0.1"
tracing-subscriber = "0.3"
</code></pre>

<pre><code class="language-rust">// src/main.rs
use axum::{
    extract::{Multipart, State},
    http::StatusCode,
    response::Json,
    routing::{get, post},
    Router,
};
use serde::{Deserialize, Serialize};
use std::sync::Arc;
use tch::{CModule, Device, Kind, Tensor};
use tower_http::{cors::CorsLayer, services::ServeDir};
use tracing::info;

const CLASSES: &[&str] = &[
    "airplane","automobile","bird","cat","deer",
    "dog","frog","horse","ship","truck",
];

struct AppState {
    model: CModule,
    device: Device,
}

#[derive(Serialize)]
struct PredictResponse {
    class_name: String,
    confidence: f64,
    top5: Vec<ClassScore>,
}

#[derive(Serialize)]
struct ClassScore {
    class_name: String,
    probability: f64,
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    tracing_subscriber::fmt::init();

    let device = Device::Cpu;
    let model = CModule::load_on_device("cifar10_model.pt", device)?;
    info!("Model loaded on {:?}", device);

    let state = Arc::new(AppState { model, device });

    let app = Router::new()
        .route("/health", get(|| async { Json(serde_json::json!({"status": "ok"})) }))
        .route("/predict", post(predict))
        .nest_service("/", ServeDir::new("static"))
        .layer(CorsLayer::permissive())
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await?;
    info!("Listening on http://localhost:3000");
    axum::serve(listener, app).await?;
    Ok(())
}

async fn predict(
    State(state): State<Arc<AppState>>,
    mut multipart: Multipart,
) -> Result<Json<PredictResponse>, (StatusCode, String)> {
    // Extract image bytes from multipart
    let mut image_bytes = Vec::new();
    while let Some(field) = multipart.next_field().await.map_err(|e| {
        (StatusCode::BAD_REQUEST, e.to_string())
    })? {
        if field.name() == Some("image") {
            image_bytes = field.bytes().await.map_err(|e| {
                (StatusCode::BAD_REQUEST, e.to_string())
            })?.to_vec();
        }
    }
    if image_bytes.is_empty() {
        return Err((StatusCode::BAD_REQUEST, "No image field found".into()));
    }

    // Preprocess image → tensor
    let tensor = tokio::task::spawn_blocking({
        let bytes = image_bytes.clone();
        let device = state.device;
        move || preprocess_image(&bytes, device)
    }).await.map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?
      .map_err(|e| (StatusCode::UNPROCESSABLE_ENTITY, e.to_string()))?;

    // Run inference
    let output = tch::no_grad(|| {
        state.model.forward_ts(&[tensor]).map_err(|e| e.to_string())
    }).map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))?;

    // Softmax → top-5
    let probs = output.softmax(-1, Kind::Float);
    let probs_vec: Vec<f64> = Vec::try_from(probs.squeeze()).unwrap();

    let mut indexed: Vec<(usize, f64)> = probs_vec.iter().copied().enumerate().collect();
    indexed.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap());

    let top5 = indexed.iter().take(5).map(|(i, p)| ClassScore {
        class_name: CLASSES[*i].to_string(),
        probability: *p,
    }).collect();

    Ok(Json(PredictResponse {
        class_name: CLASSES[indexed[0].0].to_string(),
        confidence: indexed[0].1,
        top5,
    }))
}

fn preprocess_image(bytes: &[u8], device: Device) -> anyhow::Result<Tensor> {
    use image::{DynamicImage, imageops::FilterType};

    let img = image::load_from_memory(bytes)?
        .resize_exact(224, 224, FilterType::Lanczos3)
        .to_rgb8();

    let raw: Vec<f32> = img.pixels().flat_map(|p| {
        let [r, g, b] = p.0;
        [r as f32 / 255.0, g as f32 / 255.0, b as f32 / 255.0]
    }).collect();

    // HWC → CHW, normalize
    let mean = [0.485_f32, 0.456, 0.406];
    let std  = [0.229_f32, 0.224, 0.225];
    let mut chw = vec![0.0_f32; 3 * 224 * 224];
    for (i, px) in raw.chunks(3).enumerate() {
        for c in 0..3 {
            chw[c * 224 * 224 + i] = (px[c] - mean[c]) / std[c];
        }
    }

    let t = Tensor::from_slice(&chw)
        .view([1, 3, 224, 224])
        .to_device(device);
    Ok(t)
}
</code></pre>

<h3>Step 3: HTML/JS Frontend</h3>
<pre><code class="language-html">&lt;!-- static/index.html --&gt;
&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;title&gt;CIFAR-10 Classifier&lt;/title&gt;
  &lt;style&gt;
    body { font-family: system-ui; background: #0d0d1a; color: #eee; display: flex;
           align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
    .card { background: #1a1a2e; border-radius: 16px; padding: 2rem; max-width: 480px; width: 100%; }
    h1 { margin: 0 0 1rem; font-size: 1.5rem; }
    .drop-zone { border: 2px dashed #334; border-radius: 12px; padding: 2rem;
                 text-align: center; cursor: pointer; transition: border-color 0.2s; }
    .drop-zone:hover { border-color: #f97316; }
    img#preview { max-width: 100%; border-radius: 8px; margin-top: 1rem; display: none; }
    .result { margin-top: 1.5rem; }
    .bar-row { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem; }
    .bar-label { width: 90px; font-size: 0.85rem; text-align: right; color: #aaa; }
    .bar-track { flex: 1; background: #334; border-radius: 4px; height: 20px; }
    .bar-fill { height: 100%; border-radius: 4px; background: #f97316;
                transition: width 0.5s ease; }
    .pct { font-size: 0.8rem; width: 50px; color: #f97316; font-weight: 600; }
    button { background: #f97316; border: none; color: white; padding: 0.75rem 2rem;
             border-radius: 8px; cursor: pointer; font-size: 1rem; margin-top: 1rem; }
    .status { color: #888; font-size: 0.875rem; margin-top: 0.5rem; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;div class="card"&gt;
    &lt;h1&gt;🔍 CIFAR-10 Classifier&lt;/h1&gt;
    &lt;div class="drop-zone" id="dropZone" onclick="document.getElementById('fileInput').click()"&gt;
      Drop an image here, or click to upload
      &lt;input type="file" id="fileInput" accept="image/*" style="display:none"&gt;
    &lt;/div&gt;
    &lt;img id="preview" alt="Preview"&gt;
    &lt;button onclick="predict()" id="predictBtn" disabled&gt;Classify Image&lt;/button&gt;
    &lt;p class="status" id="status"&gt;&lt;/p&gt;
    &lt;div class="result" id="result"&gt;&lt;/div&gt;
  &lt;/div&gt;

  &lt;script&gt;
    let selectedFile = null;
    document.getElementById('fileInput').addEventListener('change', e =&gt; {
      selectedFile = e.target.files[0];
      if (!selectedFile) return;
      const reader = new FileReader();
      reader.onload = ev =&gt; {
        const img = document.getElementById('preview');
        img.src = ev.target.result;
        img.style.display = 'block';
      };
      reader.readAsDataURL(selectedFile);
      document.getElementById('predictBtn').disabled = false;
    });

    async function predict() {
      if (!selectedFile) return;
      document.getElementById('status').textContent = 'Classifying...';
      document.getElementById('predictBtn').disabled = true;
      const fd = new FormData();
      fd.append('image', selectedFile);
      try {
        const res = await fetch('/predict', { method: 'POST', body: fd });
        const data = await res.json();
        document.getElementById('status').textContent =
          \`Top prediction: \${data.class_name} (\${(data.confidence * 100).toFixed(1)}%)\`;
        document.getElementById('result').innerHTML = data.top5.map(c =&gt; \`
          &lt;div class="bar-row"&gt;
            &lt;div class="bar-label"&gt;\${c.class_name}&lt;/div&gt;
            &lt;div class="bar-track"&gt;&lt;div class="bar-fill" style="width:\${(c.probability*100).toFixed(1)}%"&gt;&lt;/div&gt;&lt;/div&gt;
            &lt;div class="pct"&gt;\${(c.probability*100).toFixed(1)}%&lt;/div&gt;
          &lt;/div&gt;\`).join('');
      } catch(e) {
        document.getElementById('status').textContent = 'Error: ' + e.message;
      }
      document.getElementById('predictBtn').disabled = false;
    }
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;
</code></pre>
  `,

  project: {
    icon: "🖥️",
    num: 22,
    title: "Full-Stack AI App (Rust + PyTorch + Frontend)",
    requirements: [
      "PyTorch ResNet18 fine-tuned on CIFAR-10 with >85% test accuracy",
      "TorchScript export — model loads in Rust via tch-rs without Python",
      "Axum REST API: POST /predict accepts multipart image, returns JSON",
      "Image preprocessing in Rust: resize, normalize, CHW conversion",
      "HTML/JS frontend with drag-and-drop upload and confidence bar chart",
      "CORS enabled; full error handling with meaningful HTTP status codes"
    ],
    deliverables: [
      "PyTorch training script with validation accuracy printed per epoch",
      "cifar10_model.pt TorchScript file loadable in Rust",
      "Rust API server binary: cargo run → listens on :3000",
      "curl demo: POST an image and receive correct JSON predictions",
      "Frontend screenshot showing a classified image with top-5 bars",
      "End-to-end latency benchmark: time from upload click to result displayed"
    ],
    steps: [
      "Train ResNet18 on CIFAR-10 for 5 epochs (or load pretrained CIFAR weights)",
      "Export to TorchScript with torch.jit.trace on a sample input",
      "Set up Rust project: cargo new ai-server, add tch/axum/image deps",
      "Implement preprocess_image: image decode → resize 224×224 → normalize → Tensor",
      "Implement /predict route: multipart extract → preprocess → model.forward_ts → top-5",
      "Add /health endpoint and ServeDir for static/ folder",
      "Build the HTML frontend: file picker, fetch POST, bar chart rendering",
      "Test with curl: curl -F 'image=@cat.jpg' http://localhost:3000/predict",
      "Benchmark: 100 requests via Apache Bench, report p50/p99 latency"
    ]
  },

  resources: [
    { title: "tch-rs (PyTorch Rust bindings)", url: "https://github.com/LaurentMazare/tch-rs", type: "official" },
    { title: "Axum Documentation", url: "https://docs.rs/axum/latest/axum/", type: "official" },
    { title: "TorchScript Documentation", url: "https://pytorch.org/docs/stable/jit.html", type: "official" },
    { title: "image crate (Rust)", url: "https://docs.rs/image/latest/image/", type: "official" },
    { title: "torchvision ResNet models", url: "https://pytorch.org/vision/stable/models.html", type: "official" }
  ],

  exercises: [
    {
      title: "Add Batch Inference Endpoint",
      description: "Add POST /predict/batch that accepts a ZIP file containing multiple images, runs inference on all of them concurrently using tokio::task::spawn_blocking for each, and returns a JSON array of predictions. Compare latency for 10 single-image requests vs. one batch of 10.",
      hint: "Use the zip crate to extract images from the archive. spawn_blocking wraps each preprocess+inference. Use futures::future::join_all to await all tasks."
    },
    {
      title: "Add Model Confidence Threshold",
      description: "Add a query parameter ?threshold=0.8 to the /predict endpoint. If the top prediction confidence is below the threshold, return a 422 with a 'low_confidence' error and the full top-5 anyway. Test with ambiguous images (e.g. a dog-cat hybrid sketch).",
      hint: "axum::extract::Query<HashMap<String, String>> parses query params. Return (StatusCode::UNPROCESSABLE_ENTITY, Json(error_body)) for the low-confidence case."
    }
  ],

  aiCode: `
<pre><code class="language-rust">// AI-generated: Async inference queue with backpressure
use tokio::sync::{mpsc, oneshot};

struct InferenceRequest {
    image_bytes: Vec&lt;u8&gt;,
    response_tx: oneshot::Sender&lt;anyhow::Result&lt;Vec&lt;f64&gt;&gt;&gt;,
}

async fn inference_worker(
    model: std::sync::Arc&lt;tch::CModule&gt;,
    mut rx: mpsc::Receiver&lt;InferenceRequest&gt;,
) {
    while let Some(req) = rx.recv().await {
        let model = model.clone();
        let result = tokio::task::spawn_blocking(move || {
            // preprocess + forward
            Ok(vec![0.1_f64; 10])  // placeholder
        }).await.unwrap();
        let _ = req.response_tx.send(result);
    }
}

// Usage: bounded channel provides backpressure
let (tx, rx) = mpsc::channel::&lt;InferenceRequest&gt;(32);
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Inference Queue:</strong>
  <ol>
    <li>The channel capacity is 32 — what happens when 33 concurrent requests arrive? How does the client experience this backpressure?</li>
    <li>spawn_blocking is used for the CPU-bound inference — why not just use await directly? What thread pool does spawn_blocking use?</li>
    <li>Arc&lt;CModule&gt; cloned per request — is tch::CModule actually thread-safe? What should you check in the tch-rs docs?</li>
    <li>oneshot::Sender is consumed by send() — what happens if inference_worker panics before calling send()? How does the caller detect this?</li>
  </ol>
</div>
  `,

  quiz: [{
    question: "Why is it necessary to call torch.jit.trace() (TorchScript) before loading a PyTorch model in Rust with tch-rs?",
    options: [
      "TorchScript compresses the model weights to a smaller file size",
      "tch-rs can only load TorchScript (.pt) serialized models — it cannot execute Python nn.Module code directly. TorchScript compiles the Python model into a static computation graph (IR) that can run in a C++ runtime (LibTorch) without a Python interpreter. This is what enables Rust/C++ deployment.",
      "TorchScript is required for GPU inference but not CPU",
      "It is not necessary — tch-rs can load regular .pth files"
    ],
    answer: 1,
    explanation: "PyTorch models are Python objects — their forward() methods are Python code. tch-rs links against LibTorch (PyTorch's C++ backend) which has no Python interpreter. TorchScript bridges this gap: torch.jit.trace() or torch.jit.script() compiles the model into TorchScript IR — a language-agnostic intermediate representation that LibTorch executes natively. The .pt file contains model weights AND the computation graph, making it fully standalone. Alternative: ONNX export + ort crate is more portable across runtimes."
  }]
};
