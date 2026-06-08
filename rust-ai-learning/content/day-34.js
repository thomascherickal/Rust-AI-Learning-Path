export default {
  day: 34, date: "2026-07-23", phase: 2, week: 7, weekday: "Thursday",
  type: "project", title: "PROJECT 14: Python Extension in Rust with PyO3",
  shortTitle: "PyO3 Extension", difficulty: "advanced",
  estimatedTime: "5 hours", techPills: ["rust", "python"],
  topics: ["pyo3", "maturin", "benchmarking", "numpy-interop", "parallelism", "rayon"],
  description: "Build a Python library in Rust that processes NLP text 10-50x faster than pure Python — with full NumPy interop.",
  project: {
    icon: "🦀",
    num: 14,
    title: "Python Extension in Rust: fast-nlp",
    requirements: [
      "Rust crate exposed as a Python module via PyO3 + maturin",
      "At least 4 Python-callable functions operating on text/arrays",
      "Rayon parallel processing with GIL release",
      "Zero-copy NumPy array input/output",
      "Benchmark showing ≥10x speedup over pure Python"
    ],
    deliverables: [
      "Working Python package installable with: maturin develop",
      "Python test file demonstrating all 4+ functions",
      "Benchmark table: Python vs NumPy vs Rust (time in ms)",
      "Profiling: where did the speedup come from?",
      "Optional: published .whl to TestPyPI"
    ],
    steps: [
      "maturin init to create project scaffold",
      "Implement fast_tokenize(texts: list[str]) -> list[list[str]] with Rayon",
      "Implement compute_bm25_scores(query, corpus) — fast keyword scoring",
      "Implement batch_normalize(matrix: np.ndarray) -> np.ndarray — zero copy",
      "Implement levenshtein_distance(a, b) — edit distance in Rust",
      "maturin develop to install",
      "Write benchmarks comparing each function to Python equivalent",
      "Document speedup rationale in a README"
    ]
  },
  theory: `
<h3>Full Extension Implementation</h3>
<pre><code class="language-rust">// src/lib.rs — fast-nlp Rust extension
use pyo3::prelude::*;
use rayon::prelude::*;
use numpy::{PyArray2, PyReadonlyArray2};
use std::collections::HashMap;

// 1. Parallel tokenizer ─────────────────────────────────────────
#[pyfunction]
fn fast_tokenize(py: Python<'_>, texts: Vec<String>) -> Vec<Vec<String>> {
    py.allow_threads(|| {
        texts.par_iter()
            .map(|text| {
                text.to_lowercase()
                    .split(|c: char| !c.is_alphanumeric())
                    .filter(|s| !s.is_empty() && s.len() > 1)
                    .map(String::from)
                    .collect()
            })
            .collect()
    })
}

// 2. BM25 scoring ───────────────────────────────────────────────
#[pyfunction]
fn bm25_scores(
    py: Python<'_>,
    query_tokens: Vec<String>,
    corpus: Vec<Vec<String>>,
    k1: f32,
    b: f32,
) -> Vec<f32> {
    let avgdl: f32 = corpus.iter().map(|d| d.len() as f32).sum::<f32>() / corpus.len() as f32;
    let n = corpus.len() as f32;

    py.allow_threads(|| {
        corpus.par_iter()
            .map(|doc| {
                let dl = doc.len() as f32;
                let tf_map: HashMap<&str, u32> = doc.iter().fold(HashMap::new(), |mut m, t| {
                    *m.entry(t.as_str()).or_insert(0) += 1; m
                });
                query_tokens.iter().map(|q| {
                    let tf = *tf_map.get(q.as_str()).unwrap_or(&0) as f32;
                    let df = corpus.iter().filter(|d| d.contains(q)).count() as f32;
                    let idf = ((n - df + 0.5) / (df + 0.5) + 1.0).ln();
                    let numerator = tf * (k1 + 1.0);
                    let denominator = tf + k1 * (1.0 - b + b * dl / avgdl);
                    idf * numerator / denominator
                }).sum::<f32>()
            })
            .collect()
    })
}

// 3. Levenshtein distance ───────────────────────────────────────
#[pyfunction]
fn levenshtein(a: &str, b: &str) -> usize {
    let a: Vec<char> = a.chars().collect();
    let b: Vec<char> = b.chars().collect();
    let (m, n) = (a.len(), b.len());
    let mut dp = vec![vec![0usize; n + 1]; m + 1];
    for i in 0..=m { dp[i][0] = i; }
    for j in 0..=n { dp[0][j] = j; }
    for i in 1..=m {
        for j in 1..=n {
            dp[i][j] = if a[i-1] == b[j-1] { dp[i-1][j-1] }
                       else { 1 + dp[i-1][j].min(dp[i][j-1]).min(dp[i-1][j-1]) };
        }
    }
    dp[m][n]
}

#[pymodule]
fn fast_nlp(_py: Python, m: &PyModule) -> PyResult<()> {
    m.add_function(wrap_pyfunction!(fast_tokenize, m)?)?;
    m.add_function(wrap_pyfunction!(bm25_scores, m)?)?;
    m.add_function(wrap_pyfunction!(levenshtein, m)?)?;
    Ok(())
}
</code></pre>
  `,
  resources: [
    { title: "PyO3 User Guide", url: "https://pyo3.rs/", type: "official" },
    { title: "BM25 Algorithm Explained", url: "https://en.wikipedia.org/wiki/Okapi_BM25", type: "article" },
    { title: "Rayon — Data Parallelism in Rust", url: "https://docs.rs/rayon/", type: "official" },
    { title: "Levenshtein Distance Tutorial", url: "https://en.wikipedia.org/wiki/Levenshtein_distance", type: "article" }
  ],
  exercises: [
    { title: "Fuzzy String Matching API", description: "Expose a fuzzy_find(query, candidates, threshold) function that returns all candidates within Levenshtein distance threshold of the query. Parallelize over candidates with Rayon. Return sorted by distance.", hint: "Use par_iter().filter_map() to compute distances and filter below threshold." },
    { title: "Compare with rapidfuzz", description: "Install rapidfuzz (Python BM25/Levenshtein library). Benchmark your Rust implementation vs rapidfuzz on 1M string pair comparisons. Analyze: is Rust always faster? What's the overhead of crossing the Python-Rust boundary?", hint: "The FFI boundary has overhead — for small inputs, it may dominate. Batch your calls!" }
  ],
  aiCode: `
<pre><code class="language-rust">// AI-generated: Trie for fast prefix search
use pyo3::prelude::*;
use std::collections::HashMap;

#[pyclass]
struct Trie {
    children: HashMap<char, Box<Trie>>,
    is_end: bool,
    value: Option<u32>,
}

#[pymethods]
impl Trie {
    #[new]
    fn new() -> Self {
        Self { children: HashMap::new(), is_end: false, value: None }
    }

    fn insert(&mut self, word: &str, value: u32) {
        let mut node = self;
        for c in word.chars() {
            node = node.children.entry(c).or_insert_with(|| Box::new(Trie::new()));
        }
        node.is_end = true;
        node.value = Some(value);
    }

    fn search(&self, word: &str) -> Option<u32> {
        let mut node = self;
        for c in word.chars() {
            node = node.children.get(&c)?;
        }
        if node.is_end { node.value } else { None }
    }

    fn starts_with(&self, prefix: &str) -> bool {
        let mut node = self;
        for c in prefix.chars() {
            match node.children.get(&c) {
                Some(n) => node = n,
                None => return false,
            }
        }
        true
    }
}
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Trie:</strong>
  <ol>
    <li>The children use Box<Trie> — why Box? What happens to memory without it? (Recursive struct sizes)</li>
    <li>The Trie is not thread-safe (no Arc/Mutex). How would you make it concurrently readable?</li>
    <li>For a vocabulary of 50,000 tokens, how much memory does this Trie use? Compare to a HashMap.</li>
    <li>What's the time complexity of search()? Of starts_with()? How does this compare to HashMap.get()?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "When is a Rust PyO3 extension NOT worth the extra complexity?",
    options: [
      "Never — Rust is always faster than Python",
      "When the bottleneck is I/O (network, disk) rather than CPU computation, when NumPy already vectorizes the operation efficiently, or when the Python code is called infrequently",
      "When the Python code uses async/await",
      "When the Python code has more than 100 lines"
    ],
    answer: 1,
    explanation: "The FFI boundary has overhead (~microseconds). For small, frequent calls, this overhead dominates. NumPy already calls BLAS/LAPACK in C — Rust won't beat it. Network-bound operations (HTTP requests, DB queries) are I/O limited, not CPU. The sweet spot for Rust extensions: batch processing, custom algorithms not in NumPy, and CPU-bound loops that Python can't vectorize."
  }]
};
