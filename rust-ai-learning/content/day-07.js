// ═══════════════════════════════════════════════════════════════
// DAY 7 — Restructured Lesson
// Phase 1, Week 2
// ═══════════════════════════════════════════════════════════════

export default {
  day: 7,
  date: "2026-06-16",
  phase: 1,
  week: 2,
  weekday: "Monday",
  type: "lesson",
  title: "Rust Iterators, Closures & Functional Patterns",
  shortTitle: "Iterators & Closures",
  description: "Harness zero-cost iterator abstractions and functional programming patterns in Rust.",
  topics: ["iterators", "closures", "map", "filter", "fold", "lazy-evaluation", "chain"],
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
<h3>Iterators — Zero-Cost Abstractions</h3>
<p>Rust iterators are lazy — they only compute values when consumed. This means chaining <code>.map().filter().fold()</code> compiles to the same code as a hand-written loop.</p>

<pre><code class="language-rust">fn main() {
    let numbers = vec![1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

    // Chain of iterator adapters — compiled into a single loop!
    let result: Vec&lt;i32&gt; = numbers.iter()
        .filter(|&&x| x % 2 == 0)    // keep evens
        .map(|&x| x * x)              // square them
        .collect();                    // consume into Vec
    // [4, 16, 36, 64, 100]

    // fold — like reduce, general accumulation
    let sum: i32 = numbers.iter().fold(0, |acc, &x| acc + x);

    // sum(), product(), min(), max() — specialized folds
    let product: i32 = numbers.iter().product();

    // enumerate — get index alongside value
    for (i, &n) in numbers.iter().enumerate() {
        println!("{}: {}", i, n);
    }

    // zip — combine two iterators
    let a = vec![1, 2, 3];
    let b = vec!["one", "two", "three"];
    let zipped: Vec&lt;_&gt; = a.iter().zip(b.iter()).collect();
    // [(1, "one"), (2, "two"), (3, "three")]

    // flat_map — map then flatten
    let words = vec!["hello world", "rust rocks"];
    let letters: Vec&lt;_&gt; = words.iter()
        .flat_map(|s| s.chars())
        .collect();

    // take, skip, take_while, skip_while
    let first_three: Vec&lt;_&gt; = numbers.iter().take(3).collect();
    let after_three: Vec&lt;_&gt; = numbers.iter().skip(3).collect();

    // any, all — short-circuit predicates
    let has_even = numbers.iter().any(|&x| x % 2 == 0);  // true
    let all_positive = numbers.iter().all(|&x| x > 0);    // true

    // find, position
    let first_even = numbers.iter().find(|&&x| x % 2 == 0);  // Some(2)
    let pos = numbers.iter().position(|&x| x == 5);           // Some(4)
}
</code></pre>

<h3>Closures — Capturing the Environment</h3>
<pre><code class="language-rust">fn main() {
    let x = 5;

    // FnOnce — takes ownership (can call once)
    let consume = move || println!("x = {}", x);
    consume();

    // Fn — borrows immutably (can call many times)
    let add_x = |n| n + x;
    println!("{}", add_x(3));  // 8

    // FnMut — borrows mutably
    let mut count = 0;
    let mut counter = || { count += 1; count };
    println!("{}", counter()); // 1
    println!("{}", counter()); // 2

    // Higher-order functions — functions that take closures
    fn apply&lt;F: Fn(i32) -> i32&gt;(f: F, n: i32) -> i32 { f(n) }
    println!("{}", apply(|x| x * 2, 21)); // 42

    // Returning closures — must box them
    fn make_adder(x: i32) -> Box&lt;dyn Fn(i32) -> i32&gt; {
        Box::new(move |n| n + x)
    }
    let add5 = make_adder(5);
    println!("{}", add5(10)); // 15
}
</code></pre>
`,

  resources: [
    { title: "The Rust Book", url: "https://doc.rust-lang.org/book/", type: "official" },
    { title: "Rust by Example", url: "https://doc.rust-lang.org/rust-by-example/", type: "official" },
    { title: "docs.rs — Rust Crate Documentation", url: "https://docs.rs/", type: "official" },
    { title: "Rustlings Exercises", url: "https://github.com/rust-lang/rustlings", type: "tool" },
    { title: "Jon Gjengset YouTube Channel", url: "https://www.youtube.com/@jonhoo", type: "video" },
    { title: "This Week in Rust", url: "https://this-week-in-rust.org/", type: "article" },
    { title: "std::iter Module Documentation", url: "https://doc.rust-lang.org/std/iter/index.html", type: "official" },
    { title: "std::iter::Iterator Trait Documentation", url: "https://doc.rust-lang.org/std/iter/trait.Iterator.html", type: "official" },
    { title: "Rust by Example — Closures", url: "https://doc.rust-lang.org/rust-by-example/fn/closures.html", type: "official" },
    { title: "Rust by Example — Iterators", url: "https://doc.rust-lang.org/rust-by-example/trait/iter.html", type: "official" }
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
