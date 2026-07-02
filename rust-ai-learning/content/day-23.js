// ═══════════════════════════════════════════════════════════════
// DAY 23 — Rust for AI: ndarray, linfa & Classical Machine Learning
// Phase 2, Week 5 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 23, phase: 2, week: 5,
  weekday: "Tuesday",
  type: "lesson",
  title: "Rust for AI: ndarray, linfa & Classical Machine Learning",
  shortTitle: "Rust ML \u2014 ndarray & linfa",
  description: "Perform high-performance numerical computing with ndarray (Rust's NumPy), train classical ML algorithms with linfa, and benchmark Rust vs Python for data-intensive pipelines.",
  topics: ["ndarray", "linfa", "rust-ml", "linear-regression", "k-means", "svm", "numerical-computing"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["rust"],

  objectives: [
    "Create and manipulate N-dimensional arrays with ndarray::Array and Array2",
    "Perform matrix operations: dot product, transpose, broadcasting, and slicing",
    "Train linear regression, logistic regression, and k-means with linfa",
    "Load CSV data into ndarray using csv and ndarray-csv crates",
    "Benchmark Rust ndarray operations against Python numpy for the same workload",
    "Use rayon for data-parallel operations on large arrays"
  ],

  theory: `<h3>ndarray — Rust's NumPy Equivalent</h3>
<p>The <code>ndarray</code> crate provides an n-dimensional array type backed by contiguous memory. Like NumPy, it supports broadcasting, slicing, and BLAS-accelerated matrix operations through optional <code>ndarray-linalg</code>.</p>

<h3>Array Creation & Operations</h3>
<pre><code class="language-rust">use ndarray::{array, Array1, Array2, Axis, s};
use ndarray::linalg::Dot;

fn main() {
    // 1D and 2D arrays
    let v: Array1&lt;f64&gt; = Array1::from(vec![1.0, 2.0, 3.0, 4.0]);
    let zeros: Array2&lt;f64&gt; = Array2::zeros((3, 4));
    let ones:  Array2&lt;f64&gt; = Array2::ones((3, 4));

    // From nested vec
    let a: Array2&lt;f64&gt; = array![[1.0, 2.0], [3.0, 4.0]];
    let b = a.t();           // Transpose (view, no copy)

    // Matrix multiply (requires ndarray-linalg or manual dot)
    let c = a.dot(&amp;a.t());  // 2×2 result

    // Slicing (like NumPy)
    let row0 = a.slice(s![0, ..]);   // First row
    let col1 = a.slice(s![.., 1]);   // Second column

    // Broadcasting operations
    let scaled = &amp;a * 2.0_f64;      // Element-wise multiply
    let sum_rows = a.sum_axis(Axis(1)); // Sum along axis 1

    println!("Matrix:
{}", a);
    println!("Dot product:
{}", c);
    println!("Row sums: {}", sum_rows);
}</code></pre>

<h3>linfa — Classical ML in Rust</h3>
<pre><code class="language-rust">use linfa::prelude::*;
use linfa_linear::LinearRegression;
use linfa_clustering::KMeans;
use ndarray::{Array2, Array1};

fn linear_regression_demo() -&gt; anyhow::Result&lt;()&gt; {
    // Build synthetic dataset: y = 2x + 1 + noise
    let x: Array2&lt;f64&gt; = Array2::from_shape_fn((100, 1), |(i, _)| i as f64 / 10.0);
    let y: Array1&lt;f64&gt; = x.column(0).mapv(|v| 2.0 * v + 1.0 + rand::random::&lt;f64&gt;() * 0.1);

    let dataset = Dataset::new(x, y);
    let (train_ds, test_ds) = dataset.split_with_ratio(0.8);

    let model = LinearRegression::default().fit(&amp;train_ds)?;
    let predictions = model.predict(&amp;test_ds);

    let r2 = predictions.r2(&amp;test_ds)?;
    println!("R² score: {:.4}", r2);
    println!("Coefficients: {:?}", model.params());
    Ok(())
}

fn kmeans_demo() -&gt; anyhow::Result&lt;()&gt; {
    let data: Array2&lt;f64&gt; = Array2::from_shape_fn((300, 2), |(i, j)| {
        let cluster = (i / 100) as f64;
        cluster * 5.0 + rand::random::&lt;f64&gt;() + j as f64
    });

    let dataset = Dataset::from(data);
    let model = KMeans::params(3)       // 3 clusters
        .max_n_iterations(200)
        .tolerance(1e-5)
        .fit(&amp;dataset)?;

    let assignments = model.predict(&amp;dataset);
    println!("Cluster assignments: {:?}", &amp;assignments.targets[..10]);
    Ok(())
}</code></pre>

<h3>Cargo.toml Dependencies</h3>
<pre><code class="language-toml">[dependencies]
ndarray = { version = "0.15", features = ["rayon"] }
ndarray-linalg = { version = "0.16", features = ["openblas-static"] }
linfa = "0.7"
linfa-linear = "0.7"
linfa-clustering = "0.7"
anyhow = "1"
rand = "0.8"
rayon = "1"</code></pre>

<h3>Parallelism with Rayon</h3>
<pre><code class="language-rust">use ndarray::{Array2, Axis};
use rayon::prelude::*;

fn row_norms_parallel(matrix: &amp;Array2&lt;f64&gt;) -&gt; Vec&lt;f64&gt; {
    matrix.axis_iter(Axis(0))
        .into_par_iter()   // Parallel iterator via rayon
        .map(|row| row.mapv(|x| x*x).sum().sqrt())
        .collect()
}

fn main() {
    let big = Array2::&lt;f64&gt;::ones((100_000, 512));
    let norms = row_norms_parallel(&amp;big);
    println!("Computed {} row norms", norms.len());
}</code></pre>

<div class="info-box tip">💡 <strong>ndarray vs Polars:</strong> Use ndarray for numerical/mathematical operations (linear algebra, ML algorithms). Use Polars for tabular data manipulation (filtering, groupby, joins). They complement each other — many Rust ML pipelines use Polars for ingestion and ndarray for computation.</div>`,

  resources: [
    { title: "ndarray crate docs.rs", url: "https://docs.rs/ndarray/latest/ndarray/", type: "official" },
    { title: "linfa \u2014 ML Toolkit for Rust", url: "https://docs.rs/linfa/latest/linfa/", type: "official" },
    { title: "linfa GitHub (examples)", url: "https://github.com/rust-ml/linfa", type: "official" },
    { title: "ndarray-linalg crate", url: "https://docs.rs/ndarray-linalg/latest/ndarray_linalg/", type: "official" },
    { title: "Rust ML Working Group", url: "https://www.arewelearningyet.com/", type: "article" },
    { title: "linfa-svm crate docs.rs", url: "https://docs.rs/linfa-svm/latest/linfa_svm/", type: "official" },
    { title: "linfa-clustering crate docs.rs", url: "https://docs.rs/linfa-clustering/latest/linfa_clustering/", type: "official" },
    { title: "linfa-linear crate docs.rs", url: "https://docs.rs/linfa-linear/latest/linfa_linear/", type: "official" },
    { title: "ndarray-csv crate docs.rs", url: "https://docs.rs/ndarray-csv/latest/ndarray_csv/", type: "official" },
    { title: "Rayon GitHub Repository", url: "https://github.com/rayon-rs/rayon", type: "github" }
  ],

  exercises: [
    { title: "Implement dot product benchmark", description: "Compute the dot product of two 1024\u00d71024 f64 matrices using ndarray. Then do the same in Python with numpy. Measure wall time for each and print the speedup ratio.", hint: "Rust: use ndarray's .dot() method. Python: numpy.dot(a, b). Use std::time::Instant in Rust and time.perf_counter() in Python." },
    { title: "K-means on real data", description: "Load the Iris dataset (use the CSV from UCI), parse into Array2<f64> using ndarray-csv, and run KMeans with k=3 using linfa. Print the cluster centres and assignment confusion matrix.", hint: "Download from https://archive.ics.uci.edu/ml/datasets/Iris. Use csv crate + ndarray_csv::Array2Reader." }
  ],

  quiz: [
    { question: "What is the key difference between ndarray::Array and a Rust Vec<Vec<T>>?", options: ["Array uses more memory", "Array stores data in a single contiguous block with strides for dimension indexing, enabling SIMD and cache-friendly operations that Vec<Vec> cannot achieve", "Vec<Vec> is type-safe; Array is not", "They are identical in performance"], answer: 1, explanation: "ndarray's contiguous memory layout allows SIMD vectorization and cache-line-friendly access patterns. Vec<Vec<T>> has separate heap allocations per inner Vec, causing cache misses and preventing SIMD optimisation." },
    { question: "Why does linfa require datasets to be split into train/test before fitting?", options: ["It's a Rust ownership requirement", "linfa's Dataset type enforces the ML best practice of separating training and evaluation data through its type system, preventing accidental evaluation on training data", "It speeds up training", "It reduces memory usage"], answer: 1, explanation: "linfa uses Rust's type system to encode ML workflow safety. The split_with_ratio() method produces typed train/test datasets that can only be used in their designated roles, preventing data leakage at compile time." }
  ]
};
