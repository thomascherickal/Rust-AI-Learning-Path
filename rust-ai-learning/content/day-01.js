// ═══════════════════════════════════════════════════════════════
// DAY 1 — Restructured Lesson
// Phase 1, Week 1
// ═══════════════════════════════════════════════════════════════

export default {
  day: 1,
  date: "2026-06-12",
  phase: 1,
  week: 1,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 1: Complete Dev Environment Setup & Docker Containerization",
  shortTitle: "Dev & Docker Setup",
  description: "Set up the complete development environment for 40 days of Rust + AI Engineering, configure Docker, and establish base toolchains.",
  topics: ["rust-toolchain", "python-env", "docker", "vs-code", "ai-coding-tools", "git"],
  estimatedTime: "4 hours",
  difficulty: "beginner",
  techPills: ["rust", "python", "docker"],

  objectives: [
    "Install Rust via rustup and verify the toolchain (rustc, cargo, clippy, rustfmt)",
    "Install Docker container engine and verify service functionality",
    "Set up Python 3.11+ environment with uv or conda and install required packages (PyTorch, LlamaIndex, LiteLLM, FastAPI)",
    "Configure VS Code with Rust Analyzer, Pylance, and Continue/Copilot AI extensions",
    "Configure Git and SSH keys for your learning portfolio repository",
    "Verify the environment by running a simple Rust environment checker"
  ],

  theory: `
<h3>Welcome to Day 1 — Your 40-Day Journey Begins</h3>
<p>Today is about foundations. A well-configured development environment will save you hundreds of hours over the next 40 days. We're setting up for three programming ecosystems simultaneously: Rust, Python, and Docker containerization.</p>

<div class="info-box important">⚠️ <strong>Don't skip this day.</strong> Every subsequent project assumes this environment is correctly set up. Take the full 4 hours if needed.</div>

<h3>1. Installing Rust</h3>
<p>Rust is installed via <strong>rustup</strong> — the official Rust toolchain manager. It handles multiple Rust versions, targets, and components.</p>

<pre><code class="language-bash"># Install rustup (Linux/macOS)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# After installation, reload shell or run:
source ~/.cargo/env

# Verify installation
rustc --version
cargo --version

# Install important components
rustup component add clippy rustfmt rust-analyzer

# Install essential cargo tools
cargo install cargo-watch cargo-expand
cargo install cargo-nextest  # faster test runner</code></pre>

<h3>2. Installing Docker</h3>
<p>Docker is essential for modern containerized deployments. Install the Docker Engine and verify you can run container workloads.</p>

<pre><code class="language-bash"># Install Docker (Ubuntu example)
sudo apt-get update
sudo apt-get install docker.io docker-compose -y

# Enable and start Docker service
sudo systemctl enable --now docker

# Add your user to the docker group (avoids needing sudo)
sudo usermod -aG docker $USER
# Log out and back in for group changes to apply

# Verify installation
docker run hello-world</code></pre>

<h3>3. Setting Up Python & Package Stack</h3>
<p>We will use <strong>uv</strong> — the blazing-fast Python package manager written in Rust. It's much faster than standard pip.</p>

<pre><code class="language-bash"># Install uv
curl -LsSf https://astral.sh/uv/install.sh | sh

# Create a virtual environment
uv venv rust-ai-course
source rust-ai-course/bin/activate

# Install course packages
uv pip install torch torchvision torchaudio
uv pip install transformers datasets peft trl
uv pip install langchain langchain-openai langchain-community
uv pip install llama-index litellm
uv pip install faiss-cpu chromadb
uv pip install ragas
uv pip install fastapi pydantic uvicorn httpx
uv pip install numpy pandas polars
uv pip install mypy ruff black</code></pre>

<h3>4. VS Code Configuration</h3>
<p>Install the following extensions to support Rust, Python, and Docker development:</p>
<ul>
  <li><code>rust-lang.rust-analyzer</code></li>
  <li><code>tamasfe.even-better-toml</code></li>
  <li><code>vadimcn.vscode-lldb</code> (Debugger)</li>
  <li><code>ms-python.python</code></li>
  <li><code>ms-azuretools.vscode-docker</code></li>
  <li><code>continue.continue</code> or <code>github.copilot</code></li>
</ul>
  `,

  project: {
    icon: "🐳",
    num: 1,
    title: "Complete Dev Environment Setup & Docker Containerization",
    requirements: [
      "Rust 1.78+ installed via rustup with clippy, rustfmt, rust-analyzer",
      "Docker Engine active and hello-world container successfully run",
      "Python 3.11+ environment with PyTorch, LlamaIndex, LiteLLM, and FastAPI installed",
      "VS Code configured with Rust Analyzer, Python, and Docker extensions",
      "Git configured with SSH keys and learning portfolio repository created"
    ],
    deliverables: [
      "Terminal output of `rustc --version` and `docker --version`",
      "Successful run of `docker run hello-world` container",
      "Python environment verification running `import torch; print(torch.__version__)`",
      "First hello-world Rust program compiled and run via Cargo",
      "Portfolio Git repository containing a base Dockerfile"
    ],
    steps: [
      "Install rustup, Cargo, and configure your Rust components",
      "Install Docker Engine on your operating system and verify the service status",
      "Install the uv package manager, create a virtual environment, and install PyTorch, FastAPI, LlamaIndex, LiteLLM, and Polars",
      "Install VS Code extensions and verify that rust-analyzer highlights code",
      "Create a new Rust project `cargo new hello-rust-ai`, run `cargo run` and check with `cargo clippy`",
      "Set up your learning portfolio repository and push your initial day-1 notes"
    ]
  },

  resources: [
    { title: "rustup Official Site", url: "https://rustup.rs/", type: "official" },
    { title: "The Rust Book — Getting Started", url: "https://doc.rust-lang.org/book/ch01-00-getting-started.html", type: "official" },
    { title: "uv — Fast Python Package Manager", url: "https://docs.astral.sh/uv/", type: "tool" },
    { title: "Docker Official Documentation", url: "https://docs.docker.com/", type: "official" },
    { title: "rust-analyzer VS Code Extension", url: "https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer", type: "tool" },
    { title: "Continue.dev — Free AI Coding Assistant", url: "https://continue.dev/", type: "tool" },
    { title: "GitHub Copilot", url: "https://github.com/features/copilot", type: "tool" },
    { title: "PyTorch — Get Started", url: "https://pytorch.org/get-started/locally/", type: "official" },
    { title: "Jon Gjengset — Crust of Rust: Intro", url: "https://www.youtube.com/watch?v=rAl-9HwD858", type: "video" },
    { title: "Docker Get Started Tutorial", url: "https://docs.docker.com/get-started/", type: "official" }
  ],

  aiCode: `
<p>Below is AI-generated Rust code for checking the local toolchain. Analyze it and identify two potential improvements.</p>

<pre><code class="language-rust">// AI-generated environment checker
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
        ("docker", "--version"),
        ("python3", "--version"),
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
    <li>What happens if <code>stdout</code> contains non-UTF8 bytes? Is this safe?</li>
    <li><strong>Improvement 1:</strong> The <code>unwrap_or("unknown")</code> silently hides errors. How would you improve this?</li>
    <li><strong>Improvement 2:</strong> stderr is ignored. How would you capture both stdout and stderr in your error message?</li>
  </ol>
</div>
  `,

  exercises: [
    {
      title: "Verify Your Rust & Docker Installation",
      description: "Run `cargo new hello-rust`, execute `cargo run`, and format using `cargo fmt`. Verify you can pull and run `docker run hello-world` container.",
      hint: "Make sure your user belongs to the `docker` group so you don't need `sudo` for every command."
    },
    {
      title: "Python Packages Verification",
      description: "In your virtual environment, run a script to import torch, fastapi, llamaindex, and litellm, printing their library locations.",
      hint: "Use `import torch; print(torch.__file__)` to confirm libraries are loaded from the virtual environment."
    }
  ],

  quiz: [
    {
      question: "What utility installs and manages Rust compiler versions and components?",
      options: ["apt-get", "cargo", "rustup", "pip"],
      answer: 2,
      explanation: "rustup is the official toolchain installer and manager for Rust. Cargo is the build system and package manager, not the compiler installer."
    },
    {
      question: "Which of the following packages is the fast Python package manager written in Rust?",
      options: ["poetry", "uv", "conda", "pipenv"],
      answer: 1,
      explanation: "uv is a fast Python package installer and resolver written in Rust by Astral, serving as a drop-in replacement for pip."
    }
  ]
};
