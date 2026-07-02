// ═══════════════════════════════════════════════════════════════
// DAY 40 — Course Wrap-Up: Production ML Systems, Research Frontiers & Career Paths
// Phase 3, Week 8 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 40, phase: 3, week: 8,
  weekday: "Thursday",
  type: "research",
  title: "Course Wrap-Up: Production ML Systems, Research Frontiers & Career Paths",
  shortTitle: "Research Review & Next Steps",
  description: "Consolidate 40 days of learning: read production ML system architectures from top engineering blogs, survey the research frontier (multimodal LLMs, sparse MoE, inference optimisation), map Rust+AI career paths, and build your personal learning roadmap.",
  topics: ["research", "architecture", "production", "career", "roadmap", "frontier", "moe", "speculative-decoding"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["rust", "python", "ai", "cloud"],

  objectives: [
    "Read and analyse three real-world production ML system architecture posts from top engineering blogs",
    "Understand Mixture-of-Experts (MoE) models: why GPT-4 and Mixtral use sparse expert routing",
    "Learn speculative decoding and continuous batching \u2014 how vLLM achieves 10-20x inference throughput",
    "Survey multimodal LLM architectures: how vision tokens are fused into language models (LLaVA, Gemini)",
    "Map the Rust+AI engineering career landscape: roles, companies, and salary ranges",
    "Build your personal 90-day post-course learning roadmap"
  ],

  theory: `<h3>What You Have Built Over 40 Days</h3>
<table class="comparison-table">
  <tr><th>Phase</th><th>Focus</th><th>Key Projects</th></tr>
  <tr><td>Phase 1 (Days 1-15)</td><td>Rust Mastery</td><td>CLI tools, Actix-Web API, async Tokio, WASM</td></tr>
  <tr><td>Phase 2 (Days 16-28)</td><td>AI Engineering</td><td>Training loops, Candle inference, RAG pipelines</td></tr>
  <tr><td>Phase 3 (Days 29-40)</td><td>Production &amp; Scale</td><td>GCP deployment, LLMOps, LoRA fine-tuning, Capstone</td></tr>
</table>

<h3>Research Frontier: Scaling Laws and Model Efficiency</h3>
<p>The Chinchilla scaling laws (Hoffmann et al., 2022) showed that for a given compute budget, training a smaller model on more tokens is more efficient than training a large model on few tokens. This shifted the industry from parameter maximisation (GPT-3: 175B params, 300B tokens) to compute-optimal training (LLaMA-3-8B: 8B params, 15T tokens).</p>

<h3>Mixture of Experts (MoE): How GPT-4 and Mixtral Scale</h3>
<pre><code class="language-python"># Simplified MoE forward pass concept
import torch, torch.nn as nn

class MoELayer(nn.Module):
    def __init__(self, d_model=512, num_experts=8, top_k=2, expert_dim=2048):
        super().__init__()
        self.router = nn.Linear(d_model, num_experts)   # Routes tokens to experts
        self.experts = nn.ModuleList([
            nn.Sequential(nn.Linear(d_model, expert_dim),
                          nn.GELU(),
                          nn.Linear(expert_dim, d_model))
            for _ in range(num_experts)
        ])
        self.top_k = top_k

    def forward(self, x):  # x: (batch, seq, d_model)
        # Gate: score each expert for each token
        scores = self.router(x)                      # (batch, seq, num_experts)
        weights, indices = scores.topk(self.top_k, dim=-1)
        weights = weights.softmax(dim=-1)            # Normalise top-k weights

        # Route each token to its top-k experts
        out = torch.zeros_like(x)
        for k in range(self.top_k):
            expert_idx = indices[..., k]             # (batch, seq)
            for i, expert in enumerate(self.experts):
                mask = (expert_idx == i)
                if mask.any():
                    out[mask] += weights[..., k][mask].unsqueeze(-1) * expert(x[mask])
        return out

# Key insight: With 8 experts and top_k=2, each token uses 2 experts
# BUT total parameters = 8x, compute = only 2x (sparse activation)
# Mixtral 8x7B: 47B total params, ~13B active per token (2/8 experts used)</code></pre>

<h3>Speculative Decoding & vLLM: 10-20x Inference Speedup</h3>
<p>Standard LLM inference is memory-bandwidth bound — each new token requires reading all model weights. Two key innovations dramatically improve throughput:</p>
<ul>
  <li><strong>PagedAttention (vLLM):</strong> Manages KV cache like OS virtual memory, eliminating memory fragmentation. Enables 2-4x more concurrent users on the same hardware.</li>
  <li><strong>Speculative Decoding:</strong> A small "draft" model (e.g., LLaMA-68M) generates 4-8 candidate tokens. The large model verifies them all in one forward pass. If accepted, 4-8 tokens are generated at the cost of ~1.2 forward passes — 3-5x speedup.</li>
  <li><strong>Continuous Batching:</strong> Unlike static batching (wait for a full batch), continuous batching inserts new requests as slots become free — reducing average latency by 50-80% under load.</li>
</ul>

<pre><code class="language-bash"># Run a model with vLLM (PagedAttention + continuous batching)
pip install vllm

# Start OpenAI-compatible API server
python -m vllm.entrypoints.openai.api_server     --model mistralai/Mistral-7B-Instruct-v0.2     --max-model-len 4096     --tensor-parallel-size 1 \  # Increase for multi-GPU
    --max-num-seqs 256           # Max concurrent requests

# Query exactly like OpenAI API
curl http://localhost:8000/v1/chat/completions   -H "Content-Type: application/json"   -d '{"model":"mistralai/Mistral-7B-Instruct-v0.2","messages":[{"role":"user","content":"Explain LoRA"}]}'</code></pre>

<h3>Rust + AI Engineering: Career Landscape</h3>
<table class="comparison-table">
  <tr><th>Role</th><th>Stack</th><th>Companies Hiring</th><th>Focus</th></tr>
  <tr><td>ML Infrastructure Engineer</td><td>Rust + CUDA + Python</td><td>HuggingFace, Modal, Replicate</td><td>Inference engines, model serving</td></tr>
  <tr><td>AI Platform Engineer</td><td>Rust + K8s + GCP/AWS</td><td>Anthropic, Cohere, AI startups</td><td>Training infrastructure, MLOps</td></tr>
  <tr><td>LLM Systems Engineer</td><td>Rust + Python + WASM</td><td>Mozilla, Cloudflare, edge AI</td><td>Edge inference, WASM ML</td></tr>
  <tr><td>AI Product Engineer</td><td>Python + Rust APIs</td><td>Any AI startup</td><td>RAG products, agent frameworks</td></tr>
</table>

<h3>Your 90-Day Post-Course Roadmap</h3>
<pre><code class="language-bash"># Month 1: Deepen Rust + ML Systems
- Contribute to Candle or Burn (Rust ML frameworks) on GitHub
- Implement a toy transformer in Rust from scratch
- Read: "Crafting Interpreters" — build a simple bytecode VM in Rust

# Month 2: Production AI Engineering
- Deploy a production RAG system serving real users
- Run RAGAS evaluations weekly; iterate on chunking and prompts
- Read: vLLM paper (Kwon et al., 2023) + FlashAttention-2 paper

# Month 3: Research + Contribution
- Fine-tune an open model on a domain-specific dataset
- Publish a HuggingFace model card with evaluation metrics
- Submit a PR to an open-source AI project (LangChain, Candle, etc.)
- Apply to ML engineering roles with your 16-project portfolio</code></pre>

<h3>Essential Papers to Read Next</h3>
<ul>
  <li><strong>Attention Is All You Need</strong> (Vaswani et al., 2017) — The transformer architecture</li>
  <li><strong>LoRA</strong> (Hu et al., 2021) — Parameter-efficient fine-tuning</li>
  <li><strong>QLoRA</strong> (Dettmers et al., 2023) — 4-bit fine-tuning on consumer GPUs</li>
  <li><strong>Chinchilla</strong> (Hoffmann et al., 2022) — Compute-optimal scaling laws</li>
  <li><strong>Mixtral of Experts</strong> (Jiang et al., 2024) — Sparse MoE at scale</li>
  <li><strong>FlashAttention-2</strong> (Dao, 2023) — IO-aware exact attention</li>
  <li><strong>PagedAttention / vLLM</strong> (Kwon et al., 2023) — Efficient LLM serving</li>
</ul>

<div class="info-box tip">💡 <strong>Congratulations!</strong> You have completed 40 days covering Rust systems programming, neural network training, RAG pipelines, vector databases, AI agents, GCP deployment, Docker containerisation, LLMOps monitoring, and parameter-efficient fine-tuning. You now have 16 production projects to show employers. The field moves fast — stay curious, keep shipping, and contribute back to the open-source community that made this journey possible.</div>`,

  resources: [
    { title: "vLLM: PagedAttention Paper", url: "https://arxiv.org/abs/2309.06180", type: "paper" },
    { title: "Mixtral of Experts Paper", url: "https://arxiv.org/abs/2401.04088", type: "paper" },
    { title: "FlashAttention-2 Paper", url: "https://arxiv.org/abs/2307.08691", type: "paper" },
    { title: "Chinchilla Scaling Laws Paper", url: "https://arxiv.org/abs/2203.15556", type: "paper" },
    { title: "Burn: Rust Deep Learning Framework", url: "https://burn.dev/", type: "github" },
    { title: "ML Engineering at HuggingFace Blog", url: "https://huggingface.co/blog", type: "article" },
    { title: "Chip Huyen — Designing Machine Learning Systems (blog excerpts)", url: "https://huyenchip.com/mlops/", type: "article" },
    { title: "Papers with Code — Latest ML Research Trends", url: "https://paperswithcode.com/", type: "article" },
    { title: "Google AI Blog / Research", url: "https://research.google/blog/", type: "article" },
    { title: "Eugene Yan — Applied ML Writing", url: "https://eugeneyan.com/writing/", type: "article" }
  ],

  exercises: [
    { title: "Architecture analysis", description: "Read the engineering blog post 'Scaling to 100K users' from any major AI company (e.g., Notion AI, Perplexity, or Character.ai blog). Identify: (1) how they handle LLM latency, (2) their caching strategy, (3) how they scale horizontally. Write a 500-word analysis comparing their approach to what you built in the capstone project.", hint: "Search for engineering blog posts at eng.notion.so, blog.perplexity.ai, or the Anthropic research blog. Focus on architectural decisions rather than product features." },
    { title: "Build a speculative decoding demo", description: "Implement a simplified speculative decoding experiment using HuggingFace: use a small model (GPT-2) as the draft model and a large model (GPT-2-XL) as the verifier. Generate 100 samples of 50 tokens each with both standard decoding and speculative decoding (draft 4 tokens, verify in one pass). Measure tokens-per-second for each approach.", hint: "Use model.generate() for standard decoding. For speculative, manually generate 4 tokens with GPT-2, then run GPT-2-XL forward pass on all 4 tokens simultaneously to check which ones match the large model distribution using rejection sampling." }
  ],

  quiz: [
    { question: "In Mixture-of-Experts (MoE), what does 'sparse activation' mean and why does it help?", options: ["Only some layers are trained", "Only top-k of N expert networks process each token, so total compute scales with top-k not N \u2014 a model with 8x more parameters uses only 2x more compute per token", "Sparse matrices are used", "Some attention heads are dropped"], answer: 1, explanation: "A dense model uses every parameter for every token. An 8-expert MoE with top-2 routing uses only 2/8 = 25% of expert parameters per token. Mixtral 8x7B has 47B total parameters but only ~13B active per token \u2014 giving GPT-4 quality at GPT-3.5 inference cost." },
    { question: "What problem does PagedAttention (vLLM) solve in LLM serving?", options: ["It speeds up model training", "It eliminates KV cache memory fragmentation by managing cache pages like OS virtual memory, enabling 2-4x more concurrent requests on the same GPU without OOM errors", "It compresses model weights", "It reduces prompt size"], answer: 1, explanation: "Standard LLM servers pre-allocate a fixed KV cache block per sequence. If the sequence is shorter than the block, memory is wasted. PagedAttention allocates cache in small non-contiguous pages (like OS pages), eliminating waste and enabling many more concurrent sequences before running out of GPU memory." }
  ]
};
