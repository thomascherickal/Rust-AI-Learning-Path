// ═══════════════════════════════════════════════════════════════
// DAY 86 — Lesson: Open Source Contribution & Community Building
// Phase 8, Week 18 | Monday | 3 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 86, phase: 8, week: 18,
  weekday: "Monday",
  type: "lesson",
  title: "Open Source Contribution & AI Community Building",
  shortTitle: "Open Source & Community",
  description: "Make meaningful open source contributions to AI projects, build a reputation in the AI community, and leverage open source as a career accelerator — not just a resume bullet point.",
  topics: ["open-source-contribution", "community-building", "github-contribution", "ai-community", "conference-speaking"],
  estimatedTime: "3 hours",
  difficulty: "beginner",
  techPills: ["python", "rust"],

  objectives: [
    "Identify 5 AI open source projects where you can make meaningful contributions — not just documentation fixes, but real code contributions aligned with your skills",
    "Make your first pull request to an AI framework: follow the contributor guide, set up the dev environment, write tests, and submit a well-documented PR",
    "Write a companion blog post to your PR: 'How I contributed to [project] and what I learned' — this amplifies the contribution's career impact 10x",
    "Join and contribute to AI communities: Hugging Face Discord, LangChain Discord, Local AI community forums — become a recognisable name by helping others",
    "Submit a talk proposal to an AI meetup or conference: learn the CFP (Call for Papers) format and what makes a winning proposal",
    "Build a 'satellite' reputation: get listed on contributors pages, get mentioned in release notes, and build relationships with maintainers"
  ],

  theory: `<h3>1. Contribution Strategy: Where Your Skills Are Most Valuable</h3>
<p>Most contributors make documentation fixes. To stand out, contribute code that uses your specific skills. Your Rust + AI combination is rare and valuable to these projects:</p>

<table class="comparison-table">
  <tr><th>Project</th><th>Where to Contribute</th><th>Your Advantage</th></tr>
  <tr><td>Candle (HuggingFace)</td><td>New model implementations, CUDA kernels, performance benchmarks</td><td>Rust skills rare; ML model knowledge from this course</td></tr>
  <tr><td>mistral.rs</td><td>New model support, quantization improvements, documentation</td><td>Rust + LLM knowledge; active project needing contributors</td></tr>
  <tr><td>llama.cpp</td><td>New backend support, quantization methods, WASM improvements</td><td>Systems performance knowledge; C/C++ similar to Rust mindset</td></tr>
  <tr><td>LangChain / LangGraph</td><td>Python integrations, new tool wrappers, documentation</td><td>RAG and agent knowledge from course; Python skills</td></tr>
  <tr><td>RAGAS</td><td>New evaluation metrics, bug fixes, documentation improvements</td><td>LLM evaluation expertise from Day 66</td></tr>
  <tr><td>vLLM</td><td>Documentation, performance tests, new model support</td><td>Serving infrastructure knowledge; Python proficiency</td></tr>
</table>

<h3>2. The First PR: Step-by-Step</h3>
<pre><code class="language-bash"># Step 1: Fork the repository on GitHub

# Step 2: Clone your fork
git clone https://github.com/YOUR_USERNAME/candle
cd candle

# Step 3: Add the upstream remote (official repo)
git remote add upstream https://github.com/huggingface/candle

# Step 4: Create a feature branch (NEVER commit to main)
git checkout -b feat/add-phi4-mini-model

# Step 5: Set up the dev environment
# Read CONTRIBUTING.md carefully — this is mandatory
cat CONTRIBUTING.md

# For Rust projects:
cargo build
cargo test   # Run all tests before making changes

# Step 6: Make your changes
# Write code + tests + documentation

# Step 7: Run the test suite
cargo test
cargo clippy -- -D warnings   # Linting
cargo fmt                      # Formatting

# Step 8: Commit with a clear message
git add -A
git commit -m "feat: add Phi-4-mini model implementation

- Add model config in candle-transformers/src/models/phi4.rs
- Add tokenizer handling for Phi-4 chat template
- Add example in candle-examples/examples/phi4/
- Add benchmark in benches/phi4.rs

Closes #1234"

# Step 9: Push to your fork
git push origin feat/add-phi4-mini-model

# Step 10: Open a Pull Request on GitHub
# Title: "feat: add Phi-4-mini model implementation"
# Body: follow the PR template if one exists</code></pre>

<h3>3. Writing a Compelling PR Description</h3>
<pre><code class="language-markdown">## What This PR Does

Adds Phi-4-mini model support to candle-transformers, enabling inference of 
Microsoft's 3.8B parameter model with the existing Candle infrastructure.

## Why This Is Needed

Phi-4-mini is currently one of the best-performing open models at the 3B parameter 
range (91% on GSM8K), and there are multiple open issues requesting its support 
(#1234, #1189, #1201).

## Changes Made

- \`candle-transformers/src/models/phi4.rs\`: New model implementation
- \`candle-examples/examples/phi4/main.rs\`: Example showing text generation
- \`benches/phi4.rs\`: Benchmark comparing performance to llama.cpp reference

## Testing

- Tested on NVIDIA RTX 3080 (10GB VRAM)
- Tested on Apple M2 (CPU only)
- Unit tests added for: attention layer, MLP layer, and full forward pass

## Benchmarks

| Hardware | Tokens/sec | Memory |
|----------|-----------|--------|
| RTX 3080 | 48 t/s   | 4.2 GB |
| M2 Mac   | 12 t/s   | 3.8 GB |

Reference (llama.cpp Q4_K_M): 45 t/s on RTX 3080.

## Screenshots / Output

\`\`\`
$ cargo run --example phi4 -- --prompt "Explain Rust ownership"
[Model output here]
\`\`\`</code></pre>

<h3>4. CFP (Call for Papers) Winning Proposal Template</h3>
<pre><code class="language-text">TALK TITLE: 
"From 68% to 83%: Fine-Tuning a 7B LLM on a Consumer GPU"
(specific numbers + accessible hardware → high engagement)

ABSTRACT (200 words):
Large language models are transforming enterprise software, but GPT-4 costs make 
production deployment prohibitive for many use cases. In this talk, I'll share exactly 
how I fine-tuned Phi-4-mini — a 3.8B parameter model — using QLoRA on a single RTX 3080, 
achieving 83% domain accuracy vs 68% for the base model, at 1/650th the cost of GPT-4.

The talk covers: why QLoRA works (the math you actually need), building a domain dataset 
with automatic quality filters, DPO preference alignment without a reward model, and 
deploying the fine-tuned model with vLLM behind an OpenAI-compatible API.

Attendees will leave with: a complete fine-tuning pipeline they can run today, a clear 
decision framework for when fine-tuning beats RAG, and an understanding of the gotchas 
that trip up most first-time fine-tuners.

TALK STRUCTURE (30 minutes):
- 5 min: The problem (cost of GPT-4 at scale, what fine-tuning gives you)
- 10 min: The implementation (QLoRA + DPO, live demo or pre-recorded)
- 10 min: Results, benchmarks, and production deployment
- 5 min: Q&A

TARGET AUDIENCE: ML engineers and senior developers exploring LLM fine-tuning</code></pre>`,

  exercises: [
    {
      title: "Make Your First AI Open Source Contribution",
      description: "Choose one project from the contribution table. Find a good first issue: look for labels 'good first issue', 'help wanted', or 'documentation'. Set up the development environment following CONTRIBUTING.md exactly. Make a meaningful contribution: either fix a bug, add a feature, improve documentation with an actual working code example you tested, or add a model that's missing. Submit a PR with: (1) a clear title using conventional commits format (feat:, fix:, docs:), (2) a description following the template above, (3) passing CI (ensure tests pass locally before pushing). Write a companion blog post: '5 Things I Learned Contributing to [Project]' — publish on your blog and share on LinkedIn.",
      hint: "For a first contribution to Candle: look at their examples/README.md — several models listed don't have examples yet. Adding a missing example for a model (e.g., Gemma-3, Phi-4-mini) is meaningful, testable, and appreciated. For RAGAS: look at their GitHub issues for 'good first issue' — documentation improvements for new metrics or new evaluator integration examples are always welcome. For a Rust beginner contribution to llama.cpp bindings: the Python binding llama-cpp-python often has issues requesting support for new GGUF features."
    },
    {
      title: "Submit a Talk Proposal to an AI Meetup",
      description: "Find 3 AI meetups or conferences accepting talk proposals: search Eventbrite, Meetup.com, or Luma for 'AI engineering', 'LLM', 'MLOps' in your city or as virtual events. Also check: PyCon, NeurIPS workshops, ICLR workshops, local Python user groups, and AI-specific events like AI Engineer Summit. Write a complete talk proposal using the template above for your best project (recommend: the fine-tuning tutorial or the local AI platform). Submit to all 3 with customised abstracts for each event's audience. Even if rejected, the proposal writing practice is valuable. Document: which events you submitted to, what the CFP deadline was, and what feedback (if any) you received.",
      hint: "Good events for first-time speakers: local meetups (much more accessible than conferences), virtual AI engineering events (e.g., AI Engineering Summit), and workshop tracks at major conferences (easier to get accepted than main track). Your unique angle: Rust + AI is genuinely rare and interesting to most AI engineering audiences. Talk titles that work: specific + outcome-focused. 'Lessons from fine-tuning 5 LLMs' > 'An Introduction to Fine-Tuning'. Make sure your examples are reproducible — provide a Colab notebook link in the proposal."
    }
  ],

  resources: [
    { title: "How to Contribute to Open Source — GitHub Guide", url: "https://opensource.guide/how-to-contribute/", type: "official" },
    { title: "Candle Contributing Guide", url: "https://github.com/huggingface/candle/blob/main/CONTRIBUTING.md", type: "official" },
    { title: "First Contributions — Practice PRs", url: "https://github.com/firstcontributions/first-contributions", type: "tool" },
    { title: "AI Engineer Summit — CFP", url: "https://www.ai.engineer/", type: "official" },
    { title: "Conventional Commits Spec", url: "https://www.conventionalcommits.org/", type: "official" },
    { title: "Open Source AI Leaderboard on HuggingFace", url: "https://huggingface.co/open-llm-leaderboard", type: "tool" },
    { title: "mistral.rs — Contributing Guide", url: "https://github.com/EricLBuehler/mistral.rs/blob/master/CONTRIBUTING.md", type: "official" },
    { title: "RAGAS — Contributing Guide", url: "https://github.com/explodinggradients/ragas/blob/main/CONTRIBUTING.md", type: "official" },
    { title: "How to Write a Good Git Commit Message", url: "https://cbea.ms/git-commit/", type: "article" },
    { title: "CFP Land — Curated List of Conference CFPs", url: "https://cfpland.com/", type: "tool" }
  ],

  quiz: [
    {
      question: "When contributing to an open source AI project, why is writing a companion blog post about the contribution more impactful for your career than the PR itself?",
      options: [
        "Blog posts get indexed by Google, while pull requests are not searchable",
        "The PR demonstrates you can write code. The blog post demonstrates you can explain complex technical work clearly — a critical senior engineer skill. It also amplifies the reach: thousands of people read the blog post vs hundreds who see the PR, making the contribution visible to people who'd never browse the project's GitHub",
        "Blog posts are required by most open source projects as part of their contributor license agreement",
        "GitHub PRs are often deleted when branches are merged, while blog posts are permanent"
      ],
      answer: 1,
      explanation: "This is the 'learn in public' principle. A PR proves you can implement — but it's only visible to people actively browsing that project's GitHub repository. A blog post titled 'How I Added Phi-4-mini Support to HuggingFace Candle' gets: indexed by Google ('phi4 candle' searches), shared in the HuggingFace Discord, retweeted by the project maintainers, and read by your LinkedIn followers. Each reader is a potential hiring manager, collaborator, or mentee. The compound effect: 5 open source contributions × 5 blog posts = a content moat that generates inbound opportunities for years. The blog post also demonstrates a skill that's highly valued at senior levels: technical communication — the ability to explain what you built, why you built it that way, and what tradeoffs you made."
    }
  ]
};
