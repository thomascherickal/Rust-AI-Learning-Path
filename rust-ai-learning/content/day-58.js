export default {
  day: 58, date: "2026-08-26", phase: 3, week: 12, weekday: "Wednesday",
  type: "lesson", title: "Capstone Prep: Architecture & System Design",
  shortTitle: "Capstone Architecture", difficulty: "expert",
  estimatedTime: "3 hours", techPills: ["rust", "python", "ai", "blockchain"],
  topics: ["system-design", "architecture", "capstone", "integration", "planning"],
  description: "Plan and architect your capstone project — an AI-powered Rust service with blockchain audit logging. Translate high-level requirements into concrete component decisions.",

  objectives: [
    "Decompose the capstone into bounded subsystems with clear interfaces",
    "Design the Rust service API contract (endpoints, request/response schemas)",
    "Choose and justify the ML model, inference method, and serving strategy",
    "Design the blockchain logging schema: what goes on-chain and why",
    "Plan the data flow: request → feature extraction → inference → log → response",
    "Write a one-page architecture decision record (ADR) for your capstone"
  ],

  theory: `
<h3>Capstone System: Requirements to Architecture</h3>
<pre><code class="language-text">REQUIREMENTS
────────────
1. Rust HTTP API that accepts text or structured input and returns AI predictions
2. Every prediction is logged immutably — audit trail on a local blockchain
3. System must handle 100 req/s with &lt;200ms p99 latency
4. Single binary deployment: model + API + blockchain all in one process
5. No cloud dependencies — fully local, open-source stack

ARCHITECTURE DECISION RECORD (ADR-001)
───────────────────────────────────────
Title:  Capstone AI + Blockchain Audit Service
Status: Accepted
Date:   2026-08-26

Context:
  We need a single-binary service that runs ML inference and logs every prediction
  to an immutable local ledger, with a REST API, no cloud deps, and a simple frontend.

Decision:
  - Rust (Axum) for the HTTP layer — async, fast, type-safe
  - tch-rs (TorchScript) for ML inference — no Python at runtime
  - SHA-256 linked-list blockchain (custom, in-memory + JSON file persistence)
  - SQLite (via rusqlite) as the query layer over the audit log
  - POST /predict → sync response + async blockchain write (tokio::spawn)
  - GET /audit?day=N returns the last N predictions with block hashes

Consequences:
  + Zero external dependencies, single binary
  + Blockchain guarantees tamper evidence (hash chain breaks if any record altered)
  − In-memory blockchain doesn't survive process crash without periodic flush
  − Not a real distributed blockchain — only provides local audit integrity
</code></pre>

<h3>Component Design: The Rust Service</h3>
<pre><code class="language-rust">// src/lib.rs — types shared across modules

use serde::{Deserialize, Serialize};
use std::time::{SystemTime, UNIX_EPOCH};

// ── API Contract ──────────────────────────────────────────────
#[derive(Deserialize)]
pub struct PredictRequest {
    pub text: String,           // Input text for NLP model
    pub user_id: String,        // For audit log
    pub metadata: Option<serde_json::Value>,
}

#[derive(Serialize, Clone)]
pub struct PredictResponse {
    pub prediction: String,
    pub confidence: f64,
    pub top_classes: Vec<ClassProb>,
    pub block_hash: String,     // Hash of the audit block created for this prediction
    pub latency_ms: u64,
}

#[derive(Serialize, Clone)]
pub struct ClassProb {
    pub label: String,
    pub probability: f64,
}

// ── Blockchain Block ──────────────────────────────────────────
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct AuditBlock {
    pub index: u64,
    pub timestamp: u64,
    pub previous_hash: String,
    pub hash: String,
    pub payload: AuditPayload,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct AuditPayload {
    pub user_id: String,
    pub input_hash: String,      // SHA256 of raw input (not the input itself — privacy)
    pub prediction: String,
    pub confidence: f64,
    pub model_version: String,
}

impl AuditBlock {
    pub fn compute_hash(index: u64, ts: u64, prev: &str, payload: &AuditPayload) -> String {
        use sha2::{Sha256, Digest};
        let content = format!("{}{}{}{}", index, ts, prev,
            serde_json::to_string(payload).unwrap_or_default());
        let hash = Sha256::digest(content.as_bytes());
        hex::encode(hash)
    }

    pub fn now_ts() -> u64 {
        SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_secs()
    }
}
</code></pre>

<h3>Component Design: The Blockchain Ledger</h3>
<pre><code class="language-rust">// src/ledger.rs

use crate::{AuditBlock, AuditPayload};
use std::sync::Mutex;
use anyhow::Result;

pub struct Ledger {
    chain: Mutex&lt;Vec&lt;AuditBlock&gt;&gt;,
    persist_path: std::path::PathBuf,
}

impl Ledger {
    pub fn new(path: impl Into&lt;std::path::PathBuf&gt;) -&gt; Self {
        let path = path.into();
        let chain = if path.exists() {
            let data = std::fs::read_to_string(&path).unwrap_or_default();
            serde_json::from_str(&data).unwrap_or_else(|_| vec![Self::genesis_block()])
        } else {
            vec![Self::genesis_block()]
        };
        Ledger { chain: Mutex::new(chain), persist_path: path }
    }

    fn genesis_block() -&gt; AuditBlock {
        let payload = AuditPayload {
            user_id: "SYSTEM".into(), input_hash: "0".into(),
            prediction: "GENESIS".into(), confidence: 1.0,
            model_version: "0.0.0".into(),
        };
        let ts = AuditBlock::now_ts();
        let hash = AuditBlock::compute_hash(0, ts, "0000000000000000", &payload);
        AuditBlock { index: 0, timestamp: ts, previous_hash: "0000000000000000".into(), hash, payload }
    }

    pub fn append(&self, payload: AuditPayload) -&gt; Result&lt;AuditBlock&gt; {
        let mut chain = self.chain.lock().unwrap();
        let prev = chain.last().unwrap();
        let index = prev.index + 1;
        let ts = AuditBlock::now_ts();
        let hash = AuditBlock::compute_hash(index, ts, &prev.hash, &payload);
        let block = AuditBlock { index, timestamp: ts, previous_hash: prev.hash.clone(), hash, payload };
        chain.push(block.clone());
        // Async flush: caller should tokio::spawn this
        Ok(block)
    }

    pub fn verify(&self) -&gt; bool {
        let chain = self.chain.lock().unwrap();
        for i in 1..chain.len() {
            let b = &chain[i];
            let expected = AuditBlock::compute_hash(b.index, b.timestamp, &b.previous_hash, &b.payload);
            if b.hash != expected || b.previous_hash != chain[i-1].hash {
                return false;
            }
        }
        true
    }

    pub fn last_n(&self, n: usize) -&gt; Vec&lt;AuditBlock&gt; {
        let chain = self.chain.lock().unwrap();
        chain.iter().rev().take(n).cloned().collect()
    }

    pub fn flush(&self) -&gt; Result&lt;()&gt; {
        let chain = self.chain.lock().unwrap();
        let data = serde_json::to_string_pretty(&*chain)?;
        std::fs::write(&self.persist_path, data)?;
        Ok(())
    }
}
</code></pre>

<h3>Integration: Wiring it All Together</h3>
<pre><code class="language-rust">// src/main.rs (abbreviated — full version is tomorrow's project)
use std::sync::Arc;
use axum::{extract::State, routing::{get, post}, Router, Json};
use crate::{Ledger, PredictRequest, PredictResponse};

struct AppState {
    model: tch::CModule,
    ledger: Arc&lt;Ledger&gt;,
    model_version: String,
}

async fn predict(
    State(state): State&lt;Arc&lt;AppState&gt;&gt;,
    Json(req): Json&lt;PredictRequest&gt;,
) -&gt; Json&lt;PredictResponse&gt; {
    let t0 = std::time::Instant::now();

    // 1. Run inference (blocking — offload to thread pool)
    let (prediction, confidence, top_classes) = tokio::task::spawn_blocking({
        let model = state.model.clone();
        let text = req.text.clone();
        move || run_inference(&model, &text)
    }).await.unwrap().unwrap();

    // 2. Append to ledger (async, doesn't block response)
    let ledger = state.ledger.clone();
    let block = ledger.append(crate::AuditPayload {
        user_id: req.user_id.clone(),
        input_hash: sha256_hex(&req.text),
        prediction: prediction.clone(),
        confidence,
        model_version: state.model_version.clone(),
    }).unwrap();

    // 3. Periodic flush (every 100 blocks)
    if block.index % 100 == 0 {
        tokio::spawn(async move { ledger.flush().ok(); });
    }

    Json(PredictResponse {
        prediction, confidence, top_classes,
        block_hash: block.hash,
        latency_ms: t0.elapsed().as_millis() as u64,
    })
}

async fn audit(State(state): State&lt;Arc&lt;AppState&gt;&gt;) -&gt; Json&lt;serde_json::Value&gt; {
    let blocks = state.ledger.last_n(50);
    let valid = state.ledger.verify();
    Json(serde_json::json!({ "chain_valid": valid, "recent": blocks }))
}
</code></pre>
  `,

  exercises: [
    {
      title: "Write Your Capstone ADR",
      description: "Before writing code tomorrow, write a proper Architecture Decision Record for your capstone. It must cover: (1) Context — what problem are you solving, (2) Decision — exact tech choices with justification, (3) API contract — every endpoint with request/response types, (4) Data flow diagram (ASCII is fine), (5) Consequences — what you gain and what you sacrifice. The ADR forces you to think before you code. Save it as ARCHITECTURE.md in the project root.",
      hint: "An ADR is 1–2 pages max. Decisions that require paragraphs of justification are usually wrong. Good decisions are obvious once stated. If you can't explain the data flow in 10 lines, you don't understand it yet."
    },
    {
      title: "Ledger Integrity Checker CLI",
      description: "Build the ledger.rs module standalone: create a binary that reads a JSON chain file, verifies integrity block-by-block, and prints a report: total blocks, timestamp range, any corrupted blocks (index + what's wrong). Then deliberately corrupt one block and verify your checker catches it. This is tomorrow's foundation.",
      hint: "Corruption test: after saving the chain, open the JSON and change one prediction string. Re-run verifier — the hash mismatch should be detected at that block index. Print: 'Block N TAMPERED: expected hash abc, got xyz'."
    }
  ],

  resources: [
    { title: "Architecture Decision Records", url: "https://adr.github.io/", type: "article" },
    { title: "sha2 crate (Rust)", url: "https://docs.rs/sha2/latest/sha2/", type: "official" },
    { title: "rusqlite — SQLite for Rust", url: "https://docs.rs/rusqlite/latest/rusqlite/", type: "official" },
    { title: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer", type: "article" },
    { title: "Designing Data-Intensive Applications (Book)", url: "https://dataintensive.net/", type: "book" }
  ],

  aiCode: `
<pre><code class="language-rust">// AI-generated: Async ledger with write-ahead log
use tokio::sync::mpsc;
use serde_json;

enum LedgerCmd {
    Append(AuditPayload, tokio::sync::oneshot::Sender&lt;AuditBlock&gt;),
    Flush,
    Verify(tokio::sync::oneshot::Sender&lt;bool&gt;),
}

struct AsyncLedger {
    tx: mpsc::Sender&lt;LedgerCmd&gt;,
}

impl AsyncLedger {
    fn new(persist_path: String) -&gt; Self {
        let (tx, mut rx) = mpsc::channel::&lt;LedgerCmd&gt;(128);
        tokio::spawn(async move {
            let ledger = Ledger::new(&persist_path);
            while let Some(cmd) = rx.recv().await {
                match cmd {
                    LedgerCmd::Append(payload, resp) =&gt; {
                        let block = ledger.append(payload).unwrap();
                        let _ = resp.send(block);
                    },
                    LedgerCmd::Flush =&gt; { ledger.flush().ok(); },
                    LedgerCmd::Verify(resp) =&gt; { let _ = resp.send(ledger.verify()); },
                }
            }
        });
        AsyncLedger { tx }
    }
}
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Async Ledger:</strong>
  <ol>
    <li>The channel capacity is 128 — what happens when 129 append calls arrive before the worker processes any? Who blocks, and for how long?</li>
    <li>The actor (single tokio::spawn) serializes all writes — this prevents data races. But what's the throughput ceiling? Can you calculate max appends/second if each append takes 1ms?</li>
    <li>Flush is fire-and-forget (no response sender) — how would you add a graceful shutdown that ensures all pending appends are flushed before process exit?</li>
    <li>The Ledger inside the actor holds a Mutex internally — is that Mutex still needed if all access goes through the single-threaded actor? (Think: what if Ledger is accessed elsewhere directly)</li>
  </ol>
</div>
  `,

  quiz: [{
    question: "Why is the blockchain in this capstone called a 'local audit ledger' rather than a 'real blockchain', and what specific property does it still guarantee?",
    options: [
      "It's called local because it runs on localhost — a real blockchain needs the internet",
      "It lacks decentralization (no peer network, no consensus protocol) and permissionlessness — any process with file access can truncate or replace the chain file. What it DOES guarantee is hash-chain integrity: if any historical record is altered, all subsequent hashes become invalid and verification fails immediately. It's an append-only tamper-evident log, not a Byzantine-fault-tolerant distributed ledger.",
      "It doesn't use SHA-256 hashing, unlike real blockchains",
      "It's called local only because the data is stored on disk rather than in memory"
    ],
    answer: 1,
    explanation: "A 'real' blockchain like Bitcoin or Ethereum has three guarantees: (1) tamper-evidence (hash chain), (2) decentralization (thousands of independent nodes), (3) consensus (no single party can rewrite history). Our ledger has only (1). An adversary with process/file access can delete the entire chain file and start fresh. But in the capstone context — single-operator audit logging — hash-chain integrity is exactly what's needed: it proves that a prediction record hasn't been quietly altered after the fact, which is the actual compliance requirement (immutable audit trail). Don't over-engineer: blockchain is a spectrum, not binary."
  }]
};
