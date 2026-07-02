// ═══════════════════════════════════════════════════════════════
// DAY 5 — Restructured Lesson
// Phase 1, Week 1
// ═══════════════════════════════════════════════════════════════

export default {
  day: 5,
  date: "2026-06-12",
  phase: 1,
  week: 1,
  weekday: "Thursday",
  type: "lesson",
  title: "Rust Traits, Generics & Trait Objects",
  shortTitle: "Traits & Generics",
  description: "Master Rust's polymorphism mechanisms — zero-cost static dispatch through generics, and dynamic dispatch through trait objects.",
  topics: ["traits", "generics", "trait-objects", "dynamic-dispatch", "monomorphization", "where-clauses"],
  estimatedTime: "3 hours",
  difficulty: "intermediate",
  techPills: ["rust"],

  objectives: [
    "Define and implement traits for shared behavior across types",
    "Write generic functions and structs with trait bounds",
    "Understand the difference between static dispatch (generics) and dynamic dispatch (dyn Trait)",
    "Know when to use generics vs trait objects and the performance tradeoffs",
    "Implement standard library traits: Display, Debug, Iterator, From/Into",
    "Use `where` clauses for complex trait bounds"
  ],

  theory: `
<h3>Traits — Shared Behavior Contracts</h3>
<p>Traits define behavior that types must implement. They're similar to interfaces in Java or protocols in Swift, but more powerful:</p>

<pre><code class="language-rust">// Define a trait
trait Summarize {
    // Required method — must be implemented
    fn summary(&self) -> String;

    // Default method — can be overridden
    fn preview(&self) -> String {
        format!("{}...", &self.summary()[..50.min(self.summary().len())])
    }
}

struct Article {
    title: String,
    author: String,
    content: String,
}

struct Tweet {
    username: String,
    content: String,
}

impl Summarize for Article {
    fn summary(&self) -> String {
        format!("{}, by {} — {}", self.title, self.author, &self.content[..100.min(self.content.len())])
    }
}

impl Summarize for Tweet {
    fn summary(&self) -> String {
        format!("{}: {}", self.username, self.content)
    }
    // Uses default preview() implementation
}

fn notify(item: &impl Summarize) {
    println!("Breaking: {}", item.summary());
}</code></pre>

<h3>Generics — Zero-Cost Static Dispatch</h3>
<p>Generics allow writing code that works with multiple types. Rust <strong>monomorphizes</strong> generics — at compile time, a separate version is generated for each concrete type used. This means <strong>zero runtime overhead</strong>:</p>

<pre><code class="language-rust">// Generic function — T must implement PartialOrd + Display
fn largest&lt;T: PartialOrd + std::fmt::Display&gt;(list: &[T]) -> &T {
    let mut largest = &list[0];
    for item in list.iter() {
        if item > largest {
            largest = item;
        }
    }
    println!("Largest: {}", largest);
    largest
}

// Where clause for cleaner syntax with complex bounds
fn compare_and_display&lt;T, U&gt;(t: &T, u: &U)
where
    T: std::fmt::Display + PartialOrd,
    U: std::fmt::Display + PartialOrd + Clone,
{
    println!("Comparing {} and {}", t, u);
}

// Generic struct
#[derive(Debug)]
struct Pair&lt;T&gt; {
    first: T,
    second: T,
}

impl&lt;T: std::fmt::Display + PartialOrd&gt; Pair&lt;T&gt; {
    fn new(first: T, second: T) -> Self { Pair { first, second } }

    fn cmp_display(&self) {
        if self.first >= self.second {
            println!("First is larger: {}", self.first);
        } else {
            println!("Second is larger: {}", self.second);
        }
    }
}

fn main() {
    let numbers = vec![34, 50, 25, 100, 65];
    largest(&numbers);

    let pair = Pair::new("hello", "world");
    pair.cmp_display();
}</code></pre>

<h3>Trait Objects — Dynamic Dispatch</h3>
<p>Sometimes you need a collection of different types that share a trait. This requires <strong>trait objects</strong> (<code>dyn Trait</code>) — the type is erased at compile time and dispatched at runtime via a vtable:</p>

<pre><code class="language-rust">trait Draw {
    fn draw(&self);
    fn area(&self) -> f64;
}

struct Circle { radius: f64 }
struct Rectangle { width: f64, height: f64 }

impl Draw for Circle {
    fn draw(&self) { println!("Drawing circle r={}", self.radius); }
    fn area(&self) -> f64 { std::f64::consts::PI * self.radius * self.radius }
}

impl Draw for Rectangle {
    fn draw(&self) { println!("Drawing rectangle {}x{}", self.width, self.height); }
    fn area(&self) -> f64 { self.width * self.height }
}

// Screen holds a Vec of trait objects — types are erased!
struct Screen {
    components: Vec&lt;Box&lt;dyn Draw&gt;&gt;,  // Box&lt;dyn Trait&gt; = heap-allocated trait object
}

impl Screen {
    fn render(&self) {
        for component in &self.components {
            component.draw();
            println!("  Area: {:.2}", component.area());
        }
    }
}

fn main() {
    let screen = Screen {
        components: vec![
            Box::new(Circle { radius: 5.0 }),
            Box::new(Rectangle { width: 10.0, height: 3.0 }),
            Box::new(Circle { radius: 2.0 }),
        ],
    };
    screen.render();
}</code></pre>

<h3>Static vs. Dynamic Dispatch — When to Use Which</h3>

<table class="comparison-table">
  <tr><th>Aspect</th><th>Generics (impl Trait / &lt;T: Trait&gt;)</th><th>Trait Objects (dyn Trait)</th></tr>
  <tr><td>Dispatch</td><td>Static — resolved at compile time</td><td>Dynamic — vtable lookup at runtime</td></tr>
  <tr class="highlight"><td>Performance</td><td>✅ Zero cost — function inlined</td><td>❌ Small overhead — pointer indirection</td></tr>
  <tr><td>Binary size</td><td>Larger — one copy per type</td><td>Smaller — single code path</td></tr>
  <tr><td>Heterogeneous collections</td><td>❌ All same type in a Vec</td><td>✅ Different types in same Vec</td></tr>
  <tr><td>Return different types</td><td>❌ Must return one concrete type</td><td>✅ Box&lt;dyn Trait&gt; can be any implementor</td></tr>
  <tr><td>Object safety</td><td>No restriction</td><td>Trait must be "object-safe" (no generic methods)</td></tr>
</table>

<h3>Implementing Standard Library Traits</h3>
<pre><code class="language-rust">use std::fmt;

struct Matrix {
    data: [[f64; 2]; 2],
}

// Display trait — for user-facing formatting (println!("{}", m))
impl fmt::Display for Matrix {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "[[{:.2}, {:.2}], [{:.2}, {:.2}]]",
            self.data[0][0], self.data[0][1],
            self.data[1][0], self.data[1][1])
    }
}

// From trait — conversion without failure
impl From&lt;[[f64; 2]; 2]&gt; for Matrix {
    fn from(data: [[f64; 2]; 2]) -> Self { Matrix { data } }
}

// Add trait — operator overloading for +
impl std::ops::Add for Matrix {
    type Output = Matrix;
    fn add(self, rhs: Matrix) -> Matrix {
        Matrix {
            data: [
                [self.data[0][0] + rhs.data[0][0], self.data[0][1] + rhs.data[0][1]],
                [self.data[1][0] + rhs.data[1][0], self.data[1][1] + rhs.data[1][1]],
            ]
        }
    }
}

fn main() {
    let m1 = Matrix::from([[1.0, 2.0], [3.0, 4.0]]);
    let m2 = Matrix::from([[5.0, 6.0], [7.0, 8.0]]);
    let sum = m1 + m2;
    println!("{}", sum); // [[6.00, 8.00], [10.00, 12.00]]

    // Into is automatically implemented when From is implemented!
    let m3: Matrix = [[1.0, 0.0], [0.0, 1.0]].into();
}</code></pre>

<h3>The Iterator Trait — Extremely Powerful</h3>
<pre><code class="language-rust">struct Counter {
    count: u32,
    max: u32,
}

impl Counter {
    fn new(max: u32) -> Self { Counter { count: 0, max } }
}

// Implement Iterator — only need to define next()
impl Iterator for Counter {
    type Item = u32;

    fn next(&mut self) -> Option&lt;Self::Item&gt; {
        if self.count &lt; self.max {
            self.count += 1;
            Some(self.count)
        } else {
            None
        }
    }
    // ALL other iterator methods (map, filter, fold, zip, etc.)
    // are automatically available for free!
}

fn main() {
    let sum: u32 = Counter::new(5)
        .zip(Counter::new(5).skip(1))
        .map(|(a, b)| a * b)
        .filter(|x| x % 3 == 0)
        .sum();
    println!("Sum: {}", sum);  // 6
}</code></pre>
  `,

  aiCode: `
<p>An AI assistant wrote this generic data processing pipeline. Analyze the trait usage patterns:</p>

<pre><code class="language-rust">use std::fmt;

trait Processor: fmt::Debug {
    type Input;
    type Output;
    fn process(&self, input: Self::Input) -> Self::Output;
    fn name(&self) -> &str;
}

#[derive(Debug)]
struct Uppercase;

#[derive(Debug)]
struct Trim;

#[derive(Debug)]
struct WordCount;

impl Processor for Uppercase {
    type Input = String;
    type Output = String;
    fn process(&self, input: String) -> String { input.to_uppercase() }
    fn name(&self) -> &str { "uppercase" }
}

impl Processor for Trim {
    type Input = String;
    type Output = String;
    fn process(&self, input: String) -> String { input.trim().to_string() }
    fn name(&self) -> &str { "trim" }
}

impl Processor for WordCount {
    type Input = String;
    type Output = usize;
    fn process(&self, input: String) -> usize { input.split_whitespace().count() }
    fn name(&self) -> &str { "word-count" }
}
</code></pre>

<div class="info-box note">
  <strong>🤖 AI Code Analysis:</strong>
  <ol>
    <li>What are <strong>associated types</strong> (<code>type Input; type Output;</code>)? How do they differ from generic parameters on the trait itself (e.g., <code>trait Processor&lt;I, O&gt;</code>)?</li>
    <li>Why can't you put <code>Uppercase</code>, <code>Trim</code>, and <code>WordCount</code> in the same <code>Vec&lt;Box&lt;dyn Processor&gt;&gt;</code>? What constraint prevents this?</li>
    <li>The <code>: fmt::Debug</code> supertrait bound — what does this require of implementors? Why is it useful?</li>
    <li>How would you chain Trim → Uppercase into a pipeline that processes a String?</li>
    <li><strong>Design Challenge:</strong> Redesign this pipeline so all processors operate on the same type (String → String). What changes in the trait definition?</li>
  </ol>
</div>
  `,

  exercises: [
    {
      title: "Build an Animal Trait Hierarchy",
      description: "Define a trait `Animal` with methods `name() -> &str`, `sound() -> &str`, and a default method `describe() -> String`. Implement it for Dog, Cat, and Bird structs. Create a `Vec<Box<dyn Animal>>` and call describe() on each.",
      hint: "The default describe() can call self.name() and self.sound() to build its message."
    },
    {
      title: "Generic Stack Implementation",
      description: "Implement a generic `Stack<T>` struct with methods `push(T)`, `pop() -> Option<T>`, `peek() -> Option<&T>`, `is_empty() -> bool`, and `len() -> usize`. Use it with i32, String, and a custom struct.",
      hint: "Use `Vec<T>` internally. `peek()` returns `self.data.last()` which is already an Option<&T>."
    },
    {
      title: "Implement Display for Your Structs",
      description: "Take the Todo struct from Day 4's project. Implement `std::fmt::Display` for Todo (human-readable format) and ensure Debug is derived. Also implement `From<&str> for Priority` (converts \"low\"/\"medium\"/\"high\" strings).",
      hint: "For Display: `write!(f, \"[{}] {}\", if self.completed { 'x' } else { ' ' }, self.title)`"
    }
  ],

  resources: [
    { title: "The Rust Book — Generic Data Types", url: "https://doc.rust-lang.org/book/ch10-00-generic-types-traits-and-lifetimes.html", type: "official" },
    { title: "The Rust Book — Traits: Defining Shared Behavior", url: "https://doc.rust-lang.org/book/ch10-02-traits.html", type: "official" },
    { title: "Rust by Example — Generics", url: "https://doc.rust-lang.org/rust-by-example/generics.html", type: "official" },
    { title: "Rust by Example — Traits", url: "https://doc.rust-lang.org/rust-by-example/trait.html", type: "official" },
    { title: "Rust by Example — where Clauses", url: "https://doc.rust-lang.org/rust-by-example/generics/where.html", type: "official" },
    { title: "Rust by Example — Returning Trait Objects with dyn", url: "https://doc.rust-lang.org/rust-by-example/trait/dyn.html", type: "official" },
    { title: "The Rust Reference — Trait Objects", url: "https://doc.rust-lang.org/reference/types/trait-object.html", type: "official" },
    { title: "The Rust Reference — Generic Parameters", url: "https://doc.rust-lang.org/reference/items/generics.html", type: "official" },
    { title: "std::fmt::Display Documentation", url: "https://doc.rust-lang.org/std/fmt/trait.Display.html", type: "official" },
    { title: "std::boxed::Box Documentation", url: "https://doc.rust-lang.org/std/boxed/struct.Box.html", type: "official" }
  ],

  quiz: [
    {
      question: "What is 'monomorphization' in the context of Rust generics?",
      options: [
        "A process that makes code slower by adding runtime type checks",
        "The compiler generates a separate, concrete version of generic code for each type it's called with — at compile time, with no runtime overhead",
        "A way to share a single code path among all types — like Java's type erasure",
        "A trait that enables generic types to be stored in trait objects"
      ],
      answer: 1,
      explanation: "Monomorphization is Rust's (and C++'s) approach to zero-cost generics. If you call `largest::<i32>()` and `largest::<f64>()`, the compiler generates two separate functions. Each is optimized for its type. This is unlike Java's type erasure (which uses the same bytecode for all types at runtime)."
    },
    {
      question: "When is `dyn Trait` (trait objects) necessary over generics?",
      options: [
        "When you want zero runtime overhead",
        "When you need a heterogeneous collection of different types that implement the same trait (e.g., Vec<Box<dyn Draw>>)",
        "When you're writing performance-critical code",
        "When the trait has generic methods"
      ],
      answer: 1,
      explanation: "Trait objects (dyn Trait) are needed when: (1) you have a collection of mixed types (Vec<Box<dyn Draw>>), (2) you're returning different concrete types from a function (Box<dyn Error>), or (3) the concrete type is unknown at compile time. They incur a small vtable lookup cost but enable true runtime polymorphism."
    },
    {
      question: "What does implementing `From<A> for B` automatically give you for free?",
      options: [
        "impl Into<A> for B",
        "impl Into<B> for A — the blanket impl in std automatically provides this",
        "impl Display for B",
        "impl Clone for B"
      ],
      answer: 1,
      explanation: "The standard library has a blanket impl: `impl<T, U: From<T>> Into<T> for U`. So if you implement `From<A> for B`, you automatically get `Into<B> for A`. This is why you only need to implement `From` — `Into` comes for free. This is called a 'blanket implementation'."
    }
  ]
};
