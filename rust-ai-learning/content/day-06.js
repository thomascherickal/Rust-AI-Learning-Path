// ═══════════════════════════════════════════════════════════════
// DAY 6 — Restructured Lesson
// Phase 1, Week 2
// ═══════════════════════════════════════════════════════════════

export default {
  day: 6,
  date: "2026-06-15",
  phase: 1,
  week: 2,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 3: Robust Error Handling System",
  shortTitle: "Error Handling",
  description: "Build production-grade error handling using thiserror and anyhow — the two essential error crates in the Rust ecosystem.",
  topics: ["thiserror", "anyhow", "custom-errors", "error-propagation", "result-chains", "error-context"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["rust"],

  objectives: [
    "Use thiserror to define strongly-typed custom error enums",
    "Use anyhow for application-level error handling with context",
    "Understand when to use each: thiserror for libraries, anyhow for applications",
    "Chain errors with context using .context() and .with_context()",
    "Implement proper error conversion with From impls",
    "Handle errors at boundaries between libraries and applications"
  ],

  theory: `
<h3>Rust's Two Error Handling Philosophies</h3>
<p>Rust has two dominant approaches to error handling, each for different contexts:</p>

<table class="comparison-table">
  <tr><th>Crate</th><th>Use For</th><th>Key Feature</th></tr>
  <tr class="highlight"><td>thiserror</td><td>Libraries & reusable code</td><td>Strongly-typed errors — callers can match on specific variants</td></tr>
  <tr><td>anyhow</td><td>Application code & binaries</td><td>Any error boxed into one type — easy ? chaining, context</td></tr>
</table>

<h3>thiserror — Typed Error Enums</h3>

<pre><code class="language-rust">use thiserror::Error;

// thiserror derives std::error::Error and Display automatically
#[derive(Error, Debug)]
pub enum AppError {
    // #[error(...)] defines the Display message
    #[error("IO error: {0}")]
    Io(#[from] std::io::Error),   // #[from] auto-implements From&lt;io::Error&gt;

    #[error("JSON parse error: {0}")]
    Json(#[from] serde_json::Error),

    #[error("User not found: {id}")]
    UserNotFound { id: u32 },

    #[error("Authentication failed: {reason}")]
    AuthFailed { reason: String },

    #[error("Rate limit exceeded — retry after {seconds}s")]
    RateLimit { seconds: u64 },

    #[error("Database error: {source}")]
    Database {
        #[source]  // Makes this the "source" in error chains
        source: Box&lt;dyn std::error::Error + Send + Sync&gt;,
        query: String,
    },
}

// Callers can match on specific variants:
fn handle_error(err: &AppError) {
    match err {
        AppError::UserNotFound { id } => println!("User {} not in DB", id),
        AppError::RateLimit { seconds } => println!("Wait {}s", seconds),
        AppError::Io(e) => eprintln!("IO problem: {}", e),
        other => eprintln!("Other error: {}", other),
    }
}</code></pre>

<h3>anyhow — Application Error Handling</h3>

<pre><code class="language-rust">use anyhow::{Context, Result, bail, ensure};

// anyhow::Result is shorthand for Result&lt;T, anyhow::Error&gt;
fn read_config(path: &str) -> Result&lt;Config&gt; {
    // .context() adds a message to any error
    let text = std::fs::read_to_string(path)
        .with_context(|| format!("Failed to read config from '{}'", path))?;

    // ensure! is like assert! but returns Err instead of panicking
    ensure!(!text.is_empty(), "Config file '{}' is empty", path);

    let config: Config = serde_json::from_str(&text)
        .context("Config file is not valid JSON")?;

    // bail! returns early with an error
    if config.version < 2 {
        bail!("Config version {} is too old — minimum version 2 required", config.version);
    }

    Ok(config)
}

#[derive(serde::Deserialize)]
struct Config { version: u32, db_url: String }

// Error chain display — anyhow shows the full chain:
// "Failed to read config from 'app.json': No such file or directory (os error 2)"
fn main() {
    match read_config("app.json") {
        Ok(cfg) => println!("Config loaded! DB: {}", cfg.db_url),
        Err(e) => {
            eprintln!("Error: {}", e);          // First error in chain
            eprintln!("Caused by: {:?}", e);    // Full debug chain
        }
    }
}</code></pre>

<h3>Error Propagation Patterns</h3>

<pre><code class="language-rust">use anyhow::{Context, Result};

// Pattern 1: ? operator — most common
fn load_user(id: u32) -> Result&lt;User&gt; {
    let data = fetch_from_db(id).context("DB fetch failed")?;
    let user = parse_user(data).context("User parse failed")?;
    Ok(user)
}

// Pattern 2: map_err — transform error type
fn parse_port(s: &str) -> Result&lt;u16, AppError&gt; {
    s.parse::&lt;u16&gt;().map_err(|_| AppError::InvalidPort(s.to_string()))
}

// Pattern 3: ok_or / ok_or_else — Option to Result
fn find_user(id: u32) -> Result&lt;User&gt; {
    db::lookup(id)
        .ok_or_else(|| anyhow::anyhow!("User {} not found in database", id))
}

// Pattern 4: Multiple error types with anyhow
async fn complex_operation() -> Result&lt;()&gt; {
    let config = read_config("app.json").context("Loading config")?;
    let conn = connect_db(&config.db_url).await.context("Connecting to DB")?;
    let user = fetch_user(&conn, 1).await.context("Fetching user 1")?;
    send_email(&user).await.context("Sending welcome email")?;
    Ok(())
}</code></pre>
  `,

  project: {
    icon: "🛡️",
    num: 3,
    title: "Robust Error Handling System",
    requirements: [
      "Define a custom AppError enum using thiserror with at least 5 variants",
      "At least 2 variants with #[from] for automatic error conversion",
      "A library module (lib.rs) that returns AppError, and a binary (main.rs) that uses anyhow",
      "Error context chains with .context() for all ? operations",
      "A function that demonstrates error propagation across 3+ levels",
      "Proper use of bail!, ensure!, and ok_or_else!"
    ],
    deliverables: [
      "src/lib.rs with typed AppError enum using thiserror",
      "src/main.rs that calls library functions and handles errors with anyhow",
      "Demonstration of error chain display (the full context chain printed)",
      "Unit tests that verify specific error variants are returned",
      "README.md explaining the error handling strategy"
    ],
    steps: [
      "Create a new library crate: `cargo new --lib error-handling`",
      "Add thiserror and anyhow to Cargo.toml",
      "Define AppError enum in lib.rs with 5+ variants using thiserror",
      "Write 3 library functions that return Result<T, AppError>",
      "Create examples/demo.rs that calls them and adds context with anyhow",
      "Run and observe the full error chain output",
      "Write tests that verify error propagation and error types"
    ]
  },

  resources: [
    { title: "thiserror Documentation", url: "https://docs.rs/thiserror/latest/thiserror/", type: "official" },
    { title: "anyhow Documentation", url: "https://docs.rs/anyhow/latest/anyhow/", type: "official" },
    { title: "thiserror GitHub Repository", url: "https://github.com/dtolnay/thiserror", type: "tool" },
    { title: "anyhow GitHub Repository", url: "https://github.com/dtolnay/anyhow", type: "tool" },
    { title: "Rust Blog — Returning Error Results from main", url: "https://blog.rust-lang.org/2024/05/05/returning-error-results-from-main.html", type: "article" },
    { title: "Nick Cameron — Error Handling in Rust", url: "https://nrc.github.io/error-docs/intro.html", type: "article" },
    { title: "The Rust Book — Error Handling Chapter", url: "https://doc.rust-lang.org/book/ch09-00-error-handling.html", type: "official" },
    { title: "Rust by Example — Error Handling", url: "https://doc.rust-lang.org/rust-by-example/error.html", type: "official" },
    { title: "std::error::Error Trait Documentation", url: "https://doc.rust-lang.org/std/error/trait.Error.html", type: "official" },
    { title: "Jon Gjengset YouTube Channel", url: "https://www.youtube.com/@jonhoo", type: "video" },
  ],

  aiCode: `
<pre><code class="language-rust">// AI-generated: error conversion patterns
use std::fmt;

#[derive(Debug)]
enum MyError {
    Io(std::io::Error),
    Parse(std::num::ParseIntError),
    Custom(String),
}

impl fmt::Display for MyError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            MyError::Io(e) => write!(f, "IO error: {}", e),
            MyError::Parse(e) => write!(f, "Parse error: {}", e),
            MyError::Custom(msg) => write!(f, "Error: {}", msg),
        }
    }
}

impl std::error::Error for MyError {
    fn source(&self) -> Option&lt;&(dyn std::error::Error + 'static)&gt; {
        match self {
            MyError::Io(e) => Some(e),
            MyError::Parse(e) => Some(e),
            MyError::Custom(_) => None,
        }
    }
}

impl From&lt;std::io::Error&gt; for MyError {
    fn from(e: std::io::Error) -> Self { MyError::Io(e) }
}
</code></pre>
<div class="info-box note">
  <strong>🤖 Analysis:</strong> This is what thiserror generates automatically. Compare line counts: this is ~30 lines; thiserror replaces it with 6 lines. What other boilerplate would thiserror handle here?
</div>
  `,

  exercises: [
    {
      title: "Build a Config Loader with Full Error Handling",
      description: "Create a config loader that: (1) reads a TOML/JSON file, (2) validates required fields, (3) checks version compatibility. Define a ConfigError enum with thiserror for all failure cases. Return anyhow::Result from main() with context on each step.",
      hint: "Use the `toml` crate for parsing: `config: Config = toml::from_str(&text)?;`"
    },
    {
      title: "Error Recovery Pattern",
      description: "Write a function that tries to parse a number from 3 different sources (environment variable, config file, hardcoded default) in order, using each as fallback if the previous fails. Log each failure with proper context but don't propagate until all fallbacks fail.",
      hint: "Use `.ok()` to convert Result<T,E> to Option<T>, then `or_else()` to chain fallbacks."
    }
  ],

  quiz: [
    {
      question: "When should you use thiserror vs anyhow?",
      options: [
        "thiserror for all code, anyhow is deprecated",
        "anyhow for all code — it's always simpler",
        "thiserror for libraries (callers need to match errors), anyhow for applications (just propagate and log)",
        "thiserror is faster, anyhow is easier — choose based on performance needs"
      ],
      answer: 2,
      explanation: "Libraries should use thiserror to give callers strongly-typed errors they can match on. Applications (binaries) can use anyhow because they typically just propagate errors to the user — they don't need to distinguish error types programmatically. Using anyhow in a library is an anti-pattern."
    }
  ]
};
