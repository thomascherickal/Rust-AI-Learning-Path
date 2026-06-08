// ═══════════════════════════════════════════════════════════════
// DAY 8 — Rust Concurrency: Threads, Arc, Mutex & Channels
// Date: Wednesday, 2026-06-17 | Phase 1, Week 2
// ═══════════════════════════════════════════════════════════════

export default {
  day: 8,
  date: "2026-06-17",
  phase: 1,
  week: 2,
  weekday: "Wednesday",
  type: "lesson",
  title: "Rust Concurrency: Threads, Arc, Mutex & Channels",
  shortTitle: "Fearless Concurrency",
  description: "Write fearless concurrent programs — Rust's type system prevents data races at compile time.",
  topics: ["threads", "arc", "mutex", "channels", "send", "sync", "fearless-concurrency", "rayon"],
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
<h3>Fearless Concurrency</h3>
<p>Rust's ownership system makes data races <strong>impossible</strong> in safe code. The compiler enforces thread safety through the <code>Send</code> and <code>Sync</code> traits.</p>

<pre><code class="language-rust">use std::thread;
use std::sync::{Arc, Mutex};
use std::sync::mpsc;

// Basic threads
fn basic_threads() {
    let handle = thread::spawn(|| {
        println!("Hello from thread!");
        42
    });
    let result = handle.join().unwrap(); // Wait for thread, get return value
    println!("Thread returned: {}", result);
}

// Arc — Atomic Reference Count for shared ownership across threads
fn shared_data() {
    let data = Arc::new(vec![1, 2, 3, 4, 5]);
    let mut handles = vec![];

    for i in 0..5 {
        let data_clone = Arc::clone(&data);
        let handle = thread::spawn(move || {
            println!("Thread {}: data[{}] = {}", i, i, data_clone[i]);
        });
        handles.push(handle);
    }
    for h in handles { h.join().unwrap(); }
}

// Mutex — mutual exclusion for mutable shared data
fn shared_mutable() {
    let counter = Arc::new(Mutex::new(0));
    let mut handles = vec![];

    for _ in 0..10 {
        let counter = Arc::clone(&counter);
        let h = thread::spawn(move || {
            let mut num = counter.lock().unwrap(); // blocks until lock acquired
            *num += 1;
        }); // lock released when num goes out of scope!
        handles.push(h);
    }
    for h in handles { h.join().unwrap(); }
    println!("Final count: {}", *counter.lock().unwrap()); // 10
}

// Channels — message passing between threads
fn channels() {
    let (tx, rx) = mpsc::channel();

    // Multiple producer, single consumer
    let tx2 = tx.clone();
    thread::spawn(move || { tx.send("hello from thread 1").unwrap(); });
    thread::spawn(move || { tx2.send("hello from thread 2").unwrap(); });

    for msg in rx { // rx.iter() blocks until all tx are dropped
        println!("Received: {}", msg);
    }
}

fn main() {
    basic_threads();
    shared_data();
    shared_mutable();
    channels();
}
</code></pre>

<h3>Rayon — Data Parallelism Made Easy</h3>
<pre><code class="language-rust">use rayon::prelude::*;

fn parallel_processing() {
    let numbers: Vec&lt;i64&gt; = (1..=1_000_000).collect();

    // par_iter() — parallel iterator, automatically splits work across CPU cores
    let sum: i64 = numbers.par_iter().sum();
    let squares: Vec&lt;i64&gt; = numbers.par_iter().map(|&x| x * x).collect();

    println!("Sum: {}", sum);
    println!("First 5 squares: {:?}", &squares[..5]);
}
</code></pre>
`,

  resources: [
    { title: "The Rust Book", url: "https://doc.rust-lang.org/book/", type: "official" },
    { title: "Rust by Example", url: "https://doc.rust-lang.org/rust-by-example/", type: "official" },
    { title: "docs.rs — Rust Crate Documentation", url: "https://docs.rs/", type: "official" },
    { title: "Rustlings Exercises", url: "https://github.com/rust-lang/rustlings", type: "tool" },
    { title: "Jon Gjengset YouTube Channel", url: "https://www.youtube.com/@jonhoo", type: "video" },
    { title: "This Week in Rust", url: "https://this-week-in-rust.org/", type: "article" }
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
