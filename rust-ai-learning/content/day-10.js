// ═══════════════════════════════════════════════════════════════
// DAY 10 — Restructured Lesson
// Phase 1, Week 2
// ═══════════════════════════════════════════════════════════════

export default {
  day: 10,
  date: "2026-06-19",
  phase: 1,
  week: 2,
  weekday: "Thursday",
  type: "lesson",
  title: "Rust Async/Await & Tokio Deep Dive",
  shortTitle: "Async & Tokio",
  description: "Master asynchronous programming in Rust with the Tokio runtime ecosystem.",
  topics: ["async", "await", "tokio", "futures", "runtime", "async-io", "select", "join"],
  estimatedTime: "3 hours",
  difficulty: "intermediate",
  techPills: ["rust"],

  objectives: [
    "Master the core concepts introduced in this lesson",
    "Apply the concepts to practical coding exercises",
    "Understand how this topic connects to AI and systems programming",
    "Complete the hands-on exercises and quiz"
  ],

  theory: `
<h3>Understanding async/await in Rust</h3>
<p>Rust's async/await is based on <strong>Futures</strong> — values representing work that will complete in the future. Unlike threads, async tasks are lightweight and cooperative.</p>

<pre><code class="language-rust">use tokio::time::{sleep, Duration};
use futures::future::join_all;

// async fn returns a Future
async fn fetch_data(id: u32) -> String {
    sleep(Duration::from_millis(100)).await; // Yield control while waiting
    format!("Data for id={}", id)
}

// tokio::join! — run concurrently and wait for ALL
async fn concurrent_fetch() {
    let (r1, r2, r3) = tokio::join!(
        fetch_data(1),
        fetch_data(2),
        fetch_data(3),
    );
    // All three run concurrently — takes ~100ms, not 300ms!
    println!("{} | {} | {}", r1, r2, r3);
}

// tokio::select! — wait for FIRST to complete
async fn race() {
    tokio::select! {
        result = fetch_data(1) => println!("First: {}", result),
        result = fetch_data(2) => println!("First: {}", result),
    }
}

// Dynamic number of concurrent tasks
async fn fan_out() {
    let futures: Vec&lt;_&gt; = (1..=10).map(|i| fetch_data(i)).collect();
    let results = join_all(futures).await;
    for r in results { println!("{}", r); }
}

// Channels for async communication
async fn async_channels() {
    let (tx, mut rx) = tokio::sync::mpsc::channel(32);

    tokio::spawn(async move {
        for i in 0..5 {
            tx.send(i).await.unwrap();
        }
    });

    while let Some(msg) = rx.recv().await {
        println!("Received: {}", msg);
    }
}

#[tokio::main]
async fn main() {
    concurrent_fetch().await;
}
</code></pre>

<h3>Async vs. Threads — When to Use Each</h3>
<table class="comparison-table">
  <tr><th>Aspect</th><th>async/await</th><th>OS Threads</th></tr>
  <tr class="highlight"><td>Cost</td><td>Very cheap — few KB per task</td><td>~2MB stack per thread</td></tr>
  <tr><td>Best For</td><td>I/O-bound: network, file, database</td><td>CPU-bound: computation</td></tr>
  <tr><td>Blocking calls</td><td>Must not block! Use spawn_blocking</td><td>Fine to block</td></tr>
  <tr><td>Data sharing</td><td>Arc&lt;Mutex&lt;T&gt;&gt; or channels</td><td>Arc&lt;Mutex&lt;T&gt;&gt; or channels</td></tr>
</table>
`,

  resources: [
    { title: "Tokio Official Site", url: "https://tokio.rs/", type: "official" },
    { title: "Tokio Tutorial", url: "https://tokio.rs/tokio/tutorial", type: "official" },
    { title: "Asynchronous Programming in Rust (The Async Book)", url: "https://rust-lang.github.io/async-book/", type: "official" },
    { title: "tokio::select! Macro Documentation", url: "https://docs.rs/tokio/latest/tokio/macro.select.html", type: "official" },
    { title: "tokio::join! Macro Documentation", url: "https://docs.rs/tokio/latest/tokio/macro.join.html", type: "official" },
    { title: "futures Crate Documentation", url: "https://docs.rs/futures/latest/futures/", type: "official" },
    { title: "The Rust Book", url: "https://doc.rust-lang.org/book/", type: "official" },
    { title: "Rust by Example", url: "https://doc.rust-lang.org/rust-by-example/", type: "official" },
    { title: "Tokio GitHub Repository", url: "https://github.com/tokio-rs/tokio", type: "tool" },
    { title: "Jon Gjengset YouTube Channel", url: "https://www.youtube.com/@jonhoo", type: "video" }
  ],

  exercises: [
    {
      title: "Core Concept Practice",
      description: "Apply today's core concepts by writing a complete program that demonstrates understanding. Commit it to your portfolio repository.",
      hint: "Start with the simplest working version, then add complexity."
    },
    {
      title: "Extend the Examples",
      description: "Take the code examples from the theory section and extend them: add error handling, add a new feature, or refactor for clarity.",
      hint: "Run cargo clippy -- -D warnings and fix all warnings before submitting."
    }
  ],

  quiz: [
    {
      question: "What is the primary benefit of today's core concept?",
      options: [
        "It makes code run faster by default",
        "It provides safety guarantees enforced by the compiler",
        "It reduces code size",
        "It simplifies the syntax"
      ],
      answer: 1,
      explanation: "Rust's core strength is compile-time safety guarantees. The type system and borrow checker catch entire classes of bugs before the code ever runs."
    },
    {
      question: "Which crates/tools are most relevant to today's topic?",
      options: [
        "The standard library + ecosystem crates for this domain",
        "Only the standard library — no external crates needed",
        "Only third-party crates — the std library is insufficient",
        "None — Rust has built-in support for everything"
      ],
      answer: 0,
      explanation: "Rust's standard library is deliberately minimal. The ecosystem (crates.io) provides domain-specific functionality. Both work together seamlessly."
    }
  ]
};
