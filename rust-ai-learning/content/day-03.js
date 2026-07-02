// ═══════════════════════════════════════════════════════════════
// DAY 3 — Restructured Lesson
// Phase 1, Week 1
// ═══════════════════════════════════════════════════════════════

export default {
  day: 3,
  date: "2026-06-10",
  phase: 1,
  week: 1,
  weekday: "Tuesday",
  type: "lesson",
  title: "Rust Structs, Enums & Pattern Matching",
  shortTitle: "Structs & Enums",
  description: "Build complex, expressive data types in Rust. Master the enum + match combo that makes impossible states unrepresentable.",
  topics: ["structs", "enums", "pattern-matching", "option", "result", "impl-blocks"],
  estimatedTime: "3 hours",
  difficulty: "beginner",
  techPills: ["rust"],

  objectives: [
    "Define structs with named fields and implement methods using `impl` blocks",
    "Create enums with associated data (algebraic data types)",
    "Use pattern matching with `match` — exhaustively handling all cases",
    "Understand Option<T> and Result<T,E> as the Rust alternatives to null and exceptions",
    "Use `if let` and `while let` for ergonomic pattern matching",
    "Implement a real-world data model using structs and enums together"
  ],

  theory: `
<h3>Structs — Custom Data Types</h3>
<p>Structs are Rust's way to group related data. They're similar to classes in other languages, but without inheritance:</p>

<pre><code class="language-rust">// Named struct — most common
#[derive(Debug, Clone)]  // Compiler-generated traits
struct User {
    username: String,
    email: String,
    age: u32,
    active: bool,
}

// Tuple struct — fields accessed by index
struct Point(f64, f64, f64);  // x, y, z

// Unit struct — no fields, useful for trait implementations
struct Marker;

fn main() {
    // Creating instances
    let user1 = User {
        username: String::from("thomas"),
        email: String::from("thomas@example.com"),
        age: 30,
        active: true,
    };

    // Struct update syntax — creates new instance reusing fields
    let user2 = User {
        email: String::from("new@example.com"),
        ..user1  // NOTE: user1's String fields are MOVED into user2!
    };

    // Destructuring
    let User { username, email, .. } = &user2;
    println!("{}: {}", username, email);

    let Point(x, y, z) = Point(1.0, 2.0, 3.0);
    println!("{} {} {}", x, y, z);

    // Debug print (requires #[derive(Debug)])
    println!("{:?}", user2);   // compact
    println!("{:#?}", user2);  // pretty-printed
}</code></pre>

<h3>Implementing Methods with impl</h3>
<p>Methods are functions defined in an <code>impl</code> block. <code>&self</code> = immutable access, <code>&mut self</code> = mutable access, <code>self</code> = takes ownership:</p>

<pre><code class="language-rust">#[derive(Debug)]
struct Rectangle {
    width: f64,
    height: f64,
}

impl Rectangle {
    // Associated function (no self) — like a static method / constructor
    fn new(width: f64, height: f64) -> Self {
        Rectangle { width, height }  // field init shorthand
    }

    fn square(size: f64) -> Self {
        Rectangle { width: size, height: size }
    }

    // Method — takes shared reference
    fn area(&self) -> f64 {
        self.width * self.height
    }

    fn perimeter(&self) -> f64 {
        2.0 * (self.width + self.height)
    }

    fn is_square(&self) -> bool {
        (self.width - self.height).abs() < f64::EPSILON
    }

    // Method that takes mutable reference
    fn scale(&mut self, factor: f64) {
        self.width *= factor;
        self.height *= factor;
    }
}

fn main() {
    let mut rect = Rectangle::new(10.0, 5.0);
    println!("Area: {:.2}", rect.area());
    println!("Is square: {}", rect.is_square());

    rect.scale(2.0);
    println!("After scaling: {:?}", rect);

    let sq = Rectangle::square(4.0);
    println!("Square: {:?}", sq);
}</code></pre>

<h3>Enums — Algebraic Data Types</h3>
<p>Rust enums are far more powerful than in most languages. Each variant can carry different associated data:</p>

<pre><code class="language-rust">// Simple enum (like C)
enum Direction { North, South, East, West }

// Enum with associated data — each variant has its own type
#[derive(Debug)]
enum Shape {
    Circle(f64),                    // radius
    Rectangle(f64, f64),           // width, height
    Triangle { base: f64, height: f64 }, // named fields!
}

impl Shape {
    fn area(&self) -> f64 {
        match self {
            Shape::Circle(r)                    => std::f64::consts::PI * r * r,
            Shape::Rectangle(w, h)              => w * h,
            Shape::Triangle { base: b, height: h } => 0.5 * b * h,
        }
    }

    fn name(&self) -> &str {
        match self {
            Shape::Circle(_)    => "circle",
            Shape::Rectangle(..) => "rectangle",
            Shape::Triangle {..} => "triangle",
        }
    }
}

fn main() {
    let shapes = vec![
        Shape::Circle(5.0),
        Shape::Rectangle(4.0, 6.0),
        Shape::Triangle { base: 3.0, height: 4.0 },
    ];

    for shape in &shapes {
        println!("{}: area = {:.2}", shape.name(), shape.area());
    }
}</code></pre>

<h3>Option&lt;T&gt; — Null Safety Done Right</h3>
<p>Rust has no <code>null</code>. Instead, optionality is expressed as a type — the compiler forces you to handle the "nothing" case:</p>

<pre><code class="language-rust">// Option is defined in std as:
// enum Option&lt;T&gt; { Some(T), None }

fn find_user(id: u32) -> Option&lt;String&gt; {
    match id {
        1 => Some(String::from("Alice")),
        2 => Some(String::from("Bob")),
        _ => None,
    }
}

fn main() {
    // Method 1: match — explicit
    match find_user(1) {
        Some(name) => println!("Found: {}", name),
        None       => println!("Not found"),
    }

    // Method 2: if let — ergonomic when you only care about Some
    if let Some(name) = find_user(2) {
        println!("Found: {}", name);
    }

    // Method 3: unwrap_or — provide a default
    let name = find_user(999).unwrap_or(String::from("Anonymous"));
    println!("{}", name);

    // Method 4: ? operator (in functions returning Option/Result)
    // If None, returns None from the calling function immediately

    // Method 5: map — transform the inner value without unwrapping
    let upper = find_user(1).map(|n| n.to_uppercase());
    println!("{:?}", upper); // Some("ALICE")
}</code></pre>

<h3>Result&lt;T, E&gt; — Error Handling Without Exceptions</h3>
<p>Rust uses <code>Result</code> instead of exceptions. Every error must be handled explicitly:</p>

<pre><code class="language-rust">use std::num::ParseIntError;

// Result is defined as: enum Result&lt;T, E&gt; { Ok(T), Err(E) }

fn parse_and_double(s: &str) -> Result&lt;i32, ParseIntError&gt; {
    let n: i32 = s.trim().parse()?;  // ? = propagate error up
    Ok(n * 2)
}

fn main() {
    // Explicit match
    match parse_and_double("42") {
        Ok(n)  => println!("Result: {}", n),   // 84
        Err(e) => println!("Error: {}", e),
    }

    match parse_and_double("abc") {
        Ok(n)  => println!("Result: {}", n),
        Err(e) => println!("Error: {}", e),   // invalid digit found in string
    }

    // Chaining with map and and_then
    let result = parse_and_double("10")
        .map(|n| n + 5)           // if Ok, add 5 → Ok(25)
        .unwrap_or(0);            // if Err, use 0
    println!("Chained: {}", result);
}

// The ? operator — early return on error
fn process_file(path: &str) -> Result&lt;String, std::io::Error&gt; {
    let contents = std::fs::read_to_string(path)?;  // ? returns Err if fails
    Ok(contents.to_uppercase())
}</code></pre>

<h3>Pattern Matching — The Power of match</h3>
<p>Rust's <code>match</code> is exhaustive — the compiler enforces that every case is handled:</p>

<pre><code class="language-rust">fn describe_number(n: i32) -> &'static str {
    match n {
        0            => "zero",
        1..=9        => "single digit positive",
        10..=99      => "double digit",
        100          => "one hundred exactly",
        n if n < 0   => "negative",  // match guard
        _            => "large",     // catch-all (must be last)
    }
}

// Destructuring in match
#[derive(Debug)]
struct Point { x: i32, y: i32 }

fn describe_point(p: Point) -> &'static str {
    match p {
        Point { x: 0, y: 0 }  => "origin",
        Point { x, y: 0 }     => "on x-axis",
        Point { x: 0, y }     => "on y-axis",
        Point { x, y } if x == y => "on diagonal",
        _                      => "somewhere else",
    }
}

// Binding in match with @
fn check_range(n: u32) -> String {
    match n {
        age @ 0..=17  => format!("{} is a minor", age),
        age @ 18..=64 => format!("{} is an adult", age),
        age           => format!("{} is a senior", age),
    }
}</code></pre>
  `,

  aiCode: `
<p>An AI assistant generated this data model for a task management system. Analyze the design choices.</p>

<pre><code class="language-rust">// AI-generated: Task management data model
use std::collections::HashMap;

#[derive(Debug, Clone)]
enum Priority { Low, Medium, High, Critical }

#[derive(Debug, Clone)]
enum TaskStatus {
    Todo,
    InProgress { started_at: String },
    Done { completed_at: String, duration_hours: f32 },
    Cancelled(String),  // reason
}

#[derive(Debug, Clone)]
struct Task {
    id: u32,
    title: String,
    priority: Priority,
    status: TaskStatus,
    tags: Vec&lt;String&gt;,
}

impl Task {
    fn new(id: u32, title: &str, priority: Priority) -> Self {
        Task {
            id,
            title: title.to_string(),
            priority,
            status: TaskStatus::Todo,
            tags: Vec::new(),
        }
    }

    fn is_active(&self) -> bool {
        matches!(self.status, TaskStatus::Todo | TaskStatus::InProgress { .. })
    }

    fn add_tag(&mut self, tag: &str) {
        self.tags.push(tag.to_string());
    }
}

struct TaskManager {
    tasks: HashMap&lt;u32, Task&gt;,
    next_id: u32,
}

impl TaskManager {
    fn new() -> Self {
        TaskManager { tasks: HashMap::new(), next_id: 1 }
    }

    fn add_task(&mut self, title: &str, priority: Priority) -> u32 {
        let id = self.next_id;
        self.tasks.insert(id, Task::new(id, title, priority));
        self.next_id += 1;
        id
    }

    fn active_tasks(&self) -> Vec&lt;&Task&gt; {
        self.tasks.values().filter(|t| t.is_active()).collect()
    }
}
</code></pre>

<div class="info-box note">
  <strong>🤖 AI Code Analysis:</strong>
  <ol>
    <li>Why does <code>TaskStatus::InProgress</code> use a named field struct syntax <code>{ started_at: String }</code> while <code>TaskStatus::Cancelled</code> uses a tuple <code>(String)</code>? When would you choose each?</li>
    <li>What does <code>matches!(self.status, ...)</code> do? How does it differ from a full <code>match</code> expression?</li>
    <li>The <code>title: title.to_string()</code> converts <code>&str</code> to <code>String</code>. Why is this necessary?</li>
    <li><code>active_tasks()</code> returns <code>Vec&lt;&Task&gt;</code> — a vector of references. Why not <code>Vec&lt;Task&gt;</code>?</li>
    <li><strong>Missing feature:</strong> Add a method <code>complete_task(&mut self, id: u32, hours: f32) -> Option&lt;()&gt;</code> that transitions a task to Done status.</li>
  </ol>
</div>
  `,

  exercises: [
    {
      title: "Build a Shape Calculator",
      description: "Create an enum `Shape` with Circle, Rectangle, and Triangle variants (each with appropriate data). Implement area(), perimeter(), and describe() methods. Use match for all calculations.",
      hint: "For perimeter of Triangle, you'll need three sides. Consider `Triangle(f64, f64, f64)` for sides a, b, c."
    },
    {
      title: "Safe Division with Result",
      description: "Write `fn safe_divide(a: f64, b: f64) -> Result<f64, String>`. Return `Err(\"Division by zero\".to_string())` if b is 0. Otherwise return `Ok(a / b)`. Write a function that calls this 5 times with the `?` operator.",
      hint: "A function that uses `?` must also return `Result<_, _>`. The `?` operator extracts Ok value or returns Err early."
    },
    {
      title: "Pattern Matching Challenge",
      description: "Given `enum Command { Quit, Move { x: i32, y: i32 }, Write(String), ChangeColor(u8, u8, u8) }`, write a function that processes each variant and returns a descriptive String message. Must use `match` with no `_` wildcard — handle every variant explicitly.",
      hint: "The compiler will error if you miss any variant — that's the exhaustiveness check working for you!"
    }
  ],

  resources: [
    { title: "The Rust Book — Defining Structs", url: "https://doc.rust-lang.org/book/ch05-00-structs.html", type: "official" },
    { title: "The Rust Book — Method Syntax", url: "https://doc.rust-lang.org/book/ch05-03-method-syntax.html", type: "official" },
    { title: "The Rust Book — Enums and Pattern Matching", url: "https://doc.rust-lang.org/book/ch06-00-enums.html", type: "official" },
    { title: "The Rust Book — The match Control Flow Construct", url: "https://doc.rust-lang.org/book/ch06-02-match.html", type: "official" },
    { title: "The Rust Book — Concise Control Flow with if let", url: "https://doc.rust-lang.org/book/ch06-03-if-let.html", type: "official" },
    { title: "The Rust Book — Recoverable Errors with Result", url: "https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html", type: "official" },
    { title: "Rust by Example — Enums", url: "https://doc.rust-lang.org/rust-by-example/custom_types/enum.html", type: "official" },
    { title: "Rust by Example — match", url: "https://doc.rust-lang.org/rust-by-example/flow_control/match.html", type: "official" },
    { title: "std::option::Option Documentation", url: "https://doc.rust-lang.org/std/option/enum.Option.html", type: "official" },
    { title: "std::result::Result Documentation", url: "https://doc.rust-lang.org/std/result/enum.Result.html", type: "official" }
  ],

  quiz: [
    {
      question: "What is the key difference between Option<T> and null (in languages like Java)?",
      options: [
        "Option<T> is slower because it uses an enum",
        "Option<T> forces you to handle the 'empty' case at compile time — the compiler won't let you ignore it",
        "Option<T> can only be used with String and integers",
        "There is no difference — Option<T> is just Rust syntax for null"
      ],
      answer: 1,
      explanation: "With null, forgetting to check causes a NullPointerException at runtime. With Option<T>, the compiler FORCES you to handle both Some(T) and None before you can access the value. 'Null pointer errors' (one of the most common bugs in history) are impossible in safe Rust."
    },
    {
      question: "If you have `enum Color { Red, Green, Blue }` and add a new variant `Yellow`, what happens to existing `match` expressions?",
      options: [
        "They continue to work, ignoring Yellow",
        "They crash at runtime when Yellow is used",
        "They FAIL TO COMPILE — match must be exhaustive, so you must handle Yellow",
        "Yellow is automatically handled by the _ wildcard if present"
      ],
      answer: 2,
      explanation: "Rust's match is exhaustive — every variant MUST be handled. Adding Yellow to the enum causes compile errors in every match without a wildcard (_). This is a feature: it's impossible to forget to handle new cases. The compiler tells you everywhere you need to update."
    },
    {
      question: "What is an 'associated function' in a Rust impl block?",
      options: [
        "A function that takes `self` as the first parameter",
        "A function that takes `&self` for read-only access",
        "A function that takes `&mut self` for mutation",
        "A function that does NOT take self — called with :: (like a constructor)"
      ],
      answer: 3,
      explanation: "Associated functions (no self parameter) are called with `Type::function()` syntax. They're often used for constructors (`Rectangle::new(w, h)`) or factory methods. Methods (with self/&self/&mut self) are called with dot syntax: `rect.area()`."
    }
  ]
};
