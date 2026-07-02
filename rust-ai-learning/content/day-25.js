// ═══════════════════════════════════════════════════════════════
// DAY 25 — PyO3 & Maturin: Rust Extensions for Python
// Phase 2, Week 5 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 25, phase: 2, week: 5,
  weekday: "Thursday",
  type: "lesson",
  title: "PyO3 & Maturin: Rust Extensions for Python",
  shortTitle: "PyO3 & Maturin",
  description: "Build high-performance Python extension modules in Rust using PyO3 and Maturin. Write Rust functions callable from Python, share data structures, and release the GIL for true parallelism.",
  topics: ["pyo3", "maturin", "python-extensions", "gil", "rayon", "cffi", "wheels"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["rust", "python"],

  objectives: [
    "Use Maturin to initialise, build, and install Rust-based Python packages",
    "Expose Rust functions to Python using #[pyfunction] and #[pymodule] macros",
    "Define Python-callable classes with #[pyclass] and #[pymethods]",
    "Release the Python GIL inside Rust code to achieve true CPU parallelism",
    "Pass Python lists, dicts, and numpy arrays across the PyO3 boundary",
    "Benchmark Rust extension functions against equivalent Python implementations"
  ],

  theory: `<h3>PyO3 — The Rust ↔ Python Bridge</h3>
<p>PyO3 provides Rust bindings to the CPython API. Combined with Maturin (the build tool), you can write Rust that compiles to a Python wheel installable with <code>pip install</code>. This is how libraries like <code>polars</code>, <code>ruff</code>, <code>tokenizers</code>, and <code>pydantic-core</code> achieve Python API + Rust performance.</p>

<h3>Project Setup with Maturin</h3>
<pre><code class="language-bash"># Install maturin
pip install maturin

# Initialise a mixed Rust+Python project
maturin new my_rust_ext --bindings pyo3
cd my_rust_ext

# Development build (installs into current venv immediately)
maturin develop

# Build wheel for distribution
maturin build --release</code></pre>

<h3>Exposing Functions to Python</h3>
<pre><code class="language-rust">// src/lib.rs
use pyo3::prelude::*;
use rayon::prelude::*;

/// Compute sum of squares of a list — released GIL, parallel
#[pyfunction]
fn sum_of_squares(py: Python, nums: Vec&lt;f64&gt;) -&gt; f64 {
    py.allow_threads(|| {   // Release GIL — true CPU parallelism!
        nums.par_iter()
            .map(|&amp;x| x * x)
            .sum()
    })
}

/// Count words in a string (single-threaded)
#[pyfunction]
fn count_words(text: &amp;str) -&gt; usize {
    text.split_whitespace().count()
}

/// Batch tokenise: returns Vec of token counts
#[pyfunction]
fn batch_word_counts(py: Python, texts: Vec&lt;String&gt;) -&gt; Vec&lt;usize&gt; {
    py.allow_threads(|| {
        texts.par_iter()
            .map(|t| t.split_whitespace().count())
            .collect()
    })
}

#[pymodule]
fn my_rust_ext(m: &amp;Bound&lt;'_, PyModule&gt;) -&gt; PyResult&lt;()&gt; {
    m.add_function(wrap_pyfunction!(sum_of_squares, m)?)?;
    m.add_function(wrap_pyfunction!(count_words, m)?)?;
    m.add_function(wrap_pyfunction!(batch_word_counts, m)?)?;
    Ok(())
}</code></pre>

<h3>Python Classes in Rust with #[pyclass]</h3>
<pre><code class="language-rust">use pyo3::prelude::*;
use std::collections::HashMap;

#[pyclass]
pub struct TextAnalyser {
    word_freq: HashMap&lt;String, usize&gt;,
}

#[pymethods]
impl TextAnalyser {
    #[new]
    fn new() -&gt; Self {
        TextAnalyser { word_freq: HashMap::new() }
    }

    fn ingest(&amp;mut self, text: &amp;str) {
        for word in text.split_whitespace() {
            *self.word_freq.entry(word.to_lowercase()).or_insert(0) += 1;
        }
    }

    fn top_n(&amp;self, n: usize) -&gt; Vec&lt;(String, usize)&gt; {
        let mut pairs: Vec&lt;_&gt; = self.word_freq.iter()
            .map(|(k, v)| (k.clone(), *v))
            .collect();
        pairs.sort_by(|a, b| b.1.cmp(&amp;a.1));
        pairs.into_iter().take(n).collect()
    }

    fn vocab_size(&amp;self) -&gt; usize { self.word_freq.len() }

    def __repr__(&amp;self) -&gt; String {
        format!("TextAnalyser(vocab={})", self.word_freq.len())
    }
}</code></pre>

<h3>Using the Extension in Python</h3>
<pre><code class="language-python">import my_rust_ext
import time

# Functions
nums = list(range(1_000_000))
t0 = time.perf_counter()
result = my_rust_ext.sum_of_squares(nums)
print(f"Rust (parallel): {time.perf_counter()-t0:.4f}s | result={result:.0f}")

# vs Python
t0 = time.perf_counter()
result_py = sum(x**2 for x in nums)
print(f"Python:          {time.perf_counter()-t0:.4f}s")

# Class
analyser = my_rust_ext.TextAnalyser()
with open("corpus.txt") as f:
    for line in f:
        analyser.ingest(line)
print(f"Vocab: {analyser.vocab_size()}")
print(f"Top 10: {analyser.top_n(10)}")</code></pre>

<div class="info-box important">⚠️ <strong>GIL Release is Critical:</strong> Without <code>py.allow_threads()</code>, Rust code runs while holding the Python GIL — blocking all other Python threads. Always release the GIL for CPU-intensive Rust code to achieve actual parallelism.</div>`,

  resources: [
    { title: "PyO3 User Guide", url: "https://pyo3.rs/v0.21.2/", type: "official" },
    { title: "Maturin User Guide", url: "https://www.maturin.rs/", type: "official" },
    { title: "PyO3 GitHub Repository", url: "https://github.com/PyO3/pyo3", type: "official" },
    { title: "Maturin GitHub", url: "https://github.com/PyO3/maturin", type: "official" },
    { title: "PyO3 \u2014 Numpy Integration (pyo3-numpy)", url: "https://docs.rs/numpy/latest/numpy/", type: "official" },
    { title: "rust-numpy GitHub Repository", url: "https://github.com/PyO3/rust-numpy", type: "github" },
    { title: "Rayon crate docs.rs", url: "https://docs.rs/rayon/latest/rayon/", type: "official" },
    { title: "Python Global Interpreter Lock (GIL) Wiki", url: "https://wiki.python.org/moin/GlobalInterpreterLock", type: "article" },
    { title: "Python Binary Distribution Format (Wheels)", url: "https://packaging.python.org/en/latest/specifications/binary-distribution-format/", type: "official" },
    { title: "cffi Documentation", url: "https://cffi.readthedocs.io/en/latest/", type: "official" }
  ],

  exercises: [
    { title: "GIL release benchmark", description: "Write a Rust #[pyfunction] that sums a Vec<f64> of 10 million elements. Write the same in Python. Measure time with and without py.allow_threads(). Print a 3-row comparison table.", hint: "Use rayon::iter::IntoParallelIterator and .par_iter().sum() inside allow_threads()." },
    { title: "Python class in Rust", description: "Implement a RollingMean #[pyclass] in Rust that maintains a running window of the last N float values. Expose methods: push(value), mean(), reset(). Install with maturin develop and test from Python.", hint: "Use a VecDeque<f64> for the sliding window. Expose __len__ and __repr__ as well." }
  ],

  quiz: [
    { question: "What does `py.allow_threads()` do in PyO3?", options: ["It spawns Python threads", "It releases the Python Global Interpreter Lock, allowing Rust code to execute on multiple CPU cores simultaneously without blocking other Python threads", "It disables error handling", "It converts Python objects to Rust types"], answer: 1, explanation: "The GIL serialises Python execution \u2014 only one thread runs at a time. Releasing it with allow_threads() lets Rust code (using rayon or std::thread) run truly in parallel across all CPU cores." },
    { question: "What is the role of Maturin in a PyO3 project?", options: ["It provides the Rust-Python type bindings", "It is the build tool that compiles Rust code, links it as a shared library, packages it as a Python wheel, and installs it into the active virtual environment", "It runs Python inside Rust", "It manages Python dependencies"], answer: 1, explanation: "Maturin handles the entire build pipeline: cargo build, shared library linking, wheel metadata generation, and pip-compatible installation. Without Maturin, you'd need complex manual linking and packaging." }
  ]
};
