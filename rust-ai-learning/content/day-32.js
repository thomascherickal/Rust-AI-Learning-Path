export default {
  day: 32, date: "2026-07-21", phase: 2, week: 7, weekday: "Tuesday",
  type: "lesson", title: "Rust WebAssembly: wasm-pack & wasm-bindgen",
  shortTitle: "Rust + WASM", difficulty: "advanced",
  estimatedTime: "3 hours", techPills: ["rust"],
  topics: ["wasm", "wasm-pack", "wasm-bindgen", "browser", "js-interop", "performance"],
  description: "Compile Rust to WebAssembly and run it in the browser at near-native speed — enabling fast computations in web AI applications.",
  objectives: [
    "Compile Rust code to WASM using wasm-pack",
    "Expose Rust functions to JavaScript with wasm-bindgen",
    "Pass complex data (arrays, structs) between JS and WASM",
    "Profile WASM performance vs pure JavaScript",
    "Build a real browser AI feature: tokenization, preprocessing",
    "Understand WASM memory model and limitations"
  ],
  theory: `
<h3>Rust → WASM Pipeline</h3>
<pre><code class="language-bash">cargo install wasm-pack
wasm-pack new my-wasm-lib
cd my-wasm-lib
</code></pre>
<pre><code class="language-toml">[lib]
crate-type = ["cdylib"]

[dependencies]
wasm-bindgen = "0.2"
wasm-bindgen-futures = "0.4"
js-sys = "0.3"
web-sys = { version = "0.3", features = ["Window", "Document", "HtmlCanvasElement", "CanvasRenderingContext2d"] }
serde = { version = "1", features = ["derive"] }
serde-wasm-bindgen = "0.6"
getrandom = { version = "0.2", features = ["js"] }
</code></pre>

<pre><code class="language-rust">use wasm_bindgen::prelude::*;
use serde::{Deserialize, Serialize};

// ── Basic Function Export ─────────────────────────────────────
#[wasm_bindgen]
pub fn add(a: u32, b: u32) -> u32 { a + b }

#[wasm_bindgen]
pub fn greet(name: &str) -> String {
    format!("Hello from Rust, {}!", name)
}

// ── Struct with JS interop ────────────────────────────────────
#[wasm_bindgen]
pub struct TextTokenizer {
    vocab: std::collections::HashMap<String, u32>,
}

#[wasm_bindgen]
impl TextTokenizer {
    #[wasm_bindgen(constructor)]
    pub fn new(vocab_json: &str) -> Self {
        let vocab: std::collections::HashMap<String, u32> =
            serde_json::from_str(vocab_json).unwrap_or_default();
        Self { vocab }
    }

    pub fn tokenize(&self, text: &str) -> Vec<u32> {
        text.split_whitespace()
            .map(|w| *self.vocab.get(w).unwrap_or(&0))
            .collect()
    }

    pub fn vocab_size(&self) -> usize { self.vocab.len() }
}

// ── Serde types for complex data ──────────────────────────────
#[derive(Serialize, Deserialize)]
pub struct ImageStats {
    mean: Vec<f32>,
    std: Vec<f32>,
    min: f32,
    max: f32,
}

#[wasm_bindgen]
pub fn compute_image_stats(pixels: &[f32]) -> JsValue {
    let n = pixels.len() as f32;
    let mean = pixels.iter().sum::<f32>() / n;
    let std = (pixels.iter().map(|&p| (p - mean).powi(2)).sum::<f32>() / n).sqrt();

    let stats = ImageStats {
        mean: vec![mean],
        std: vec![std],
        min: pixels.iter().cloned().fold(f32::INFINITY, f32::min),
        max: pixels.iter().cloned().fold(f32::NEG_INFINITY, f32::max),
    };
    serde_wasm_bindgen::to_value(&stats).unwrap()
}

// ── Build and use from JS ─────────────────────────────────────
// wasm-pack build --target web  (produces pkg/ directory)
</code></pre>

<pre><code class="language-javascript">// index.html / main.js
import init, { add, greet, TextTokenizer, compute_image_stats } from './pkg/my_wasm_lib.js';

await init();  // Initialize WASM module

// Call Rust from JS!
console.log(add(40, 2));      // 42
console.log(greet("Thomas")); // "Hello from Rust, Thomas!"

// Use Rust struct
const tokenizer = new TextTokenizer(JSON.stringify({"hello": 1, "world": 2}));
const tokens = tokenizer.tokenize("hello world");
console.log(tokens);  // [1, 2]

// Pass typed arrays for performance
const pixels = new Float32Array(1000).fill(0.5);
const stats = compute_image_stats(pixels);
console.log(stats);  // {mean: [0.5], std: [0], min: 0.5, max: 0.5}
</code></pre>
  `,
  resources: [
    { title: "wasm-pack Documentation", url: "https://rustwasm.github.io/wasm-pack/book/", type: "official" },
    { title: "wasm-bindgen Book", url: "https://rustwasm.github.io/docs/wasm-bindgen/", type: "official" },
    { title: "Rust + WASM Book", url: "https://rustwasm.github.io/docs/book/", type: "official" },
    { title: "web-sys API Reference", url: "https://rustwasm.github.io/wasm-bindgen/api/web_sys/", type: "official" },
    { title: "WASM Performance Tricks", url: "https://rustwasm.github.io/docs/book/reference/time-profiling.html", type: "official" }
  ],
  exercises: [
    { title: "Image Convolution in WASM", description: "Implement a 2D convolution (Gaussian blur or edge detection) in Rust/WASM. Accept a canvas ImageData, apply the convolution, return the result. Compare performance vs a pure JavaScript implementation on a 1024x1024 image.", hint: "web-sys::ImageData for browser canvas. Use #[wasm_bindgen] on a function accepting &[u8] (RGBA pixel data)." },
    { title: "BPE Tokenizer in WASM", description: "Port a simple Byte-Pair Encoding tokenizer to Rust/WASM. Expose tokenize(text, vocab_json) and detokenize(ids, vocab_json). This could be used in a browser-based LLM interface without sending text to a server.", hint: "Start with the tiktoken tokenizer source for reference. The merge rules are the core of BPE." }
  ],
  aiCode: `
<pre><code class="language-rust">// AI-generated: WASM + Web Worker pattern for non-blocking computation
use wasm_bindgen::prelude::*;
use wasm_bindgen_futures::future_to_promise;
use js_sys::Promise;

#[wasm_bindgen]
pub fn compute_embeddings_async(text: String) -> Promise {
    future_to_promise(async move {
        // Simulate heavy computation
        let embedding: Vec<f32> = text.chars()
            .enumerate()
            .map(|(i, c)| (c as u32 as f32 + i as f32).sin())
            .take(128)
            .collect();

        serde_wasm_bindgen::to_value(&embedding)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    })
}
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Async WASM:</strong>
  <ol>
    <li>Why return Promise instead of Vec<f32> directly? What would happen if we blocked the main thread?</li>
    <li>future_to_promise bridges Rust futures to JS Promises — what JavaScript pattern should you use to call this?</li>
    <li>WASM modules run single-threaded by default. How would you offload truly heavy computation to a Web Worker?</li>
    <li>The embedding here is nonsense (sin of character codes). What's the right approach for real text embeddings in browser?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "What is the key performance difference between passing data to WASM via JSON vs typed arrays?",
    options: [
      "JSON is always faster — it's native to JavaScript",
      "Typed arrays (Float32Array, Uint8Array) share memory directly with WASM's linear memory — zero copy. JSON must be serialized/deserialized — O(n) overhead for large data.",
      "They are equivalent in performance",
      "WASM can't accept typed arrays directly"
    ],
    answer: 1,
    explanation: "WASM has a linear memory model — a flat byte array shared with JavaScript. TypedArrays can be created directly from WASM memory with zero copy. JSON requires: serialize to string in JS → parse in Rust, then serialize in Rust → parse in JS. For 1MB of image data, this can be 10-100x slower than typed arrays."
  }]
};
