// ═══════════════════════════════════════════════════════════════
// DAY 1 — PROJECT 1: Complete Dev Environment Setup
// Date: Monday, June 8, 2026 | Phase 1, Week 1
// ═══════════════════════════════════════════════════════════════

export default {
  day: 1,
  date: "2026-06-08",
  phase: 1,
  week: 1,
  weekday: "Monday",
  type: "project",
  title: "PROJECT 1: Complete Dev Environment Setup",
  shortTitle: "Dev Environment",
  description: "Set up the complete development environment for 60 days of Rust + AI Engineering. This is your launch day.",
  topics: ["rust-toolchain", "python-env", "vs-code", "ai-coding-tools", "git"],
  estimatedTime: "4 hours",
  difficulty: "beginner",
  techPills: ["rust", "python"],

  objectives: [
    "Install Rust via rustup and verify the toolchain (rustc, cargo, clippy, rustfmt)",
    "Set up Python 3.11+ environment with uv or conda and install all required packages",
    "Configure VS Code with Rust Analyzer, Pylance, GitHub Copilot, and AI extensions",
    "Clone the curriculum repository and run your first Rust Hello World program",
    "Configure Git, GitHub SSH keys, and set up a learning portfolio repository",
    "Install and test all AI coding assistants: Copilot, Codeium, or Continue.dev"
  ],

  theory: `
<h3>Welcome to Day 1 — Your 60-Day Journey Begins</h3>
<p>Today is about foundations. A well-configured development environment will save you hundreds of hours over the next 60 days. We're setting up for <strong>three programming ecosystems simultaneously</strong>: Rust, Python, and their AI/ML toolchains.</p>

<div class="info-box important">⚠️ <strong>Don't skip this day.</strong> Every subsequent project assumes this environment is correctly set up. Take the full 4 hours if needed.</div>

<h3>1. Installing Rust</h3>
<p>Rust is installed via <strong>rustup</strong> — the official Rust toolchain manager. It handles multiple Rust versions, targets (for WASM, embedded, etc.), and components.</p>

<pre><code class="language-bash"># Install rustup (Linux/macOS)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# After installation, reload shell or run:
source ~/.cargo/env

# Verify installation
rustc --version    # e.g., rustc 1.78.0
cargo --version    # e.g., cargo 1.78.0
rustup --version

# Install important components
rustup component add clippy rustfmt rust-src rust-analyzer
rustup component add llvm-tools-preview  # for cargo-llvm-cov

# Install essential cargo tools
cargo install cargo-watch cargo-expand cargo-edit cargo-audit
cargo install cargo-nextest  # faster test runner
cargo install just           # like make, but better</code></pre>

<div class="info-box tip">💡 <strong>Tip:</strong> Run <code>rustup update</code> weekly to stay on the latest stable release. Rust releases every 6 weeks!</div>

<h3>2. Understanding rustup Components</h3>
<table class="comparison-table">
  <tr><th>Component</th><th>Purpose</th><th>When You Need It</th></tr>
  <tr class="highlight"><td><code>clippy</code></td><td>Rust's official linter — catches hundreds of common mistakes</td><td>Always — run before every commit</td></tr>
  <tr><td><code>rustfmt</code></td><td>Auto-formats Rust code to the community standard</td><td>Always — auto-format on save</td></tr>
  <tr><td><code>rust-analyzer</code></td><td>Language server — IDE completions, refactoring, errors</td><td>Always — VS Code extension uses this</td></tr>
  <tr><td><code>rust-src</code></td><td>Rust standard library source code</td><td>For debugging, IDE jump-to-definition</td></tr>
  <tr><td><code>llvm-tools</code></td><td>Code coverage and profiling tools</td><td>Week 2+ for testing</td></tr>
</table>

<h3>3. Setting Up Python</h3>
<p>We'll use <strong>uv</strong> — the blazing-fast Python package manager written in Rust — or alternatively <strong>conda/mamba</strong>. Python 3.11 minimum, 3.12 preferred.</p>

<pre><code class="language-bash"># Option A: Using uv (recommended — written in Rust, 10-100x faster than pip)
curl -LsSf https://astral.sh/uv/install.sh | sh

# Create a virtual environment for the course
uv venv rust-ai-course
source rust-ai-course/bin/activate  # Linux/macOS

# Install all required packages
uv pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121
uv pip install tensorflow
uv pip install transformers datasets peft trl
uv pip install langchain langchain-openai langchain-community
uv pip install faiss-cpu chromadb
uv pip install ragas
uv pip install qiskit qiskit-aer pennylane
uv pip install jupyter jupyterlab ipywidgets
uv pip install numpy pandas matplotlib seaborn scikit-learn
uv pip install aiohttp aiofiles httpx
uv pip install mypy pyright ruff black isort

# Option B: Using conda
conda create -n rust-ai python=3.12 -y
conda activate rust-ai
conda install pytorch torchvision torchaudio pytorch-cuda=12.1 -c pytorch -c nvidia -y</code></pre>

<h3>4. VS Code Configuration</h3>
<p>Install these extensions in this exact order:</p>

<pre><code class="language-bash"># Install VS Code extensions via CLI
code --install-extension rust-lang.rust-analyzer
code --install-extension tamasfe.even-better-toml
code --install-extension serayuzgur.crates
code --install-extension vadimcn.vscode-lldb         # Rust debugger
code --install-extension ms-python.python
code --install-extension ms-python.pylance
code --install-extension ms-python.black-formatter
code --install-extension github.copilot              # if you have subscription
code --install-extension continue.continue           # free AI assistant
code --install-extension usernamehw.errorlens
code --install-extension gruntfuggly.todo-tree</code></pre>

<p>Add this to your <code>settings.json</code> (Ctrl+Shift+P → "Open User Settings JSON"):</p>

<pre><code class="language-json">{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": null,
  "[rust]": {
    "editor.defaultFormatter": "rust-lang.rust-analyzer",
    "editor.formatOnSave": true
  },
  "[python]": {
    "editor.defaultFormatter": "ms-python.black-formatter"
  },
  "rust-analyzer.checkOnSave.command": "clippy",
  "rust-analyzer.cargo.features": "all",
  "rust-analyzer.hints.enabled": true,
  "python.analysis.typeCheckingMode": "basic",
  "files.autoSave": "onWindowChange",
  "terminal.integrated.fontSize": 14,
  "editor.fontSize": 14,
  "editor.fontFamily": "'JetBrains Mono', 'Fira Code', monospace",
  "editor.fontLigatures": true
}</code></pre>

<h3>5. Your First Rust Program</h3>
<p>Let's verify everything works with a slightly more interesting Hello World:</p>

<pre><code class="language-bash"># Create your first Rust project
cargo new hello-rust-ai
cd hello-rust-ai</code></pre>

<p>Edit <code>src/main.rs</code>:</p>

<pre><code class="language-rust">fn main() {
    // Rust's println! is a macro, not a function
    let name = "Thomas";
    let day = 1;
    let journey = vec!["Rust", "Python", "AI", "Blockchain", "Quantum"];

    println!("🦀 Welcome, {}! Day {} of 60 begins now.", name, day);
    println!("\\nYour 60-day journey covers:");

    for (i, topic) in journey.iter().enumerate() {
        println!("  {}. {}", i + 1, topic);
    }

    // Rust's type system catches errors at compile time
    let learning_hours: u32 = 60 * 3; // ~180 hours total
    println!("\\n⚡ Estimated learning: {} hours across 60 days", learning_hours);
    println!("🚀 Let's go!");
}</code></pre>

<pre><code class="language-bash">cargo run    # Compile and run
cargo clippy # Check for common mistakes
cargo fmt    # Auto-format the code</code></pre>

<h3>6. AI Coding Tools Setup</h3>
<p>Understanding AI-generated code is a core skill in this curriculum. Set up these tools:</p>

<ul>
  <li><strong><a href="https://github.com/continuedev/continue" target="_blank">Continue.dev</a></strong> — Free, open-source AI coding assistant for VS Code. Supports Claude, GPT-4, Llama, and local models.</li>
  <li><strong><a href="https://github.com/features/copilot" target="_blank">GitHub Copilot</a></strong> — Industry-standard AI pair programmer. Student/educator plans available free.</li>
  <li><strong><a href="https://www.cursor.com/" target="_blank">Cursor</a></strong> — AI-native code editor (VS Code fork). The best tool for understanding AI-generated code.</li>
  <li><strong><a href="https://aider.chat/" target="_blank">Aider</a></strong> — Command-line AI coding assistant. Great for large refactors.</li>
</ul>

<div class="info-box note">📌 <strong>AI Code Reading Philosophy:</strong> Throughout this course, we'll regularly pause to analyze AI-generated code. The goal isn't just to use AI tools, but to <em>deeply understand</em> what they produce — why choices were made, what could go wrong, and how to improve it.</div>

<h3>7. Git & Portfolio Setup</h3>
<pre><code class="language-bash"># Configure Git globally
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
git config --global init.defaultBranch main

# Generate SSH key for GitHub
ssh-keygen -t ed25519 -C "your@email.com"
cat ~/.ssh/id_ed25519.pub  # Copy this to GitHub → Settings → SSH Keys

# Create your portfolio repo
mkdir rust-ai-portfolio && cd rust-ai-portfolio
git init
git remote add origin git@github.com:yourusername/rust-ai-portfolio.git</code></pre>
  `,

  project: {
    icon: "🚀",
    num: 1,
    title: "Complete Dev Environment Setup",
    requirements: [
      "Rust 1.78+ installed via rustup with clippy, rustfmt, rust-analyzer components",
      "Python 3.11+ with uv or conda virtual environment",
      "All ML packages: PyTorch, TensorFlow, Transformers, LangChain, Qiskit",
      "VS Code with all required extensions configured",
      "AI coding assistant (Continue.dev, Copilot, or Cursor) active and working",
      "Git configured with SSH keys and portfolio repo created"
    ],
    deliverables: [
      "Screenshot of `rustc --version` and `cargo --version` output",
      "Hello Rust AI program compiled and running (`cargo run`)",
      "Screenshot of VS Code with Rust Analyzer highlighting and hints active",
      "Python environment with `import torch; print(torch.__version__)` working",
      "Portfolio GitHub repo with Day 1 folder committed",
      "AI coding assistant responding to a simple Rust question"
    ],
    steps: [
      "Install rustup via the official install script and verify with `rustc --version`",
      "Add all rustup components: `rustup component add clippy rustfmt rust-src rust-analyzer`",
      "Install essential cargo tools: cargo-watch, cargo-expand, cargo-edit, cargo-audit",
      "Install uv (or conda), create a virtual environment, and install all Python packages",
      "Install VS Code extensions in the listed order and configure settings.json",
      "Set up Continue.dev or GitHub Copilot — ask it 'Explain Rust ownership in one paragraph'",
      "Create and run the Hello Rust AI program, clean it up with `cargo fmt` and `cargo clippy`",
      "Configure Git, generate SSH keys, add to GitHub, create portfolio repo",
      "Create a Day 1 folder in your portfolio with notes and commit everything"
    ]
  },

  resources: [
    { title: "rustup Official Site", url: "https://rustup.rs/", type: "official" },
    { title: "The Rust Book — Getting Started", url: "https://doc.rust-lang.org/book/ch01-00-getting-started.html", type: "official" },
    { title: "uv — Fast Python Package Manager", url: "https://docs.astral.sh/uv/", type: "tool" },
    { title: "rust-analyzer VS Code Extension", url: "https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer", type: "tool" },
    { title: "Continue.dev — Free AI Coding Assistant", url: "https://continue.dev/", type: "tool" },
    { title: "Cursor AI Editor", url: "https://www.cursor.com/", type: "tool" },
    { title: "GitHub Copilot", url: "https://github.com/features/copilot", type: "tool" },
    { title: "Aider — AI Coding in Terminal", url: "https://aider.chat/", type: "tool" },
    { title: "cargo-watch — Auto-rebuild on save", url: "https://crates.io/crates/cargo-watch", type: "tool" },
    { title: "PyTorch — Get Started", url: "https://pytorch.org/get-started/locally/", type: "official" },
    { title: "TensorFlow Installation Guide", url: "https://www.tensorflow.org/install", type: "official" },
    { title: "Qiskit Installation", url: "https://docs.quantum.ibm.com/start/install", type: "official" },
    { title: "Jon Gjengset — Crust of Rust: Intro", url: "https://www.youtube.com/watch?v=rAl-9HwD858", type: "video" }
  ],

  aiCode: `
<p>Below is AI-generated Rust code. Your task: <strong>read it, understand every line, then identify 2 improvements.</strong></p>

<pre><code class="language-rust">// AI-generated: A simple environment checker
use std::process::Command;

fn check_tool(tool: &str, version_flag: &str) -> Result&lt;String, String&gt; {
    Command::new(tool)
        .arg(version_flag)
        .output()
        .map_err(|e| format!("{tool} not found: {e}"))
        .map(|out| {
            String::from_utf8_lossy(&out.stdout)
                .lines()
                .next()
                .unwrap_or("unknown")
                .to_string()
        })
}

fn main() {
    let tools = [
        ("rustc", "--version"),
        ("cargo", "--version"),
        ("python3", "--version"),
        ("git", "--version"),
    ];

    println!("🔍 Environment Check:");
    for (tool, flag) in &tools {
        match check_tool(tool, flag) {
            Ok(version) => println!("  ✅ {tool}: {version}"),
            Err(msg)    => println!("  ❌ {msg}"),
        }
    }
}</code></pre>

<div class="info-box note">
  <strong>🤖 Analyze this AI code:</strong>
  <ol style="margin-top:0.5rem">
    <li>What does <code>&amp;str</code> vs <code>String</code> mean in the function signature?</li>
    <li>What is <code>map_err</code> doing? Why not use <code>if let Err(...)</code>?</li>
    <li>What happens if <code>stdout</code> contains non-UTF8 bytes? Is this safe?</li>
    <li>What's the <code>&amp;</code> in <code>for (tool, flag) in &amp;tools</code>?</li>
    <li><strong>Improvement 1:</strong> The <code>unwrap_or("unknown")</code> silently hides errors. How would you improve this?</li>
    <li><strong>Improvement 2:</strong> stderr is ignored. How would you capture both stdout and stderr?</li>
  </ol>
</div>
  `,

  exercises: [
    {
      title: "Verify Your Rust Installation",
      description: "Run `cargo new hello-rust`, write the enhanced Hello World program from the guide, run `cargo run`, `cargo clippy`, and `cargo fmt`. Fix any clippy warnings.",
      hint: "Clippy may suggest using `for (i, topic) in journey.iter().enumerate()` — this is the idiomatic Rust way."
    },
    {
      title: "Python Environment Test",
      description: "In your Python environment, run: `import torch; import tensorflow as tf; import qiskit; print(torch.__version__, tf.__version__, qiskit.__version__)`. All three should work without errors.",
      hint: "If TensorFlow fails on Linux, try `pip install tensorflow-cpu` for a CPU-only version first."
    },
    {
      title: "Extend the AI-Generated Code",
      description: "Take the AI-generated environment checker code above and extend it to: (1) also check 'python3 -m pip --version', (2) capture stderr as well as stdout, (3) return both in the Ok() case.",
      hint: "Use `output.stderr` alongside `output.stdout`, and combine them with `String::from_utf8_lossy(&output.stderr)`."
    }
  ],

  quiz: [
    {
      question: "What command installs the Rust toolchain on Linux/macOS?",
      options: [
        "sudo apt install rust",
        "curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh",
        "brew install rust",
        "npm install -g rust"
      ],
      answer: 1,
      explanation: "rustup is the official Rust toolchain installer. It manages multiple Rust versions and components. Never use system package managers for Rust as they often install outdated versions."
    },
    {
      question: "Which cargo component provides inline code hints, auto-complete, and go-to-definition in VS Code?",
      options: ["clippy", "rustfmt", "rust-analyzer", "cargo-watch"],
      answer: 2,
      explanation: "rust-analyzer is the Language Server Protocol (LSP) implementation for Rust. It powers all IDE features in VS Code. It's installed as a rustup component AND as a VS Code extension."
    },
    {
      question: "What does `cargo clippy` do?",
      options: [
        "Formats your Rust code to the standard style",
        "Compiles your project for release",
        "Runs additional lint checks beyond the compiler, catching common mistakes and anti-patterns",
        "Updates your cargo dependencies"
      ],
      answer: 2,
      explanation: "clippy is Rust's official linter with 600+ lint checks. It catches inefficient patterns, potential bugs, and non-idiomatic code. Always run `cargo clippy -- -D warnings` before committing."
    },
    {
      question: "In the AI-generated environment checker, what does `map_err(|e| format!(...))` do?",
      options: [
        "Converts an Ok value to an Err",
        "Transforms the error type inside a Result without changing Ok values",
        "Unwraps the Result, panicking on error",
        "Logs the error to stderr"
      ],
      answer: 1,
      explanation: "`map_err` applies a function to the Err variant of a Result, leaving Ok unchanged. Here it converts `std::io::Error` to a formatted `String` error message. It's the functional alternative to `match`."
    }
  ]
};
