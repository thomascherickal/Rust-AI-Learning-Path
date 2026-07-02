// ═══════════════════════════════════════════════════════════════
// DAY 2 — Restructured Lesson
// Phase 1, Week 1
// ═══════════════════════════════════════════════════════════════

export default {
  day: 2,
  date: "2026-06-09",
  phase: 1,
  week: 1,
  weekday: "Monday",
  type: "lesson",
  title: "Rust Ownership, Borrowing & the Borrow Checker",
  shortTitle: "Ownership & Borrowing",
  description: "Master Rust's most revolutionary concept — the ownership model that eliminates entire classes of bugs at compile time with zero runtime cost.",
  topics: ["ownership", "borrowing", "lifetimes", "move-semantics", "borrow-checker", "stack-heap"],
  estimatedTime: "3 hours",
  difficulty: "beginner",
  techPills: ["rust"],

  objectives: [
    "Explain Rust's three ownership rules from memory",
    "Understand the difference between moving and copying a value",
    "Use shared references (&T) and mutable references (&mut T) correctly",
    "Understand why the borrow checker exists and what bugs it prevents",
    "Identify the difference between stack allocation and heap allocation in Rust",
    "Write a function that borrows data without taking ownership"
  ],

  theory: `
<h3>Why Ownership Exists — The Problem It Solves</h3>
<p>Every programming language faces the same fundamental challenge: <strong>how do you manage memory safely without sacrificing performance?</strong></p>

<table class="comparison-table">
  <tr><th>Approach</th><th>Language</th><th>Safety</th><th>Performance</th><th>Problem</th></tr>
  <tr><td>Garbage Collection</td><td>Java, Go, Python</td><td>✅ Safe</td><td>❌ GC pauses, overhead</td><td>Unpredictable latency</td></tr>
  <tr><td>Manual Memory</td><td>C, C++</td><td>❌ Unsafe</td><td>✅ Maximum</td><td>Buffer overflows, use-after-free, memory leaks</td></tr>
  <tr class="highlight"><td>Ownership System</td><td>Rust</td><td>✅ Safe</td><td>✅ Maximum</td><td>Steeper learning curve</td></tr>
</table>

<p>Rust's ownership system is enforced <strong>at compile time</strong>. There is no garbage collector, no runtime checks, and no performance cost. The borrow checker is a static analysis tool built into the compiler.</p>

<h3>The Three Rules of Ownership</h3>
<div class="info-box important">
  <strong>Memorize These — They Are the Foundation of Everything in Rust:</strong>
  <ol>
    <li>Each value in Rust has a single <strong>owner</strong> (a variable).</li>
    <li>There can only be <strong>one owner at a time</strong>.</li>
    <li>When the owner goes out of <strong>scope</strong>, the value is dropped (memory freed).</li>
  </ol>
</div>

<pre><code class="language-rust">fn main() {
    // Rule 1: s1 is the owner of the String "hello"
    let s1 = String::from("hello");

    // Rule 2: MOVE — s1's ownership transfers to s2.
    // After this line, s1 is INVALID. The borrow checker
    // will give a compile error if you try to use s1.
    let s2 = s1;

    // println!("{}", s1); // ❌ COMPILE ERROR: value borrowed after move

    println!("{}", s2); // ✅ Works fine

    // Rule 3: When s2 goes out of scope (end of main),
    // Rust automatically calls s2's Drop trait,
    // which frees the heap memory. No GC needed!
} // s2 dropped here — memory freed automatically</code></pre>

<h3>Stack vs. Heap — The Critical Distinction</h3>
<p>Understanding this is key to understanding ownership:</p>

<pre><code class="language-rust">fn main() {
    // STACK — fixed-size, known at compile time
    // These types implement the Copy trait — no ownership transfer!
    let x: i32 = 5;
    let y = x;       // ✅ COPY — x and y are both valid
    println!("{} {}", x, y); // Both work!

    // HEAP — variable-size or unknown at compile time
    // String is heap-allocated — NO Copy, must Move or Borrow
    let s1 = String::from("hello");
    let s2 = s1.clone(); // ✅ EXPLICIT DEEP COPY — expensive but clear
    println!("{} {}", s1, s2); // Both work because we cloned
}

// Types that implement Copy (stack-only, cheap to copy):
// i8, i16, i32, i64, i128, isize
// u8, u16, u32, u64, u128, usize
// f32, f64
// bool, char
// Tuples of Copy types: (i32, f64) is Copy
// &T (shared references) are Copy</code></pre>

<h3>Borrowing — The Solution to Ownership Transfer</h3>
<p>Moving ownership is often too restrictive. <strong>Borrowing</strong> lets you use a value without taking ownership:</p>

<pre><code class="language-rust">fn main() {
    let s1 = String::from("hello world");

    // Pass a REFERENCE (&s1) instead of the value itself.
    // The function borrows s1 — s1 is still valid after the call.
    let len = calculate_length(&s1);

    // s1 is still valid here! We only lent it out.
    println!("'{}' has {} characters", s1, len);
}

// The function accepts a reference: &String (not String)
// It can READ the string but CANNOT modify it or take ownership
fn calculate_length(s: &String) -> usize {
    s.len()
    // s goes out of scope here, but since it's a REFERENCE (not owner),
    // the underlying String is NOT dropped. The borrow simply ends.
}</code></pre>

<h3>The Borrowing Rules</h3>
<div class="info-box important">
  <strong>Rules of References (also enforced at compile time):</strong>
  <ol>
    <li>At any given time, you can have <strong>either</strong>:<br>
      &nbsp;&nbsp;• One <strong>mutable</strong> reference (<code>&amp;mut T</code>)<br>
      &nbsp;&nbsp;• Any number of <strong>shared/immutable</strong> references (<code>&amp;T</code>)
    </li>
    <li>References must always be <strong>valid</strong> (no dangling references)</li>
  </ol>
</div>

<pre><code class="language-rust">fn main() {
    let mut s = String::from("hello");

    // ✅ Multiple shared (immutable) references — allowed
    let r1 = &s;
    let r2 = &s;
    println!("{} and {}", r1, r2);
    // r1 and r2 are no longer used after this point (Non-Lexical Lifetimes!)

    // ✅ Now we can have a mutable reference — r1 and r2 are done
    let r3 = &mut s;
    r3.push_str(", world");
    println!("{}", r3);
}

fn bad_example() {
    let mut s = String::from("hello");

    let r1 = &s;       // shared borrow starts
    let r2 = &mut s;   // ❌ COMPILE ERROR: cannot borrow \`s\` as mutable
                       //    because it is also borrowed as immutable
    println!("{} {}", r1, r2);
    // The borrow checker PREVENTS data races — guaranteed at compile time!
}</code></pre>

<h3>Why This Prevents Real Bugs</h3>
<p>In C++, this is a real bug that compiles fine but crashes at runtime:</p>

<pre><code class="language-cpp">// C++ — UNDEFINED BEHAVIOR at runtime (use-after-free)
std::vector&lt;int&gt; vec = {1, 2, 3};
auto ref = &vec[0];   // reference to first element
vec.push_back(4);     // might reallocate memory!
std::cout << *ref;    // CRASH: ref now points to freed memory!</code></pre>

<p>In Rust, this is a compile error:</p>

<pre><code class="language-rust">fn rust_equivalent() {
    let mut vec = vec![1, 2, 3];
    let ref_ = &vec[0];      // shared borrow of vec
    vec.push(4);             // ❌ COMPILE ERROR: cannot borrow 'vec' as
                             //    mutable because it is also borrowed as immutable
    println!("{}", ref_);
    // The borrow checker just saved you from a crash!
}</code></pre>

<h3>Lifetimes — The Third Pillar</h3>
<p>Lifetimes tell Rust how long references must remain valid. Usually they're inferred, but sometimes you must annotate them:</p>

<pre><code class="language-rust">// Explicit lifetime: 'a means "the returned reference lives as long
// as both input references"
fn longest&lt;'a&gt;(x: &'a str, y: &'a str) -> &'a str {
    if x.len() > y.len() { x } else { y }
}

fn main() {
    let s1 = String::from("long string");
    {
        let s2 = String::from("xyz");
        let result = longest(&s1, &s2);
        println!("Longest: {}", result); // ✅ Both s1 and s2 are valid here
    } // s2 dropped here — but result's lifetime is tied to s2!
}

// The compiler would reject this:
fn dangling_reference() -> &String {
    let s = String::from("hello");
    &s  // ❌ COMPILE ERROR: s will be dropped when function returns,
        //    so the reference would be dangling!
}</code></pre>

<div class="info-box tip">💡 <strong>Don't panic about lifetimes!</strong> In 90% of Rust code, the compiler infers them automatically using "lifetime elision rules." You'll rarely need to write explicit lifetime annotations until you're building libraries or complex data structures.</div>
  `,

  aiCode: `
<p>Here's a Rust ownership pattern generated by AI. Read it carefully and answer the analysis questions.</p>

<pre><code class="language-rust">// AI-generated: String processing with ownership patterns
fn process_message(message: String) -> String {
    format!("[PROCESSED] {}", message.to_uppercase())
}

fn get_length(s: &str) -> usize {
    s.len()
}

fn append_exclamation(s: &mut String) {
    s.push('!');
}

fn main() {
    let mut msg = String::from("hello rust");

    // Pattern 1: Borrowing for read
    let len = get_length(&msg);
    println!("Length: {}", len);

    // Pattern 2: Mutable borrow for in-place modification
    append_exclamation(&mut msg);
    println!("After: {}", msg);

    // Pattern 3: Move into function (msg is consumed)
    let processed = process_message(msg);
    println!("{}", processed);

    // msg is now invalid — it was moved
    // println!("{}", msg); // Would be compile error
}</code></pre>

<div class="info-box note">
  <strong>🤖 AI Code Analysis Questions:</strong>
  <ol>
    <li>Why does <code>process_message</code> take <code>String</code> (owned) instead of <code>&String</code> (reference)?</li>
    <li>Why does <code>get_length</code> take <code>&str</code> instead of <code>&String</code>? What's the difference?</li>
    <li>Could you call <code>get_length(&msg)</code> after the <code>append_exclamation</code> call? Why?</li>
    <li>What happens to memory at the end of <code>main()</code>? Who frees what?</li>
    <li><strong>Improvement:</strong> Rewrite <code>process_message</code> to take <code>&str</code> instead of <code>String</code>. What changes?</li>
  </ol>
</div>
  `,

  exercises: [
    {
      title: "Fix the Borrow Checker Errors",
      description: `The following code has 3 ownership/borrow errors. Find and fix each one:\n\n<pre><code>fn main() {\n    let s = String::from("hello");\n    let r1 = &s;\n    let r2 = &mut s;  // Error 1\n    \n    let s2 = s;\n    println!("{}", r1); // Error 2\n    println!("{}", s);  // Error 3\n}</code></pre>`,
      hint: "Error 1: Can't have mutable reference while shared reference exists. Error 2: r1 references moved value. Error 3: s was moved to s2."
    },
    {
      title: "Write a Word Counter",
      description: "Write a function `count_words(text: &str) -> usize` that counts words in a string. The function must BORROW the string (not take ownership). Call it twice on the same string to prove ownership is not taken.",
      hint: "Use `text.split_whitespace().count()`. Note that &str is automatically derived from &String."
    },
    {
      title: "Implement a String Builder",
      description: "Create a function `build_sentence(words: &[&str]) -> String` that takes a slice of string slices and joins them with spaces. Return a new owned String. Test with: `build_sentence(&[\"Rust\", \"is\", \"amazing\"])`",
      hint: "Use `words.join(\" \")` or manually iterate with a String buffer and `.push_str()`."
    }
  ],

  resources: [
    { title: "The Rust Book — What is Ownership?", url: "https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html", type: "official" },
    { title: "The Rust Book — References and Borrowing", url: "https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html", type: "official" },
    { title: "The Rust Book — The Slice Type", url: "https://doc.rust-lang.org/book/ch04-03-slices.html", type: "official" },
    { title: "The Rust Book — Validating References with Lifetimes", url: "https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html", type: "official" },
    { title: "Rust by Example — Ownership and Moves", url: "https://doc.rust-lang.org/rust-by-example/scope/move.html", type: "official" },
    { title: "Rust by Example — Borrowing", url: "https://doc.rust-lang.org/rust-by-example/scope/borrow.html", type: "official" },
    { title: "Rust by Example — Lifetimes", url: "https://doc.rust-lang.org/rust-by-example/scope/lifetime.html", type: "official" },
    { title: "The Rustonomicon — Ownership and Lifetimes", url: "https://doc.rust-lang.org/nomicon/ownership.html", type: "official" },
    { title: "The Rust Reference — Variables", url: "https://doc.rust-lang.org/reference/variables.html", type: "official" },
    { title: "Learn Rust With Entirely Too Many Linked Lists", url: "https://rust-unofficial.github.io/too-many-lists/", type: "article" }
  ],

  quiz: [
    {
      question: "What happens when you assign a String to another variable in Rust (e.g., `let s2 = s1`)?",
      options: [
        "Both s1 and s2 point to the same data — a copy of the pointer",
        "The data is deep-copied on the heap — both s1 and s2 are valid",
        "Ownership MOVES to s2 — s1 becomes invalid. This is a compile-time rule.",
        "s1 is automatically cloned, so both remain valid"
      ],
      answer: 2,
      explanation: "Rust performs a MOVE for heap-allocated types like String. The ownership transfers to s2, and s1 is invalidated. The borrow checker prevents you from using s1 after the move. This eliminates use-after-free bugs."
    },
    {
      question: "Which of these correctly demonstrates the 'one mutable reference OR multiple shared references' rule?",
      options: [
        "let r1 = &mut s; let r2 = &mut s; (both valid simultaneously)",
        "let r1 = &s; let r2 = &s; (both valid simultaneously) — then separately let r3 = &mut s;",
        "let r1 = &s; let r2 = &mut s; (both valid simultaneously)",
        "You can never mix mutable and immutable references to the same value"
      ],
      answer: 1,
      explanation: "Multiple shared (&T) references are fine simultaneously. A mutable (&mut T) reference requires exclusive access. In modern Rust with Non-Lexical Lifetimes (NLL), you CAN use &mut after the last use of &T — the compiler tracks this precisely."
    },
    {
      question: "Why does `fn get_length(s: &str)` prefer `&str` over `&String`?",
      options: [
        "&str is faster than &String",
        "&str is more flexible: it works with string literals, String references, and string slices. &String only works with String.",
        "&String is only for mutable strings, &str is for immutable",
        "There is no difference — they're interchangeable"
      ],
      answer: 1,
      explanation: "&str is a 'string slice' — a reference to any contiguous sequence of UTF-8 bytes. &String coerces to &str automatically (Deref coercion), but &str also accepts &'static str (string literals). Always prefer &str in function parameters — it's more general."
    },
    {
      question: "What is the key guarantee the borrow checker provides about concurrent code?",
      options: [
        "It makes all Rust code run on a single thread",
        "It prevents data races at compile time: you cannot have concurrent mutable access to the same data",
        "It automatically adds mutex locks where needed",
        "It ensures all threads complete before main() exits"
      ],
      answer: 1,
      explanation: "Data races (concurrent mutable access) are impossible in safe Rust because the borrow checker enforces: only ONE mutable reference at a time, or multiple shared references. This rule applies across threads too, making Rust's concurrency 'fearless'."
    }
  ]
};
