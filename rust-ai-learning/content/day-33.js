export default {
  day: 33, date: "2026-07-22", phase: 2, week: 7, weekday: "Wednesday",
  type: "lesson", title: "Rust + Python Interop: PyO3 & maturin",
  shortTitle: "PyO3 & maturin", difficulty: "advanced",
  estimatedTime: "3 hours", techPills: ["rust", "python"],
  topics: ["pyo3", "maturin", "python-extensions", "ffi", "performance", "rust-python-bridge"],
  description: "Write Python extensions in Rust using PyO3 and maturin — the path to 10-100x speedups in Python AI pipelines.",
  objectives: [
    "Set up a Rust Python extension with maturin",
    "Expose Rust functions, classes, and methods to Python",
    "Handle Python exceptions and Result types correctly",
    "Accept and return NumPy arrays with zero copy using PyO3 numpy",
    "Benchmark: Rust extension vs pure Python vs Cython",
    "Publish the extension to PyPI"
  ],
  theory: `
<h3>PyO3 + maturin: The Modern Way</h3>
<pre><code class="language-bash">pip install maturin
maturin init --bindings pyo3  # Inside a Rust project
# Creates: src/lib.rs, Cargo.toml, pyproject.toml
maturin develop  # Build and install into current virtualenv
</code></pre>

<pre><code class="language-rust">// src/lib.rs
use pyo3::prelude::*;
use pyo3::exceptions::PyValueError;

// ── Simple Function ───────────────────────────────────────────
#[pyfunction]
fn sum_as_string(a: i32, b: i32) -> PyResult<String> {
    Ok((a + b).to_string())
}

// ── Rust Class exposed to Python ──────────────────────────────
#[pyclass]
struct TokenCounter {
    counts: std::collections::HashMap<String, usize>,
}

#[pymethods]
impl TokenCounter {
    #[new]
    fn new() -> Self {
        Self { counts: std::collections::HashMap::new() }
    }

    fn add_text(&mut self, text: &str) {
        for word in text.split_whitespace() {
            *self.counts.entry(word.to_lowercase()).or_insert(0) += 1;
        }
    }

    fn get_count(&self, word: &str) -> usize {
        *self.counts.get(word).unwrap_or(&0)
    }

    fn top_n(&self, n: usize) -> Vec<(String, usize)> {
        let mut pairs: Vec<_> = self.counts.iter().map(|(k, v)| (k.clone(), *v)).collect();
        pairs.sort_by(|a, b| b.1.cmp(&a.1));
        pairs.into_iter().take(n).collect()
    }

    fn __len__(&self) -> usize { self.counts.len() }

    fn __repr__(&self) -> String {
        format!("TokenCounter(unique_tokens={})", self.counts.len())
    }
}

// ── NumPy Integration (zero-copy!) ────────────────────────────
use numpy::{PyArray1, PyArray2, PyReadonlyArray2};
use pyo3::types::PyModule;

#[pyfunction]
fn fast_normalize<'py>(
    py: Python<'py>,
    arr: PyReadonlyArray2<f32>,
) -> &'py PyArray2<f32> {
    let arr = arr.as_array();
    let mean = arr.iter().sum::<f32>() / arr.len() as f32;
    let std = {
        let var = arr.iter().map(|&x| (x - mean).powi(2)).sum::<f32>() / arr.len() as f32;
        var.sqrt()
    };
    let normalized = arr.mapv(|x| (x - mean) / (std + 1e-8));
    normalized.into_pyarray(py)
}

// ── Error handling ─────────────────────────────────────────────
#[pyfunction]
fn divide(a: f64, b: f64) -> PyResult<f64> {
    if b == 0.0 {
        Err(PyValueError::new_err("Division by zero"))
    } else {
        Ok(a / b)
    }
}

// ── Module Definition ─────────────────────────────────────────
#[pymodule]
fn fast_utils(_py: Python, m: &PyModule) -> PyResult<()> {
    m.add_function(wrap_pyfunction!(sum_as_string, m)?)?;
    m.add_function(wrap_pyfunction!(fast_normalize, m)?)?;
    m.add_function(wrap_pyfunction!(divide, m)?)?;
    m.add_class::<TokenCounter>()?;
    Ok(())
}
</code></pre>

<pre><code class="language-python"># Python usage after `maturin develop`
import fast_utils
import numpy as np
import time

# Function call
print(fast_utils.sum_as_string(40, 2))  # "42"
print(fast_utils.divide(10.0, 2.0))     # 5.0

try:
    fast_utils.divide(1.0, 0.0)  # Raises Python ValueError!
except ValueError as e:
    print(f"Caught: {e}")

# Class usage
counter = fast_utils.TokenCounter()
counter.add_text("the quick brown fox jumps over the lazy dog")
print(counter.get_count("the"))   # 2
print(counter.top_n(3))           # [('the', 2), ('quick', 1), ...]
print(len(counter))               # 8
print(repr(counter))

# NumPy — zero copy!
arr = np.random.randn(1000, 512).astype(np.float32)
t = time.perf_counter()
normalized_rust = fast_utils.fast_normalize(arr)  # Pure Rust
print(f"Rust: {time.perf_counter()-t:.4f}s")

t = time.perf_counter()
normalized_numpy = (arr - arr.mean()) / (arr.std() + 1e-8)  # NumPy
print(f"NumPy: {time.perf_counter()-t:.4f}s")
# Rust should be 2-5x faster, especially with parallelism
</code></pre>
  `,
  resources: [
    { title: "PyO3 User Guide", url: "https://pyo3.rs/", type: "official" },
    { title: "maturin Documentation", url: "https://www.maturin.rs/", type: "official" },
    { title: "PyO3 numpy Integration", url: "https://docs.rs/numpy/latest/numpy/", type: "official" },
    { title: "Polars — PyO3 Success Story", url: "https://github.com/pola-rs/polars", type: "tool" },
    { title: "Pydantic v2 — Rust Core via PyO3", url: "https://github.com/pydantic/pydantic-core", type: "tool" }
  ],
  exercises: [
    { title: "Fast Text Preprocessing", description: "Build a Rust extension with these Python-callable functions: (1) clean_text(text) — remove HTML tags, normalize whitespace, lowercase, (2) tokenize_batch(texts: list[str]) — parallel tokenization using Rayon, (3) compute_tf_idf(corpus: list[str]) — TF-IDF matrix. Benchmark vs scikit-learn.", hint: "use rayon::prelude::*; corpus.par_iter().map(|t| tokenize(t)).collect(). Expose Vec<Vec<String>> via PyList." },
    { title: "Publish to PyPI", description: "Package your fast_utils extension for PyPI using maturin. Create a pyproject.toml, add CI with GitHub Actions to build wheels for Linux/macOS/Windows (maturin-action). Publish to TestPyPI first, then PyPI.", hint: "maturin build --release produces .whl files. Use maturin publish for TestPyPI. GitHub Action: PyO3/maturin-action." }
  ],
  aiCode: `
<pre><code class="language-rust">// AI-generated: GIL-releasing parallel computation
use pyo3::prelude::*;
use rayon::prelude::*;

#[pyfunction]
fn parallel_cosine_similarity(
    py: Python<'_>,
    vectors_a: Vec<Vec<f32>>,
    vectors_b: Vec<Vec<f32>>,
) -> PyResult<Vec<f32>> {
    if vectors_a.len() != vectors_b.len() {
        return Err(pyo3::exceptions::PyValueError::new_err("Length mismatch"));
    }

    // Release the GIL for parallel computation!
    // This allows Python threads to run while Rust computes
    py.allow_threads(|| {
        Ok(vectors_a.par_iter().zip(vectors_b.par_iter())
            .map(|(a, b)| {
                let dot: f32  = a.iter().zip(b).map(|(x, y)| x * y).sum();
                let na: f32 = a.iter().map(|x| x * x).sum::<f32>().sqrt();
                let nb: f32 = b.iter().map(|x| x * x).sum::<f32>().sqrt();
                dot / (na * nb + 1e-8)
            })
            .collect())
    })
}
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis:</strong>
  <ol>
    <li>What is Python's GIL? Why does py.allow_threads() matter for performance?</li>
    <li>par_iter() uses Rayon — how does it determine the thread count? How do you control it?</li>
    <li>The function takes Vec<Vec<f32>> — how would you make it accept a 2D NumPy array instead for better ergonomics?</li>
    <li>Cosine similarity computes dot(a,b) / (||a|| * ||b||). What does a score of 1.0 vs 0.0 vs -1.0 mean?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "What is Python's GIL and why is py.allow_threads() necessary for true parallelism?",
    options: [
      "The GIL prevents Python from using multiple CPU cores — py.allow_threads() releases it, allowing Rust's Rayon to use all available cores simultaneously",
      "The GIL is a memory allocator — releasing it frees RAM",
      "The GIL is only relevant for I/O operations, not CPU-bound code",
      "py.allow_threads() is just an optimization hint — Python ignores it"
    ],
    answer: 0,
    explanation: "Python's GIL (Global Interpreter Lock) is a mutex that allows only one thread to execute Python bytecode at a time. Without releasing it, Rayon threads compete for the GIL and can't run in parallel. py.allow_threads() drops the GIL, letting Rust threads run freely. This is how libraries like NumPy achieve true parallelism."
  }]
};
