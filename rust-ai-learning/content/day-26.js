// ═══════════════════════════════════════════════════════════════
// DAY 26 — PROJECT 11: Rust Python Extension with PyO3 & Polars
// Phase 2, Week 6 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 26, phase: 2, week: 6,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 11: Rust Python Extension with PyO3 & Polars",
  shortTitle: "PyO3 + Polars Extension",
  description: "Implement a Python performance library in Rust: receive a Polars DataFrame from Python, apply high-speed parallel transformations in Rust using Rayon, and return the modified DataFrame with zero data copies.",
  topics: ["pyo3", "maturin", "polars-interop", "pyo3-polars", "rayon", "zero-copy", "benchmarking"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["rust", "python", "polars"],

  objectives: [
    "Configure pyo3-polars to accept Polars DataFrames and Series across the FFI boundary",
    "Extract Arrow arrays from Polars Series and process them in Rust",
    "Apply parallel element-wise and grouped transformations using Rayon",
    "Return modified DataFrames to Python without copying underlying Arrow buffers",
    "Write a comprehensive Python benchmark comparing Rust extension vs Polars native vs Pandas",
    "Package and distribute the extension as a Python wheel"
  ],

  theory: `<h3>Why Extend Polars with Custom Rust Code?</h3>
<p>Polars already executes in Rust, but its expression system has limits. Complex domain-specific algorithms (e.g., custom statistical models, domain encoders) that don't fit into Polars expressions can be implemented as Rust extensions via pyo3-polars — with zero-copy Arrow data sharing.</p>

<h3>Cargo.toml for Polars Extension</h3>
<pre><code class="language-toml">[lib]
name = "polars_ext"
crate-type = ["cdylib"]

[dependencies]
pyo3 = { version = "0.21", features = ["extension-module"] }
pyo3-polars = "0.14"
polars = { version = "0.43", features = ["lazy"] }
rayon = "1"
anyhow = "1"</code></pre>

<h3>Receiving &amp; Transforming DataFrames in Rust</h3>
<pre><code class="language-rust">use pyo3::prelude::*;
use pyo3_polars::PyDataFrame;
use polars::prelude::*;
use rayon::prelude::*;

/// Standardise a numeric column: (x - mean) / std — in parallel Rust
#[pyfunction]
fn standardise_column(py: Python, df: PyDataFrame, col_name: &amp;str) -&gt; PyResult&lt;PyDataFrame&gt; {
    py.allow_threads(|| {
        let df: DataFrame = df.into();   // Extract the Polars DataFrame
        let col = df.column(col_name)
            .map_err(|e| anyhow::anyhow!("{}", e))?
            .f64()
            .map_err(|e| anyhow::anyhow!("{}", e))?;

        let values: Vec&lt;f64&gt; = col.into_iter()
            .map(|v| v.unwrap_or(f64::NAN))
            .collect();

        // Parallel mean and std
        let mean: f64 = values.par_iter().sum::&lt;f64&gt;() / values.len() as f64;
        let variance: f64 = values.par_iter()
            .map(|&amp;x| (x - mean).powi(2))
            .sum::&lt;f64&gt;() / values.len() as f64;
        let std = variance.sqrt();

        let standardised: Vec&lt;f64&gt; = values.par_iter()
            .map(|&amp;x| if std &gt; 0.0 { (x - mean) / std } else { 0.0 })
            .collect();

        // Build new DataFrame with standardised column
        let new_col = Series::new(col_name, standardised);
        let mut new_df = df.clone();
        new_df.replace(col_name, new_col)
            .map_err(|e| anyhow::anyhow!("{}", e))?;

        Ok(PyDataFrame(new_df))
    }).map_err(|e: anyhow::Error| PyErr::new::&lt;pyo3::exceptions::PyRuntimeError, _&gt;(e.to_string()))
}

/// Apply a custom scoring function across row groups in parallel
#[pyfunction]
fn batch_score(py: Python, df: PyDataFrame, feature_cols: Vec&lt;String&gt;) -&gt; PyResult&lt;Vec&lt;f64&gt;&gt; {
    py.allow_threads(|| -&gt; anyhow::Result&lt;Vec&lt;f64&gt;&gt; {
        let df: DataFrame = df.into();
        let n = df.height();
        let scores: Vec&lt;f64&gt; = (0..n).into_par_iter().map(|i| {
            let row_sum: f64 = feature_cols.iter().map(|col| {
                df.column(col).ok()
                    .and_then(|s| s.get(i).ok())
                    .and_then(|v| if let AnyValue::Float64(f) = v { Some(f) } else { None })
                    .unwrap_or(0.0)
            }).sum();
            row_sum / feature_cols.len() as f64
        }).collect();
        Ok(scores)
    }).map_err(|e| PyErr::new::&lt;pyo3::exceptions::PyRuntimeError, _&gt;(e.to_string()))
}

#[pymodule]
fn polars_ext(m: &amp;Bound&lt;'_, PyModule&gt;) -&gt; PyResult&lt;()&gt; {
    m.add_function(wrap_pyfunction!(standardise_column, m)?)?;
    m.add_function(wrap_pyfunction!(batch_score, m)?)?;
    Ok(())
}</code></pre>

<h3>Python Benchmark</h3>
<pre><code class="language-python">import polars as pl, polars_ext, time, numpy as np

# Generate test data
n = 1_000_000
df = pl.DataFrame({"value": np.random.randn(n), "a": np.random.randn(n), "b": np.random.randn(n)})

# Benchmark 1: Rust extension
t0 = time.perf_counter()
df_std = polars_ext.standardise_column(df, "value")
rust_time = time.perf_counter() - t0

# Benchmark 2: Native Polars
t0 = time.perf_counter()
df_std_pl = df.with_columns(
    ((pl.col("value") - pl.col("value").mean()) / pl.col("value").std()).alias("value")
)
polars_time = time.perf_counter() - t0

# Benchmark 3: Pandas
import pandas as pd
pdf = df.to_pandas()
t0 = time.perf_counter()
pdf["value"] = (pdf["value"] - pdf["value"].mean()) / pdf["value"].std()
pandas_time = time.perf_counter() - t0

print(f"Rust ext:       {rust_time*1000:.1f}ms")
print(f"Native Polars:  {polars_time*1000:.1f}ms")
print(f"Pandas:         {pandas_time*1000:.1f}ms")</code></pre>

<div class="info-box tip">💡 <strong>Zero-Copy Arrow:</strong> PyO3-Polars passes DataFrames as raw Apache Arrow buffers. The data is not copied across the Python-Rust boundary — only the metadata pointer is transferred. This makes even large DataFrames (100M+ rows) extremely cheap to pass to Rust.</div>`,

  project: {
    icon: "\ud83e\udd80",
    num: 11,
    title: "Rust Python Extension with PyO3 & Polars",
    requirements: ["maturin project compiling with `maturin develop --release`",
        "standardise_column function working with 1M row DataFrame",
        "batch_score function applying parallel row scoring",
        "Benchmark script comparing Rust ext vs Polars native vs Pandas"],
    deliverables: ["Installed Python wheel (polars_ext importable in Python)",
        "Benchmark table showing time for all three implementations",
        "Rust outperforms Pandas by at least 5x on the standardise task"],
    steps: ["maturin new polars-ext --bindings pyo3 && add pyo3-polars dependency",
        "Implement standardise_column function with Rayon parallelism",
        "Implement batch_score for parallel row-wise scoring",
        "maturin develop --release to install into current venv",
        "Write Python benchmark comparing all three implementations",
        "Run benchmark and record results in a markdown table"]
  },

  resources: [
    { title: "pyo3-polars crate documentation", url: "https://docs.rs/pyo3-polars/latest/pyo3_polars/", type: "official" },
    { title: "Polars Plugin Guide", url: "https://docs.pola.rs/user-guide/plugins/", type: "official" },
    { title: "Maturin \u2014 Building Python Extensions", url: "https://www.maturin.rs/distribution.html", type: "official" },
    { title: "PyO3 Guide \u2014 Calling Rust from Python", url: "https://pyo3.rs/v0.21.2/python_from_rust.html", type: "official" },
    { title: "Rayon crate documentation", url: "https://docs.rs/rayon/latest/rayon/", type: "official" },
    { title: "Rayon GitHub Repository", url: "https://github.com/rayon-rs/rayon", type: "github" },
    { title: "Polars Python API Reference", url: "https://docs.pola.rs/py-polars/html/reference/", type: "official" },
    { title: "Apache Arrow Columnar Format Specification", url: "https://arrow.apache.org/docs/format/Columnar.html", type: "doc" },
    { title: "PyO3 GitHub Repository", url: "https://github.com/PyO3/pyo3", type: "github" },
    { title: "Maturin GitHub Repository", url: "https://github.com/PyO3/maturin", type: "github" }
  ],

  exercises: [
    { title: "Add percentile calculation", description: "Add a percentile_column(df, col_name, p) Rust function that computes the p-th percentile (e.g., p=0.95) of a numeric column in parallel. Return the scalar value.", hint: "Sort values with par_sort_unstable_by, then index at (n as f64 * p) as usize." },
    { title: "String processing extension", description: "Write a Rust extension function clean_text(df, col_name) that applies: lowercase, remove punctuation, collapse whitespace \u2014 to every string in a Polars Utf8 column, in parallel using rayon.", hint: "Extract the Utf8Chunked, apply par_iter() with regex or char filtering, build new Series." }
  ],

  quiz: [
    { question: "What is the key zero-copy mechanism when passing a Polars DataFrame to PyO3?", options: ["The data is serialised to JSON first", "The DataFrame's Apache Arrow buffer pointers are shared across the FFI boundary without copying the underlying data", "Rust makes a full copy to ensure safety", "The data is written to a temp file"], answer: 1, explanation: "Polars DataFrames are backed by Apache Arrow columnar buffers. pyo3-polars passes the buffer references (not the data) across the Python-Rust boundary, making even gigabyte-scale DataFrames nearly free to transfer." },
    { question: "Why must `py.allow_threads()` wrap the Rust computation in the Polars extension?", options: ["To enable Arrow compatibility", "To release the Python GIL so Rayon's thread pool can use multiple CPU cores for parallel computation", "To prevent memory leaks", "To ensure exception safety"], answer: 1, explanation: "Rayon spawns a thread pool. Without releasing the GIL, all Rayon threads would block waiting for the lock, and parallel execution would be impossible. allow_threads() makes multi-core Rust computation possible from Python." }
  ]
};
