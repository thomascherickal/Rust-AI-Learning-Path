// ═══════════════════════════════════════════════════════════════
// DAY 4 — PROJECT 2: CLI Todo App in Rust
// Date: Thursday, June 11, 2026 | Phase 1, Week 1
// ═══════════════════════════════════════════════════════════════

export default {
  day: 4,
  date: "2026-06-11",
  phase: 1,
  week: 1,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 2: CLI Todo App in Rust",
  shortTitle: "CLI Todo App",
  description: "Build a full-featured command-line Todo application with persistent JSON storage, using clap for argument parsing and serde for serialization.",
  topics: ["clap", "serde", "json", "file-io", "cli", "structs", "enums"],
  estimatedTime: "4 hours",
  difficulty: "beginner",
  techPills: ["rust"],

  objectives: [
    "Use clap 4.x to parse command-line arguments with subcommands",
    "Serialize and deserialize data with serde_json",
    "Read from and write to files using std::fs",
    "Design a clean data model with structs and enums",
    "Handle errors properly with anyhow for user-friendly messages",
    "Structure a Rust project with multiple modules"
  ],

  theory: `
<h3>Project Overview</h3>
<p>We're building a CLI Todo app that you'll actually use during this course. It persists todos in a JSON file and supports full CRUD operations via subcommands.</p>

<pre><code class="language-bash">$ todo add "Learn Rust ownership" --priority high --tag rust
✅ Added task #1: Learn Rust ownership

$ todo list
ID  Status  Priority  Title                         Tags
─────────────────────────────────────────────────────────
1   ○ Todo  🔴 High   Learn Rust ownership          [rust]

$ todo done 1
✅ Completed task #1

$ todo remove 1
🗑️  Removed task #1</code></pre>

<h3>Project Setup</h3>
<pre><code class="language-bash">cargo new todo-cli
cd todo-cli

# Add dependencies to Cargo.toml
cat &gt;&gt; Cargo.toml &lt;&lt; 'EOF'
[dependencies]
clap = { version = "4", features = ["derive"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
anyhow = "1"
chrono = { version = "0.4", features = ["serde"] }
colored = "2"
EOF

cargo build  # Download and compile dependencies</code></pre>

<h3>Data Model (src/models.rs)</h3>
<pre><code class="language-rust">use serde::{Deserialize, Serialize};
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum Priority { Low, Medium, High }

impl Priority {
    pub fn display(&self) -> &str {
        match self {
            Priority::Low    => "🟢 Low",
            Priority::Medium => "🟡 Med",
            Priority::High   => "🔴 High",
        }
    }
}

impl std::str::FromStr for Priority {
    type Err = anyhow::Error;
    fn from_str(s: &str) -> Result&lt;Self, Self::Err&gt; {
        match s.to_lowercase().as_str() {
            "low"    => Ok(Priority::Low),
            "medium" | "med" => Ok(Priority::Medium),
            "high"   => Ok(Priority::High),
            _ => Err(anyhow::anyhow!("Invalid priority: {}", s)),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Todo {
    pub id: u32,
    pub title: String,
    pub completed: bool,
    pub priority: Priority,
    pub tags: Vec&lt;String&gt;,
    pub created_at: DateTime&lt;Utc&gt;,
}

impl Todo {
    pub fn new(id: u32, title: String, priority: Priority, tags: Vec&lt;String&gt;) -> Self {
        Todo {
            id, title, completed: false,
            priority, tags,
            created_at: Utc::now(),
        }
    }
}

#[derive(Debug, Serialize, Deserialize, Default)]
pub struct TodoStore {
    pub todos: Vec&lt;Todo&gt;,
    pub next_id: u32,
}

impl TodoStore {
    pub fn add(&mut self, title: String, priority: Priority, tags: Vec&lt;String&gt;) -> u32 {
        self.next_id += 1;
        let todo = Todo::new(self.next_id, title, priority, tags);
        self.todos.push(todo);
        self.next_id
    }

    pub fn complete(&mut self, id: u32) -> bool {
        if let Some(todo) = self.todos.iter_mut().find(|t| t.id == id) {
            todo.completed = true;
            true
        } else { false }
    }

    pub fn remove(&mut self, id: u32) -> bool {
        let before = self.todos.len();
        self.todos.retain(|t| t.id != id);
        self.todos.len() != before
    }

    pub fn active(&self) -> impl Iterator&lt;Item = &Todo&gt; {
        self.todos.iter().filter(|t| !t.completed)
    }
}</code></pre>

<h3>CLI Commands (src/main.rs)</h3>
<pre><code class="language-rust">use clap::{Parser, Subcommand};
use anyhow::{Context, Result};
use std::path::PathBuf;
use colored::Colorize;
mod models;
use models::{Priority, TodoStore};

#[derive(Parser)]
#[command(name = "todo", about = "🦀 Rust CLI Todo App", version)]
struct Cli {
    #[command(subcommand)]
    command: Commands,

    #[arg(short, long, default_value = "todos.json")]
    file: PathBuf,
}

#[derive(Subcommand)]
enum Commands {
    /// Add a new todo
    Add {
        title: String,
        #[arg(short, long, default_value = "medium")]
        priority: Priority,
        #[arg(short, long, num_args = 0..)]
        tag: Vec&lt;String&gt;,
    },
    /// List all todos (or only active ones)
    List {
        #[arg(short, long)]
        all: bool,
    },
    /// Mark a todo as complete
    Done { id: u32 },
    /// Remove a todo by ID
    Remove { id: u32 },
    /// Clear all completed todos
    Clean,
}

fn load_store(path: &PathBuf) -> Result&lt;TodoStore&gt; {
    if path.exists() {
        let contents = std::fs::read_to_string(path)
            .with_context(|| format!("Failed to read {:?}", path))?;
        serde_json::from_str(&contents)
            .with_context(|| "Failed to parse todos.json")
    } else {
        Ok(TodoStore::default())
    }
}

fn save_store(store: &TodoStore, path: &PathBuf) -> Result&lt;()&gt; {
    let json = serde_json::to_string_pretty(store)?;
    std::fs::write(path, json)
        .with_context(|| format!("Failed to write {:?}", path))?;
    Ok(())
}

fn main() -> Result&lt;()&gt; {
    let cli = Cli::parse();
    let mut store = load_store(&cli.file)?;

    match cli.command {
        Commands::Add { title, priority, tag } => {
            let id = store.add(title.clone(), priority, tag);
            println!("{} Added task #{}: {}", "✅".green(), id, title.bold());
        }
        Commands::List { all } => {
            let todos: Vec&lt;_&gt; = if all {
                store.todos.iter().collect()
            } else {
                store.active().collect()
            };
            if todos.is_empty() {
                println!("{}", "No todos found!".dimmed());
            } else {
                println!("{:&lt;3}  {:&lt;6}  {:&lt;8}  {}", "ID", "Status", "Priority", "Title");
                println!("{}", "─".repeat(55));
                for t in todos {
                    let status = if t.completed { "✅ Done".green() } else { "○ Todo".normal() };
                    println!("{:&lt;3}  {:&lt;6}  {:&lt;8}  {}", t.id, status, t.priority.display(), t.title);
                }
            }
        }
        Commands::Done { id } => {
            if store.complete(id) {
                println!("{} Completed task #{}", "✅".green(), id);
            } else {
                eprintln!("{} Task #{} not found", "❌".red(), id);
            }
        }
        Commands::Remove { id } => {
            if store.remove(id) {
                println!("{} Removed task #{}", "🗑️ ".yellow(), id);
            } else {
                eprintln!("{} Task #{} not found", "❌".red(), id);
            }
        }
        Commands::Clean => {
            let before = store.todos.len();
            store.todos.retain(|t| !t.completed);
            let removed = before - store.todos.len();
            println!("{} Removed {} completed todos", "🧹".cyan(), removed);
        }
    }

    save_store(&store, &cli.file)?;
    Ok(())
}</code></pre>
  `,

  project: {
    icon: "📋",
    num: 2,
    title: "CLI Todo App in Rust",
    requirements: [
      "Rust project with proper module structure (models.rs, main.rs)",
      "clap 4.x with derive macro for argument parsing",
      "serde + serde_json for JSON serialization/deserialization",
      "anyhow for ergonomic error handling with context",
      "Subcommands: add, list, done, remove, clean",
      "Priority levels (Low/Medium/High) and tag support"
    ],
    deliverables: [
      "Working binary: `cargo build --release` produces `./target/release/todo`",
      "All 5 subcommands working correctly with proper error messages",
      "Todos persist to todos.json between runs",
      "Colored terminal output using the `colored` crate",
      "README.md with usage examples",
      "Tests: at least 3 unit tests for TodoStore methods"
    ],
    steps: [
      "Run `cargo new todo-cli` and add all dependencies to Cargo.toml",
      "Create src/models.rs with Todo, Priority, and TodoStore structs/enums",
      "Implement serde Serialize/Deserialize derives on all data types",
      "Create the Cli struct in main.rs using clap's derive macro",
      "Implement load_store() and save_store() functions for file I/O",
      "Implement each subcommand in the main match block",
      "Add colored output using the `colored` crate for better UX",
      "Write unit tests: #[test] functions in models.rs",
      "Test all commands: `cargo run -- add \"Test todo\" --priority high`",
      "Build release binary and verify: `cargo build --release`"
    ]
  },

  resources: [
    { title: "clap 4.x Derive Tutorial", url: "https://docs.rs/clap/latest/clap/_derive/index.html", type: "official" },
    { title: "serde Documentation", url: "https://serde.rs/", type: "official" },
    { title: "serde_json Docs", url: "https://docs.rs/serde_json/latest/serde_json/", type: "official" },
    { title: "anyhow Error Handling", url: "https://docs.rs/anyhow/latest/anyhow/", type: "official" },
    { title: "colored — Terminal Colors", url: "https://crates.io/crates/colored", type: "official" },
    { title: "chrono — Date/Time for Rust", url: "https://docs.rs/chrono/latest/chrono/", type: "official" },
    { title: "Command Line Applications in Rust (Book)", url: "https://rust-cli.github.io/book/", type: "book" },
    { title: "Rust std::fs Documentation", url: "https://doc.rust-lang.org/std/fs/index.html", type: "official" },
  ],

  aiCode: `
<p>AI generated this alternative serialization approach using manual JSON. Compare it to the serde approach:</p>

<pre><code class="language-rust">// AI-generated: Manual JSON builder (WITHOUT serde)
struct SimpleTodo {
    id: u32,
    title: String,
    done: bool,
}

impl SimpleTodo {
    fn to_json(&self) -> String {
        format!(
            r#"{{"id":{},"title":"{}","done":{}}}"#,
            self.id,
            self.title.replace('"', r#"\""#),  // basic escaping
            self.done
        )
    }

    fn from_json(s: &str) -> Option&lt;Self&gt; {
        // Very naive parser — only works for simple cases
        let id = s.split("\"id\":").nth(1)?.split(',').next()?.trim().parse().ok()?;
        let title = s.split("\"title\":\"").nth(1)?.split('"').next()?.to_string();
        let done = s.contains("\"done\":true");
        Some(SimpleTodo { id, title, done })
    }
}
</code></pre>

<div class="info-box note">
  <strong>🤖 AI Code Analysis — Manual vs serde:</strong>
  <ol>
    <li>What are 5 cases where the manual <code>from_json</code> would fail or give wrong results?</li>
    <li>The manual <code>to_json</code> does <code>self.title.replace('"', r#"\\""#)</code>. What other characters need escaping in JSON strings?</li>
    <li>The serde approach uses <code>#[derive(Serialize, Deserialize)]</code> — what does this macro generate at compile time?</li>
    <li>When would you prefer manual serialization over serde? (Think: embedded systems, WASM, startup time)</li>
    <li><strong>Verdict:</strong> For this project, why is serde clearly the better choice?</li>
  </ol>
</div>
  `,

  exercises: [
    {
      title: "Add a 'search' Subcommand",
      description: "Extend the Todo app with a `search <query>` subcommand that finds todos by title (case-insensitive substring match). Print matching todos in the same table format as `list`.",
      hint: "Add a new Commands::Search { query: String } variant and filter with `.to_lowercase().contains(&query.to_lowercase())`."
    },
    {
      title: "Add Due Dates",
      description: "Add an optional `--due YYYY-MM-DD` argument to the `add` command. Store it in the Todo struct as `Option<NaiveDate>`. Display it in the list output, and add a `--overdue` flag to list only overdue todos.",
      hint: "Use `chrono::NaiveDate::parse_from_str(&s, \"%Y-%m-%d\")` for parsing. Compare with `Utc::now().date_naive()`."
    },
    {
      title: "Write Unit Tests",
      description: "In models.rs, write `#[cfg(test)] mod tests` with at least these tests: (1) test_add_todo, (2) test_complete_todo, (3) test_remove_todo, (4) test_priority_from_str. Run with `cargo test`.",
      hint: "Use `assert_eq!`, `assert!(store.complete(id))`, and `assert!(store.todos.iter().any(|t| t.id == id))`."
    }
  ],

  quiz: [
    {
      question: "What does the `#[derive(Serialize, Deserialize)]` attribute do to a struct?",
      options: [
        "It creates a constructor new() function automatically",
        "It implements Debug and Display traits",
        "It generates code at compile time to convert the struct to/from JSON, YAML, TOML, etc.",
        "It makes the struct thread-safe by implementing Send and Sync"
      ],
      answer: 2,
      explanation: "serde's derive macros use Rust's procedural macro system to generate serialization/deserialization code at compile time. The generated code is zero-cost: no reflection, no runtime overhead. The same derive works for any serde-compatible format: JSON, YAML, TOML, MessagePack, etc."
    },
    {
      question: "What does `anyhow::Context::with_context()` add to error handling?",
      options: [
        "It catches panics and converts them to Results",
        "It adds a descriptive message to an error, showing what operation failed",
        "It retries the operation on failure",
        "It logs the error to a file"
      ],
      answer: 1,
      explanation: "`.with_context(|| \"Failed to read file\")` wraps the error with additional context. When displayed, you see both the context message AND the root cause. This is crucial for debugging: 'Failed to read todos.json: No such file or directory' is far better than just 'No such file or directory'."
    }
  ]
};
