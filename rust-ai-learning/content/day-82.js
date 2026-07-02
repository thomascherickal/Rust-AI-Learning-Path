// ═══════════════════════════════════════════════════════════════
// DAY 82 — Lesson: Portfolio Building & GitHub Presence
// Phase 8, Week 17 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 82, phase: 8, week: 17,
  weekday: "Tuesday",
  type: "lesson",
  title: "Portfolio Building: GitHub Profile, Project READMEs & AI Demo Apps",
  shortTitle: "Portfolio Building",
  description: "Build a compelling AI engineering portfolio: optimise your GitHub profile, write exceptional project READMEs, deploy demo apps to Hugging Face Spaces and Render, and create a personal AI portfolio website.",
  topics: ["github-profile", "readme-writing", "hf-spaces", "portfolio-website", "demo-deployment", "open-source-contribution"],
  estimatedTime: "4 hours",
  difficulty: "beginner",
  techPills: ["python", "ai"],

  objectives: [
    "Create a GitHub profile README that showcases your AI/ML expertise, current projects, and skill stack with real-time stats badges",
    "Write exceptional project READMEs following the inverted pyramid structure: demo GIF first, 1-sentence value proposition, then technical details",
    "Deploy 2-3 demo apps to Hugging Face Spaces (free GPU hosting) or Render for public demonstration without cost",
    "Build a personal portfolio website using existing templates, customised with your AI projects, model cards, and benchmark results",
    "Identify and contribute to 3 open-source AI projects: understand how to make a first contribution, write a meaningful PR description, and follow up on review feedback",
    "Create a 'featured projects' strategy: which 5 projects from this course best demonstrate senior AI engineering skills to hiring managers"
  ],

  theory: `<h3>1. The GitHub Profile README</h3>
<p>Your GitHub profile README is the first thing recruiters and hiring managers see after your LinkedIn. It should communicate in under 10 seconds: who you are, what you build, and your best work. Create it by adding a README.md to a repository named exactly the same as your GitHub username.</p>

<pre><code class="language-markdown"># Hi, I'm Thomas 👋

## AI & Rust Engineer | Building LLMs, RAG Systems & Production AI

I spend my time building **production-grade AI systems** — from fine-tuning SLMs to deploying 
local inference pipelines. Here's what I've built over the past 90 days:

### 🔥 Pinned Projects

| Project | What it is | Stack | Demo |
|---------|-----------|-------|------|
| [Intelligent Doc Q&A](link) | Advanced RAG with hybrid search + DPO model | Python, vLLM, RAGAS | [🚀 Live Demo](demo-link) |
| [Local AI Platform](link) | Privacy-first AI with Ollama + Docker | Python, Docker, Streamlit | [📹 Video](video-link) |
| [Rust LLM Service](link) | 2x lower P99 latency vs Python equivalents | Rust, Candle, Axum | [📊 Benchmark](link) |
| [Enterprise SLM Platform](link) | Multi-tenant LoRA adapter serving | Python, FastAPI, Celery | [📖 Docs](link) |

### 📊 This Week's Stats

![GitHub Stats](https://github-readme-stats.vercel.app/api?username=YOUR_USERNAME&show_icons=true&theme=dark)
![Top Languages](https://github-readme-stats.vercel.app/api/top-langs/?username=YOUR_USERNAME&layout=compact&theme=dark)

### 🛠️ Tech Stack
**AI/ML:** PyTorch, HuggingFace, LangChain, RAGAS, Langfuse, vLLM, Ollama  
**Languages:** Rust (Advanced), Python (Expert), SQL (Advanced)  
**Infrastructure:** Docker, Redis, PostgreSQL/pgvector, AWS, Kubernetes  

### 📝 Latest Blog Posts
<!-- BLOG-POST-LIST:START -->
<!-- Auto-updated by GitHub Actions -->
<!-- BLOG-POST-LIST:END -->

### 📫 Let's Connect
[![LinkedIn](badge)](linkedin-url) [![HuggingFace](badge)](hf-url) [![Blog](badge)](blog-url)</code></pre>

<h3>2. The Perfect Project README Structure</h3>
<pre><code class="language-markdown"># Project Title — 1-Sentence Value Proposition

> One-sentence description of what the project does and why it matters

![Demo GIF](./docs/demo.gif)  <!-- ← Most important: show it working immediately -->

[![License](badge)](license) [![Python](badge)](python) [![Stars](badge)](stars)

## 🚀 Quick Start (under 3 minutes)

\`\`\`bash
git clone https://github.com/you/project
cd project
pip install -r requirements.txt
python main.py --demo
\`\`\`

## ✨ Key Features

- **Feature 1**: What it does and why it's impressive (with number: "20% faster than X")
- **Feature 2**: Another key capability
- **Feature 3**: Third capability with technical detail

## 📊 Benchmarks

| Metric | This Project | Baseline | Industry Standard |
|--------|-------------|---------|-------------------|
| Accuracy | 83% | 68% | 75% |
| Latency P99 | 195ms | 350ms | 500ms |
| Cost/1K req | $0.02 | $0.15 | $0.20 |

## 🏗️ Architecture

\`\`\`
User Query → Query Router → [RAG Pipeline / Web Search / Calculator]
                                        ↓
                              Semantic Cache Lookup
                                        ↓
                              vLLM Inference (local)
\`\`\`

## 📖 Technical Deep Dive

[Link to blog post / paper / detailed documentation]

## 🤝 Contributing

[Contribution guide]</code></pre>

<h3>3. Deploying to Hugging Face Spaces</h3>
<pre><code class="language-python"># HuggingFace Spaces: free GPU demos for your AI projects
# Best for: Gradio and Streamlit apps
# Free tier: limited GPU time (T4 GPU), unlimited CPU

# Step 1: Create app.py with Gradio interface
import gradio as gr
from openai import OpenAI   # Point to Ollama or cloud API

def chat_with_rag(question: str, history: list) -> str:
    """Your RAG system here — demo version can use cloud API for public demo."""
    client = OpenAI()   # Use cloud API for HF Spaces (no Ollama available)
    
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "You are a helpful AI assistant demonstrating RAG capabilities."},
            *[{"role": role, "content": msg} for role, msg in history],
            {"role": "user", "content": question},
        ],
    )
    return response.choices[0].message.content

# Gradio ChatInterface — automatically handles conversation history
demo = gr.ChatInterface(
    fn=chat_with_rag,
    title="🔍 Intelligent RAG Q&A Demo",
    description="Ask questions about any topic. Powered by hybrid RAG with GPT-4o-mini.",
    examples=[
        "What is the difference between DPO and RLHF?",
        "How does Flash Attention work?",
        "Compare LoRA and QLoRA quantization",
    ],
    theme=gr.themes.Soft(),
)

if __name__ == "__main__":
    demo.launch()

# requirements.txt (for HF Spaces)
# gradio>=4.0
# openai>=1.0

# HF Space config (README.md frontmatter):
# ---
# title: Intelligent RAG Q&A Demo
# emoji: 🔍
# colorFrom: blue
# colorTo: purple
# sdk: gradio
# sdk_version: 4.0
# app_file: app.py
# pinned: false
# ---</code></pre>

<h3>4. Featured Projects Strategy</h3>
<p>From this 90-day course, the following 5 projects best demonstrate senior AI engineering skills to hiring managers:</p>
<table class="comparison-table">
  <tr><th>Project</th><th>Day</th><th>What it Shows</th><th>Target Role</th></tr>
  <tr><td>Intelligent Doc Q&A</td><td>70</td><td>Full-stack RAG, evaluation rigor, production thinking</td><td>Senior AI Engineer</td></tr>
  <tr><td>DPO Fine-Tune + Deploy</td><td>65</td><td>Model training, preference alignment, serving</td><td>ML Engineer, LLM Engineer</td></tr>
  <tr><td>Enterprise SLM Platform</td><td>75</td><td>Multi-tenant systems, MLOps, API design</td><td>MLOps Engineer, Platform Engineer</td></tr>
  <tr><td>Local AI Platform</td><td>79</td><td>Privacy-first design, Docker orchestration, UX</td><td>AI Product Engineer</td></tr>
  <tr><td>Rust LLM Inference</td><td>77</td><td>Systems programming + ML (rare combination)</td><td>ML Systems Engineer (high demand)</td></tr>
</table>`,

  exercises: [
    {
      title: "Create Your GitHub Profile README",
      description: "Build a comprehensive GitHub profile README that: (1) opens with a compelling one-line bio that mentions your unique Rust + AI combination, (2) includes a pinned projects table with links to 5 best projects (create repos for them if needed), (3) has a Tech Stack section with icons using shields.io badges, (4) includes GitHub Stats and Top Languages cards from github-readme-stats, (5) has a 'Currently building' section showing your current project, (6) has contact/connect links. Set up GitHub Actions to auto-update 'Latest Blog Posts' from your RSS feed (or set it up ready for when you start blogging). Time limit: 2 hours for the full README. Share with 3 peers for feedback.",
      hint: "Create repo: github.com/[username]/[username] (same name as your GitHub username). GitHub stats: https://github-readme-stats.vercel.app/api?username=USERNAME&show_icons=true&theme=dark. Badges: https://shields.io/ — use 'static' badge type for custom text. For the Rust + AI angle: 'Building production ML systems with Rust and Python | 90-day AI Engineering intensive'. For the GitHub Actions blog post auto-update: use gautamkrishnar/blog-post-workflow@v1."
    },
    {
      title: "Deploy the Doc Q&A Demo to HuggingFace Spaces",
      description: "Take your Day 70 Intelligent Document Q&A system and create a public demo on HuggingFace Spaces. Since Spaces doesn't have Ollama, use the OpenAI API for the demo version. Adapt the system: (1) replace ChromaDB with in-memory storage (demo only), (2) replace local embeddings with text-embedding-3-small, (3) pre-load 3 interesting PDF documents as demo content (AI papers, company docs, or technical manuals), (4) add a Gradio interface with: document selector dropdown, question input, streaming answer output, sources expander. Deploy to Spaces with a compelling title, description, and 3 example questions. The demo should work in under 10 seconds from first click. Share the Space link in your GitHub README.",
      hint: "HF Spaces: New Space → SDK: Gradio → create. Upload app.py, requirements.txt, and your demo PDFs. For streaming in Gradio: use gr.ChatInterface with fn that yields chunks. For pre-loaded docs: embed them at startup (global scope) so they're ready when users visit. Use gr.examples with 3 interesting questions matched to your demo documents. Set OPENAI_API_KEY as a Space Secret (Settings → Repository secrets)."
    }
  ],

  resources: [
    { title: "GitHub Profile README Generator", url: "https://rahuldkjain.github.io/gh-profile-readme-generator/", type: "tool" },
    { title: "GitHub README Stats", url: "https://github.com/anuraghazra/github-readme-stats", type: "tool" },
    { title: "Hugging Face Spaces Documentation", url: "https://huggingface.co/docs/hub/spaces", type: "official" },
    { title: "shields.io — Badge Generator", url: "https://shields.io/", type: "tool" },
    { title: "Gradio Documentation", url: "https://www.gradio.app/docs", type: "official" },
    { title: "Portfolio Sites for Developers — Dev.to", url: "https://dev.to/theme_selection/portfolio-sites-for-developers-3p8j", type: "article" },
    { title: "GitHub Pages Documentation", url: "https://docs.github.com/en/pages", type: "official" },
    { title: "Make a README — Best Practices Guide", url: "https://www.makeareadme.com/", type: "article" },
    { title: "HuggingFace — Model Card Guide", url: "https://huggingface.co/docs/hub/model-card-annotated", type: "official" },
    { title: "freeCodeCamp — How to Write a Good README", url: "https://www.freecodecamp.org/news/how-to-write-a-good-readme-file/", type: "article" }
  ],

  quiz: [
    {
      question: "When creating a project README for your portfolio, why should the demo GIF or screenshot come before the technical description?",
      options: [
        "GitHub renders images before text, so GIFs load faster at the top",
        "Hiring managers and recruiters spend an average of 7-10 seconds on a project page before deciding to continue reading. The GIF/screenshot immediately shows the project works and is impressive. Technical details are only read by people already interested — so leading with visuals maximises the conversion rate from 'passing viewer' to 'engaged reader'",
        "GIFs are more SEO-friendly than text descriptions",
        "GitHub's algorithm ranks READMEs with images higher in search results"
      ],
      answer: 1,
      explanation: "This is the 'inverted pyramid' principle from journalism applied to technical portfolios. In journalism, the most important information (who, what, when, where, why) comes first; background and details come later. In portfolio READMEs: the project's value and proof-of-concept (demo GIF) is the most important information — it answers 'does this work and is it impressive?' A demo GIF takes 3 seconds to communicate what paragraphs of text cannot. The technical architecture, installation instructions, and implementation details are for the reader who's already convinced. Studies of recruiter behavior (The Ladders eye-tracking study, though focused on resumes) consistently show that visual elements are processed first and faster than text. For GitHub specifically: the project list in a profile shows a preview thumbnail — a compelling GIF as the first README element means that thumbnail catches the eye."
    }
  ]
};
