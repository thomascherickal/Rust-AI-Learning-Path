// ═══════════════════════════════════════════════════════════════
// DAY 27 — Rust WebAssembly: wasm-pack, wasm-bindgen & Browser ML
// Phase 2, Week 6 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 27, phase: 2, week: 6,
  weekday: "Monday",
  type: "lesson",
  title: "Rust WebAssembly: wasm-pack, wasm-bindgen & Browser ML",
  shortTitle: "Rust WebAssembly",
  description: "Compile Rust to WebAssembly with wasm-pack, expose Rust functions to JavaScript, and run lightweight ML inference directly in the browser at near-native speed.",
  topics: ["webassembly", "wasm-pack", "wasm-bindgen", "javascript-interop", "browser-ml", "wgpu-wasm"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["rust", "webassembly"],

  objectives: [
    "Compile a Rust project to WebAssembly using wasm-pack build",
    "Use #[wasm_bindgen] to expose Rust functions and structs to JavaScript",
    "Pass typed arrays (Float32Array) between JavaScript and Rust/WASM",
    "Import JavaScript APIs (Math, console, fetch) into Rust via wasm-bindgen",
    "Run a simple ML inference algorithm (k-NN, linear model) entirely in WASM",
    "Benchmark Rust WASM vs JavaScript for numerical compute tasks"
  ],

  theory: `<h3>Why WebAssembly for AI?</h3>
<p>WebAssembly (WASM) executes at near-native speed in all modern browsers and Node.js, without plugins. Rust compiles to WASM with zero-cost abstractions and no garbage collector pauses — perfect for low-latency browser-side ML inference.</p>

<h3>Project Setup</h3>
<pre><code class="language-bash"># Install wasm-pack
curl https://rustwasm.github.io/wasm-pack/installer/init.sh -sSf | sh

# Create WASM project
cargo new --lib wasm-ml
cd wasm-ml</code></pre>

<pre><code class="language-toml"># Cargo.toml
[lib]
crate-type = ["cdylib", "rlib"]

[dependencies]
wasm-bindgen = "0.2"
js-sys        = "0.3"
web-sys       = { version = "0.3", features = ["console","Window","Document"] }
serde         = { version = "1", features = ["derive"] }
serde-wasm-bindgen = "0.6"
getrandom     = { version = "0.2", features = ["js"] }

[profile.release]
opt-level = "z"     # Optimise for size
lto = true          # Link-time optimisation</code></pre>

<h3>Exposing Rust to JavaScript</h3>
<pre><code class="language-rust">use wasm_bindgen::prelude::*;
use js_sys::Float32Array;

/// K-Nearest Neighbour classifier running in WASM
#[wasm_bindgen]
pub struct KnnClassifier {
    train_x: Vec&lt;Vec&lt;f32&gt;&gt;,
    train_y: Vec&lt;u32&gt;,
    k: usize,
}

#[wasm_bindgen]
impl KnnClassifier {
    #[wasm_bindgen(constructor)]
    pub fn new(k: usize) -&gt; KnnClassifier {
        KnnClassifier { train_x: vec![], train_y: vec![], k }
    }

    pub fn fit(&amp;mut self, x_flat: &amp;[f32], y: &amp;[u32], n_features: usize) {
        self.train_x = x_flat.chunks(n_features).map(|c| c.to_vec()).collect();
        self.train_y = y.to_vec();
    }

    pub fn predict(&amp;self, point: &amp;[f32]) -&gt; u32 {
        let mut dists: Vec&lt;(f32, u32)&gt; = self.train_x.iter()
            .zip(self.train_y.iter())
            .map(|(x, &amp;y)| {
                let d = x.iter().zip(point.iter())
                    .map(|(a, b)| (a - b).powi(2))
                    .sum::&lt;f32&gt;()
                    .sqrt();
                (d, y)
            })
            .collect();
        dists.sort_by(|a, b| a.0.partial_cmp(&amp;b.0).unwrap());
        let mut votes = std::collections::HashMap::new();
        for (_, label) in dists.iter().take(self.k) {
            *votes.entry(label).or_insert(0) += 1;
        }
        **votes.iter().max_by_key(|(_, v)| *v).unwrap().0
    }

    pub fn predict_batch(&amp;self, x_flat: &amp;[f32], n_features: usize) -&gt; Vec&lt;u32&gt; {
        x_flat.chunks(n_features).map(|p| self.predict(p)).collect()
    }
}

/// Fast dot product: Float32Array in, scalar out
#[wasm_bindgen]
pub fn dot_product(a: &amp;[f32], b: &amp;[f32]) -&gt; f32 {
    a.iter().zip(b.iter()).map(|(x, y)| x * y).sum()
}

/// Log to browser console
#[wasm_bindgen]
pub fn greet(name: &amp;str) {
    web_sys::console::log_1(&amp;format!("Hello from Rust WASM, {name}!").into());
}</code></pre>

<h3>Using in JavaScript / TypeScript</h3>
<pre><code class="language-javascript">// Build: wasm-pack build --target bundler
// Install: npm install

import init, { KnnClassifier, dot_product, greet } from "./pkg/wasm_ml.js";

await init();   // Load the WASM module

greet("World");  // Logs to console

// Train and predict in WASM
const knn = new KnnClassifier(3);
const trainX = new Float32Array([0,0, 0,1, 1,0, 1,1, 5,5, 5,6, 6,5, 6,6]);
const trainY = new Uint32Array( [0,  0,  0,  0,  1,  1,  1,  1]);
knn.fit(trainX, trainY, 2);   // n_features=2

const testPoint = new Float32Array([0.5, 0.5]);
console.log("Predicted class:", knn.predict(testPoint));  // 0

// Benchmark: Rust WASM vs JS dot product
const a = new Float32Array(1_000_000).fill(1.5);
const b = new Float32Array(1_000_000).fill(2.0);

const t0 = performance.now();
const rust_result = dot_product(a, b);
console.log(\`Rust WASM: \${performance.now()-t0:.2f}ms, result=\${rust_result}\`);

const t1 = performance.now();
let js_result = 0; for (let i=0; i&lt;a.length; i++) js_result += a[i]*b[i];
console.log(\`JavaScript: \${performance.now()-t1:.2f}ms, result=\${js_result}\`);</code></pre>

<div class="info-box tip">💡 <strong>WASM Size Optimisation:</strong> Use <code>opt-level = "z"</code> and <code>wasm-opt</code> (included in wasm-pack) to minimise WASM binary size. A typical KNN classifier compiles to under 50KB — smaller than most JavaScript framework bundles.</div>`,

  resources: [
    { title: "wasm-pack Official Guide", url: "https://rustwasm.github.io/wasm-pack/book/", type: "official" },
    { title: "wasm-bindgen Documentation", url: "https://rustwasm.github.io/docs/wasm-bindgen/", type: "official" },
    { title: "Rust WASM Book", url: "https://rustwasm.github.io/docs/book/", type: "official" },
    { title: "web-sys API Docs", url: "https://rustwasm.github.io/wasm-bindgen/api/web_sys/", type: "official" },
    { title: "wasm-pack GitHub", url: "https://github.com/rustwasm/wasm-pack", type: "official" },
    { title: "MDN — WebAssembly Documentation", url: "https://developer.mozilla.org/en-US/docs/WebAssembly", type: "doc" },
    { title: "js-sys crate documentation", url: "https://docs.rs/js-sys/latest/js_sys/", type: "official" },
    { title: "web-sys crate documentation (docs.rs)", url: "https://docs.rs/web-sys/latest/web_sys/", type: "official" },
    { title: "wasm-bindgen GitHub Repository", url: "https://github.com/rustwasm/wasm-bindgen", type: "github" },
    { title: "WebAssembly.org — Official Site", url: "https://webassembly.org/", type: "doc" }
  ],

  exercises: [
    { title: "Build and test in browser", description: "Create a wasm-pack project that exposes a matrix_multiply(a, b, n) function taking two Float32Array inputs and returning a Float32Array result. Test it from an HTML page using <script type='module'>.", hint: "Use wasm-pack build --target web for direct browser use without a bundler." },
    { title: "WASM linear model", description: "Implement a LinearModel WASM struct with fit(x, y) using least squares and predict(x) methods. Verify predictions match sklearn's LinearRegression for the same dataset.", hint: "Least squares: coef = (X^T X)^{-1} X^T y. Implement 2x2 matrix inversion manually for 1-feature case." }
  ],

  quiz: [
    { question: "What is the primary advantage of Rust WASM over JavaScript for numerical computation?", options: ["It has access to more APIs", "Rust compiles to WASM that executes at near-native CPU speed without garbage collection pauses, unlike JavaScript's JIT-compiled code with GC interruptions", "It is easier to debug", "It uses less bandwidth"], answer: 1, explanation: "JavaScript's V8 JIT is impressive but pauses for GC. Rust WASM has no allocator in the hot path (when using stack allocation), executes at predictable near-native speed, and can use SIMD intrinsics via wasm-simd." },
    { question: "What does `#[wasm_bindgen]` do to a Rust struct or function?", options: ["It compiles the item to native code", "It generates JavaScript bindings so the struct/function can be imported and used directly from JavaScript with TypeScript type definitions", "It enables async execution", "It serialises to JSON automatically"], answer: 1, explanation: "wasm_bindgen generates the JavaScript glue code, TypeScript .d.ts type definitions, and handles ABI conversions between WASM memory and JavaScript types. The wasm-pack tool bundles all of this into an NPM package." }
  ]
};
