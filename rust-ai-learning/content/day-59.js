export default {
  day: 59, date: "2026-08-27", phase: 3, week: 12, weekday: "Thursday",
  type: "project", title: "PROJECT 24: Capstone — AI Service with Blockchain Logging",
  shortTitle: "Capstone Project", difficulty: "expert",
  estimatedTime: "8 hours", techPills: ["rust", "python", "ai", "blockchain"],
  topics: ["capstone", "rust-api", "ml-inference", "blockchain-logging", "end-to-end", "production"],
  description: "Build a production-grade AI service in Rust — a sentiment-analysis API backed by a TorchScript model, with every prediction logged to a tamper-evident local blockchain. Your 60-day portfolio centrepiece.",

  objectives: [
    "Ship a complete Rust binary: HTTP API + TorchScript inference + blockchain ledger",
    "Implement the full predict → audit → verify loop end-to-end",
    "Add GET /audit and GET /health endpoints with chain validity check",
    "Build a simple HTML dashboard that shows live predictions and the audit chain",
    "Write integration tests covering the predict → ledger → verify flow",
    "Benchmark: measure p50/p99 latency and max sustained throughput"
  ],

  theory: `
<h3>Capstone Project Guide — Full Implementation</h3>
<pre><code class="language-bash"># Project layout
capstone/
├── Cargo.toml
├── ARCHITECTURE.md
├── model/
│   ├── train.py          ← Python: train + export TorchScript
│   └── sentiment.pt      ← exported model (checked into repo)
├── src/
│   ├── main.rs
│   ├── ledger.rs
│   ├── inference.rs
│   └── routes.rs
├── static/
│   └── index.html        ← dashboard frontend
└── tests/
    └── integration.rs
</code></pre>

<h3>Step 1: Train the Sentiment Model (Python)</h3>
<pre><code class="language-python"># model/train.py
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, Dataset
from datasets import load_dataset
import numpy as np

# Simple bag-of-words sentiment model (fast to train, easy to export)
class SentimentModel(nn.Module):
    def __init__(self, vocab_size=10000, embed_dim=64, hidden=128):
        super().__init__()
        self.embed = nn.EmbeddingBag(vocab_size, embed_dim, mode="mean")
        self.net = nn.Sequential(
            nn.Linear(embed_dim, hidden), nn.ReLU(), nn.Dropout(0.3),
            nn.Linear(hidden, 2)
        )

    def forward(self, indices: torch.Tensor, offsets: torch.Tensor) -&gt; torch.Tensor:
        return self.net(self.embed(indices, offsets))

# Tokenizer (simple whitespace, truncate to 128 tokens)
class SimpleTokenizer:
    def __init__(self, vocab_size=10000):
        self.vocab = {}
        self.vocab_size = vocab_size

    def build(self, texts):
        from collections import Counter
        counts = Counter(w for t in texts for w in t.lower().split())
        self.vocab = {w: i+2 for i, (w, _) in enumerate(counts.most_common(self.vocab_size - 2))}
        self.vocab["&lt;pad&gt;"] = 0
        self.vocab["&lt;unk&gt;"] = 1

    def encode(self, text: str, max_len=128) -&gt; list[int]:
        tokens = [self.vocab.get(w, 1) for w in text.lower().split()[:max_len]]
        return tokens if tokens else [0]

# Load SST-2 (binary sentiment)
ds = load_dataset("glue", "sst2")
tokenizer = SimpleTokenizer(vocab_size=10000)
tokenizer.build([r["sentence"] for r in ds["train"]])

import json
with open("model/tokenizer.json", "w") as f:
    json.dump(tokenizer.vocab, f)

class SST2Dataset(Dataset):
    def __init__(self, split):
        self.data = [(r["sentence"], r["label"]) for r in ds[split] if r["label"] != -1]
    def __len__(self): return len(self.data)
    def __getitem__(self, i): return self.data[i]

def collate(batch):
    texts, labels = zip(*batch)
    encoded = [tokenizer.encode(t) for t in texts]
    offsets = torch.tensor([0] + [len(e) for e in encoded[:-1]], dtype=torch.long).cumsum(0)
    indices = torch.tensor([idx for e in encoded for idx in e], dtype=torch.long)
    return indices, offsets, torch.tensor(labels, dtype=torch.long)

train_dl = DataLoader(SST2Dataset("train"), batch_size=128, shuffle=True, collate_fn=collate)
val_dl   = DataLoader(SST2Dataset("validation"), batch_size=256, shuffle=False, collate_fn=collate)

model = SentimentModel(vocab_size=10000)
opt = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-4)
for epoch in range(5):
    model.train()
    total = 0
    for idx, off, y in train_dl:
        opt.zero_grad()
        loss = nn.CrossEntropyLoss()(model(idx, off), y)
        loss.backward(); opt.step(); total += loss.item()
    # Val accuracy
    model.eval()
    correct = sum(
        (model(idx, off).argmax(1) == y).sum().item()
        for idx, off, y in val_dl
    )
    total_val = sum(len(b[2]) for b in val_dl)
    print(f"Epoch {epoch+1}: loss={total/len(train_dl):.4f} val_acc={correct/total_val:.4f}")

# Export to TorchScript
model.eval()
sample_idx = torch.tensor([1, 2, 3, 4, 5], dtype=torch.long)
sample_off = torch.tensor([0], dtype=torch.long)
scripted = torch.jit.trace(model, (sample_idx, sample_off))
scripted.save("model/sentiment.pt")
print("Saved model/sentiment.pt")
</code></pre>

<h3>Step 2: Cargo.toml</h3>
<pre><code class="language-toml">[package]
name = "capstone"
version = "0.1.0"
edition = "2021"

[dependencies]
axum        = { version = "0.7", features = ["json"] }
tokio       = { version = "1", features = ["full"] }
tch         = "0.16"
serde       = { version = "1", features = ["derive"] }
serde_json  = "1"
sha2        = "0.10"
hex         = "0.4"
tower-http  = { version = "0.5", features = ["cors", "fs"] }
tracing     = "0.1"
tracing-subscriber = "0.3"
anyhow      = "1"
chrono      = { version = "0.4", features = ["serde"] }
</code></pre>

<h3>Step 3: Inference Module</h3>
<pre><code class="language-rust">// src/inference.rs
use anyhow::Result;
use std::collections::HashMap;
use tch::{CModule, Device, Kind, Tensor};

pub struct Classifier {
    model: CModule,
    vocab: HashMap&lt;String, i64&gt;,
    device: Device,
}

const LABELS: &[&str] = &["negative", "positive"];

impl Classifier {
    pub fn load(model_path: &str, vocab_path: &str) -&gt; Result&lt;Self&gt; {
        let device = Device::Cpu;
        let model = CModule::load_on_device(model_path, device)?;
        let vocab: HashMap&lt;String, i64&gt; = serde_json::from_str(&std::fs::read_to_string(vocab_path)?)?;
        Ok(Classifier { model, vocab, device })
    }

    pub fn predict(&self, text: &str) -&gt; Result&lt;(String, f64, Vec&lt;(String, f64)&gt;)&gt; {
        let tokens: Vec&lt;i64&gt; = text.to_lowercase().split_whitespace().take(128)
            .map(|w| *self.vocab.get(w).unwrap_or(&1))
            .collect();
        let tokens = if tokens.is_empty() { vec![0i64] } else { tokens };

        let indices = Tensor::from_slice(&tokens).to_device(self.device);
        let offsets = Tensor::from_slice(&[0i64]).to_device(self.device);

        let logits = tch::no_grad(|| self.model.forward_ts(&[indices, offsets]))?;
        let probs  = logits.softmax(-1, Kind::Float);
        let probs_vec: Vec&lt;f64&gt; = Vec::try_from(probs.squeeze())?;

        let top: Vec&lt;(String, f64)&gt; = LABELS.iter().zip(&probs_vec)
            .map(|(l, p)| (l.to_string(), *p))
            .collect();
        let best = top.iter().enumerate().max_by(|a, b| a.1.1.partial_cmp(&b.1.1).unwrap()).unwrap();

        Ok((best.1.0.clone(), best.1.1, top))
    }
}
</code></pre>

<h3>Step 4: Main — Wiring Everything</h3>
<pre><code class="language-rust">// src/main.rs
mod inference;
mod ledger;
mod routes;

use std::sync::Arc;
use axum::{routing::{get, post}, Router};
use tower_http::{cors::CorsLayer, services::ServeDir};
use tracing_subscriber::fmt;

pub use inference::Classifier;
pub use ledger::{Ledger, AuditPayload};

pub struct AppState {
    pub classifier: Classifier,
    pub ledger: Arc&lt;Ledger&gt;,
    pub model_version: String,
}

#[tokio::main]
async fn main() -&gt; anyhow::Result&lt;()&gt; {
    fmt::init();

    let state = Arc::new(AppState {
        classifier: Classifier::load("model/sentiment.pt", "model/tokenizer.json")?,
        ledger: Arc::new(Ledger::new("data/chain.json")),
        model_version: "1.0.0".into(),
    });

    tracing::info!("Chain valid on startup: {}", state.ledger.verify());

    let app = Router::new()
        .route("/health",  get(routes::health))
        .route("/predict", post(routes::predict))
        .route("/audit",   get(routes::audit))
        .nest_service("/", ServeDir::new("static"))
        .layer(CorsLayer::permissive())
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await?;
    tracing::info!("Listening on http://localhost:3000");
    axum::serve(listener, app).await?;
    Ok(())
}
</code></pre>

<h3>Step 5: Frontend Dashboard (static/index.html)</h3>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;title&gt;AI Audit Dashboard&lt;/title&gt;
  &lt;style&gt;
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font: 15px/1.5 system-ui; background: #0a0a12; color: #e8e8f8;
           display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;
           padding: 2rem; min-height: 100vh; }
    h1 { grid-column: 1/-1; font-size: 1.5rem; }
    .card { background: #131326; border-radius: 12px; padding: 1.5rem; }
    input { width: 100%; padding: .75rem 1rem; background: #1a1a35;
            border: 1px solid #334; border-radius: 8px; color: #e8e8f8;
            font-size: 1rem; margin-bottom: 1rem; }
    button { background: #f97316; border: none; color: #fff; padding: .75rem 2rem;
             border-radius: 8px; cursor: pointer; font-size: 1rem; }
    .result { margin-top: 1rem; padding: 1rem; background: #1a1a35;
              border-radius: 8px; font-size: .875rem; display: none; }
    .label-pos { color: #34d399; font-weight: 700; }
    .label-neg { color: #f87171; font-weight: 700; }
    .hash { font-family: monospace; font-size: .75rem; color: #888; word-break: break-all; }
    table { width: 100%; border-collapse: collapse; font-size: .8rem; }
    th, td { padding: .5rem .75rem; border-bottom: 1px solid #222; text-align: left; }
    th { color: #888; font-weight: 500; }
    .badge-valid { color: #34d399; } .badge-invalid { color: #f87171; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;🦀 AI Sentiment Service + Blockchain Audit&lt;/h1&gt;

  &lt;div class="card"&gt;
    &lt;h2 style="margin-bottom:1rem"&gt;Predict&lt;/h2&gt;
    &lt;input id="txt" type="text" placeholder="Enter text to classify..." value="This movie was absolutely fantastic!"&gt;
    &lt;button onclick="predict()"&gt;Analyse&lt;/button&gt;
    &lt;div class="result" id="res"&gt;&lt;/div&gt;
  &lt;/div&gt;

  &lt;div class="card"&gt;
    &lt;h2 style="margin-bottom:1rem"&gt;Audit Chain &lt;span id="valid" style="font-size:.8rem"&gt;&lt;/span&gt;&lt;/h2&gt;
    &lt;table&gt;
      &lt;thead&gt;&lt;tr&gt;&lt;th&gt;#&lt;/th&gt;&lt;th&gt;Prediction&lt;/th&gt;&lt;th&gt;Confidence&lt;/th&gt;&lt;th&gt;Hash (short)&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;
      &lt;tbody id="chain"&gt;&lt;/tbody&gt;
    &lt;/table&gt;
    &lt;button onclick="loadAudit()" style="margin-top:1rem;background:#334"&gt;Refresh&lt;/button&gt;
  &lt;/div&gt;

  &lt;script&gt;
    async function predict() {
      const text = document.getElementById('txt').value.trim();
      if (!text) return;
      const res = await fetch('/predict', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ text, user_id: 'dashboard' })
      });
      const d = await res.json();
      const el = document.getElementById('res');
      const cls = d.prediction === 'positive' ? 'label-pos' : 'label-neg';
      el.style.display = 'block';
      el.innerHTML = \`
        &lt;div&gt;Prediction: &lt;span class="\${cls}"&gt;\${d.prediction}&lt;/span&gt;
          (\${(d.confidence*100).toFixed(1)}%)&lt;/div&gt;
        &lt;div style="margin-top:.5rem"&gt;Latency: \${d.latency_ms}ms&lt;/div&gt;
        &lt;div class="hash" style="margin-top:.5rem"&gt;Block: \${d.block_hash}&lt;/div&gt;\`;
      loadAudit();
    }

    async function loadAudit() {
      const d = await fetch('/audit').then(r =&gt; r.json());
      document.getElementById('valid').innerHTML =
        d.chain_valid
          ? '&lt;span class="badge-valid"&gt;✓ Chain Valid&lt;/span&gt;'
          : '&lt;span class="badge-invalid"&gt;⚠ Chain Corrupted!&lt;/span&gt;';
      document.getElementById('chain').innerHTML = (d.recent || []).map(b =&gt; \`
        &lt;tr&gt;
          &lt;td&gt;\${b.index}&lt;/td&gt;
          &lt;td class="\${b.payload.prediction==='positive'?'label-pos':'label-neg'}"&gt;\${b.payload.prediction}&lt;/td&gt;
          &lt;td&gt;\${(b.payload.confidence*100).toFixed(1)}%&lt;/td&gt;
          &lt;td class="hash"&gt;\${b.hash.slice(0,16)}…&lt;/td&gt;
        &lt;/tr&gt;\`).join('');
    }

    loadAudit();
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;
</code></pre>
  `,

  project: {
    icon: "🏆",
    num: 24,
    title: "Capstone — AI Service with Blockchain Logging",
    requirements: [
      "Rust binary: POST /predict returns prediction + confidence + block_hash",
      "Blockchain ledger: every prediction appended, SHA-256 hash chain verified",
      "GET /audit returns last 50 blocks with chain_valid boolean",
      "GET /health returns model version + chain length + is_valid",
      "TorchScript model loaded with tch-rs — no Python at runtime",
      "HTML dashboard: classify text + view audit chain live",
      "Integration test: predict → check block appears in audit → verify chain"
    ],
    deliverables: [
      "model/train.py: training script with validation accuracy ≥ 80%",
      "model/sentiment.pt + model/tokenizer.json: artefacts committed to repo",
      "Rust binary that builds with cargo build --release",
      "curl demo: POST /predict with 3 different inputs showing correct sentiment",
      "curl demo: GET /audit showing blockchain entries",
      "dashboard screenshot showing live predictions and chain table",
      "Integration test output: cargo test -- --nocapture",
      "Benchmark: ab -n 500 -c 10 http://localhost:3000/predict with JSON body"
    ],
    steps: [
      "Train sentiment model: python model/train.py — target ≥80% SST-2 accuracy",
      "Build ledger.rs: Append, Verify, last_n, flush. Unit test all three.",
      "Build inference.rs: Classifier::load, Classifier::predict. Test with 3 texts.",
      "Wire routes.rs: predict, audit, health. Each route has proper error handling.",
      "Build main.rs: load model + ledger, start Axum server",
      "Build static/index.html: textarea → POST → display result + refresh audit table",
      "Write integration test: axum::test_helpers or reqwest client against real server",
      "cargo build --release && ./target/release/capstone",
      "Benchmark with Apache Bench or wrk: note p50/p99 latency and max RPS"
    ]
  },

  resources: [
    { title: "tch-rs (Rust PyTorch bindings)", url: "https://github.com/LaurentMazare/tch-rs", type: "official" },
    { title: "sha2 crate", url: "https://docs.rs/sha2/latest/sha2/", type: "official" },
    { title: "axum — Rust web framework", url: "https://docs.rs/axum/latest/axum/", type: "official" },
    { title: "Hugging Face SST-2 Dataset", url: "https://huggingface.co/datasets/glue", type: "official" },
    { title: "Apache Bench (ab) Manual", url: "https://httpd.apache.org/docs/2.4/programs/ab.html", type: "official" }
  ],

  exercises: [
    {
      title: "Add Request Authentication",
      description: "Add API key authentication to the /predict endpoint: clients must send X-API-Key: <key> header. Keys are loaded from a config file (api_keys.toml) at startup. Store the user_id associated with each key in the audit log. Return 401 for missing or invalid keys. The /health and /audit endpoints remain public.",
      hint: "Use axum middleware: axum::middleware::from_fn_with_state. Extract the header with TypedHeader<headers::Authorization<Bearer>> or a custom extractor. Store valid keys in a HashSet<String> in AppState."
    },
    {
      title: "Export Audit to CSV",
      description: "Add GET /audit/export?format=csv that returns the full chain as a CSV file with columns: block_index, timestamp, user_id, input_hash, prediction, confidence, block_hash. Set Content-Disposition: attachment; filename=audit_export.csv. Test by downloading the file and opening in a spreadsheet.",
      hint: "Use the csv crate (or write it manually — CSV is simple). Set headers: [(axum::http::header::CONTENT_TYPE, 'text/csv'), (CONTENT_DISPOSITION, 'attachment; filename=audit.csv')]. Return Response<Body>."
    }
  ],

  aiCode: `
<pre><code class="language-rust">// AI-generated: Zero-copy JSON response with serde
use axum::response::{IntoResponse, Response};
use axum::http::{StatusCode, header};
use bytes::Bytes;

struct CachedJson(Bytes);

impl IntoResponse for CachedJson {
    fn into_response(self) -&gt; Response {
        (
            StatusCode::OK,
            [(header::CONTENT_TYPE, "application/json")],
            self.0,
        ).into_response()
    }
}

// Usage: pre-serialize to bytes once, serve many times
// Useful for /health or /audit when chain doesn't change between requests
async fn health_cached(State(state): State&lt;Arc&lt;AppState&gt;&gt;) -&gt; CachedJson {
    let body = serde_json::to_vec(&serde_json::json!({
        "status": "ok",
        "model_version": &state.model_version,
        "chain_valid": state.ledger.verify(),
        "chain_length": state.ledger.len(),
    })).unwrap();
    CachedJson(Bytes::from(body))
}
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Cached JSON Response:</strong>
  <ol>
    <li>This serializes fresh JSON on every call despite being called "cached" — where would you actually cache the Bytes? What invalidates the cache (chain grows, model changes)?</li>
    <li>state.ledger.verify() traverses the entire chain on every health check — for a 10,000-block chain, what's the latency impact? How would you make this O(1)?</li>
    <li>serde_json::to_vec(&...).unwrap() panics on serialization failure — in a health endpoint, is a panic acceptable? What's the alternative?</li>
    <li>Bytes::from(body) copies the Vec&lt;u8&gt; — is this actually zero-copy? When would it be zero-copy?</li>
  </ol>
</div>
  `,

  quiz: [{
    question: "In the capstone architecture, why is the blockchain append done with tokio::spawn inside the predict route rather than awaited directly?",
    options: [
      "tokio::spawn is faster than await for all async operations",
      "Awaiting the ledger append would add its latency to the prediction response time (critical path). The user doesn't need to wait for disk I/O to receive their prediction result. tokio::spawn fires the append as a background task, so the response returns as soon as inference completes. The trade-off: if the server crashes between inference and the spawn completing, that prediction is not logged — eventual consistency vs. strict durability.",
      "spawn is required because ledger.append() is not an async function",
      "spawn prevents data races when multiple requests arrive simultaneously"
    ],
    answer: 1,
    explanation: "This is the classic latency vs. durability trade-off. Awaiting the append adds disk I/O (or at minimum mutex contention) to every request's critical path — turning a 5ms inference into a 15ms response. For an audit log, best-effort logging is acceptable: we accept that in a crash scenario a small number of predictions won't be logged. For financial or compliance systems where EVERY event must be recorded, you'd use a write-ahead log with fsync before returning the response — at the cost of higher latency. The architecture decision should document which trade-off you chose and why."
  }]
};
