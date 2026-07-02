// ═══════════════════════════════════════════════════════════════
// DAY 71 — Lesson: SLM Engineering — Small Language Models
// Phase 6, Week 15 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 71, phase: 6, week: 15,
  weekday: "Monday",
  type: "lesson",
  title: "SLM Engineering: Phi-4, Gemma-3, Qwen-3 & Edge AI Model Selection",
  shortTitle: "SLM Foundations",
  description: "Master Small Language Model selection, benchmarking, and trade-off analysis: Phi-4, Gemma-3, Qwen-3, Llama-3.2. Evaluate capability vs. latency vs. cost for on-device and edge deployment.",
  topics: ["phi-4", "gemma-3", "qwen-3", "llama-3", "slm-benchmarking", "edge-deployment", "model-selection"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["python", "ai", "llm"],

  objectives: [
    "Benchmark and compare SLMs (Phi-4-mini, Gemma-3-4B, Qwen2.5-3B, Llama-3.2-3B) on task-specific benchmarks relevant to your application domain",
    "Apply the capability-latency-cost triangle to select the right SLM for a given deployment constraint: edge, mobile, server, batch",
    "Implement SLM inference with HuggingFace transformers, including flash attention, torch.compile, and speculative decoding for 2-3x speedups",
    "Profile SLM memory requirements: identify the minimum VRAM for each quantization format (FP16, INT8, INT4) and map to hardware",
    "Apply knowledge distillation: train a small student model to mimic a large teacher model's output distribution",
    "Design a SLM selection decision tree for production: given a set of requirements (latency, accuracy, hardware), automatically pick the best model"
  ],

  theory: `<h3>1. The SLM Landscape 2025</h3>
<p>The SLM category (1B–14B parameters) has dramatically improved in 2024-2025. Modern SLMs often match or exceed older LLMs on specific benchmarks through better training data, architectural improvements, and curated instruction tuning.</p>

<table class="comparison-table">
  <tr><th>Model</th><th>Params</th><th>MMLU</th><th>GSM8K</th><th>Context</th><th>Best For</th></tr>
  <tr><td>Phi-4-mini</td><td>3.8B</td><td>69%</td><td>91%</td><td>128K</td><td>Reasoning, Math</td></tr>
  <tr><td>Gemma-3-4B</td><td>4B</td><td>72%</td><td>75%</td><td>128K</td><td>Multilingual, Code</td></tr>
  <tr><td>Qwen2.5-7B-Instruct</td><td>7B</td><td>79%</td><td>85%</td><td>128K</td><td>Code, Chinese</td></tr>
  <tr><td>Llama-3.2-3B-Instruct</td><td>3B</td><td>58%</td><td>65%</td><td>128K</td><td>General purpose</td></tr>
  <tr><td>Mistral-7B-Instruct-v0.3</td><td>7B</td><td>64%</td><td>74%</td><td>32K</td><td>Instruction following</td></tr>
</table>

<div class="info-box note"><strong>Key insight:</strong> Phi-4-mini achieves 91% on GSM8K (math reasoning) at 3.8B parameters — matching GPT-3.5-turbo-level math at 1/50th the compute cost. The training recipe (high-quality synthetic data from textbooks) matters more than raw parameter count for specific domains.</div>

<h3>2. Fast Inference: Flash Attention, torch.compile, Speculative Decoding</h3>
<pre><code class="language-python">import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
import time

model_id = "microsoft/Phi-4-mini-instruct"
tokenizer = AutoTokenizer.from_pretrained(model_id)

# ── Baseline: float16 ─────────────────────────────────────────────────────
model_fp16 = AutoModelForCausalLM.from_pretrained(
    model_id,
    torch_dtype=torch.float16,
    device_map="auto",
)

# ── Optimization 1: Flash Attention 2 ────────────────────────────────────
# Flash Attention reorders the attention computation to minimise HBM reads/writes
# Result: 2-3x faster attention, 5-8x lower memory for long sequences
model_flash = AutoModelForCausalLM.from_pretrained(
    model_id,
    torch_dtype=torch.bfloat16,
    attn_implementation="flash_attention_2",   # Requires flash-attn package
    device_map="auto",
)

# ── Optimization 2: torch.compile ─────────────────────────────────────────
# Compiles the model into optimised CUDA kernels
# First inference is slow (compilation); subsequent inferences are 20-40% faster
model_fp16_compiled = torch.compile(model_fp16, mode="reduce-overhead")

# ── Optimization 3: Speculative Decoding ──────────────────────────────────
# A small draft model generates N tokens; the large target model verifies them in parallel
# Result: 2-3x throughput improvement for long completions (GPU-bound)
from transformers import AutoModelForCausalLM

draft_model = AutoModelForCausalLM.from_pretrained(
    "microsoft/Phi-4-mini-instruct",  # Small draft model
    torch_dtype=torch.float16, device_map="auto",
)
target_model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen2.5-14B-Instruct",     # Large target model
    torch_dtype=torch.float16, device_map="auto",
)

from transformers import pipeline

speculative_pipe = pipeline(
    "text-generation",
    model=target_model,
    assistant_model=draft_model,   # Draft model for speculative decoding
    tokenizer=tokenizer,
    device_map="auto",
)

# ── Benchmark: compare throughput across configurations ───────────────────
def benchmark_throughput(model, tokenizer, prompt: str, n_runs: int = 10) -> dict:
    inputs = tokenizer(prompt, return_tensors="pt").to(model.device)
    
    # Warmup
    with torch.no_grad():
        _ = model.generate(**inputs, max_new_tokens=50)
    
    # Benchmark
    torch.cuda.synchronize()
    start = time.perf_counter()
    for _ in range(n_runs):
        with torch.no_grad():
            output = model.generate(**inputs, max_new_tokens=100, do_sample=False)
    torch.cuda.synchronize()
    elapsed = time.perf_counter() - start
    
    total_tokens = n_runs * 100
    tokens_per_sec = total_tokens / elapsed
    
    return {
        "tokens_per_sec": round(tokens_per_sec, 1),
        "latency_ms":     round((elapsed / n_runs) * 1000, 1),
        "memory_gb":      round(torch.cuda.memory_allocated() / 1e9, 2),
    }

prompt = "Explain the Rust ownership system in 5 bullet points."
print("FP16:      ", benchmark_throughput(model_fp16, tokenizer, prompt))
print("FP16+FA2:  ", benchmark_throughput(model_flash, tokenizer, prompt))
print("FP16+compile:", benchmark_throughput(model_fp16_compiled, tokenizer, prompt))</code></pre>

<h3>3. Knowledge Distillation</h3>
<pre><code class="language-python">import torch
import torch.nn.functional as F
from torch.optim import AdamW

def knowledge_distillation_loss(
    student_logits: torch.Tensor,   # Shape: (batch, seq_len, vocab_size)
    teacher_logits: torch.Tensor,   # Shape: (batch, seq_len, vocab_size)
    labels: torch.Tensor,           # Shape: (batch, seq_len)
    temperature: float = 4.0,
    alpha: float = 0.7,             # Weight of distillation loss vs hard label loss
) -> torch.Tensor:
    """
    Combined distillation + cross-entropy loss.
    temperature: higher T → softer probability distribution → more information transfer
    alpha: alpha=1.0 → pure distillation; alpha=0.0 → pure cross-entropy
    """
    # ── Soft targets from teacher (knowledge distillation) ────────────────
    # Temperature softening makes low-probability classes contribute to learning
    student_soft = F.log_softmax(student_logits / temperature, dim=-1)
    teacher_soft = F.softmax(teacher_logits / temperature, dim=-1)
    
    # KL divergence: how different is student's distribution from teacher's?
    distill_loss = F.kl_div(
        student_soft,
        teacher_soft,
        reduction="batchmean",
    ) * (temperature ** 2)   # Scale by T^2 to compensate for gradient scaling
    
    # ── Hard labels (standard cross-entropy) ──────────────────────────────
    # Shift labels for causal LM training
    shift_logits = student_logits[..., :-1, :].contiguous()
    shift_labels = labels[..., 1:].contiguous()
    ce_loss = F.cross_entropy(shift_logits.view(-1, shift_logits.size(-1)), 
                              shift_labels.view(-1), ignore_index=-100)
    
    # Combined loss
    return alpha * distill_loss + (1 - alpha) * ce_loss

# Training loop skeleton
def distillation_train_step(student, teacher, batch, optimizer, temperature=4.0):
    student.train()
    teacher.eval()
    
    with torch.no_grad():
        teacher_outputs = teacher(**batch)
        teacher_logits  = teacher_outputs.logits
    
    student_outputs = student(**batch)
    student_logits  = student_outputs.logits
    
    loss = knowledge_distillation_loss(
        student_logits, teacher_logits, batch["labels"], temperature=temperature
    )
    loss.backward()
    optimizer.step()
    optimizer.zero_grad()
    return loss.item()</code></pre>

<h3>4. SLM Selection Decision Framework</h3>
<pre><code class="language-python">from dataclasses import dataclass
from enum import Enum

class DeploymentTarget(Enum):
    CLOUD_SERVER = "cloud_server"    # GPU server, latency OK
    EDGE_DEVICE  = "edge_device"     # Raspberry Pi, Jetson Nano, <8GB RAM
    MOBILE       = "mobile"          # Smartphone, <4GB RAM, CPU-only
    BATCH        = "batch"           # Offline processing, throughput priority

@dataclass
class Requirements:
    deployment:          DeploymentTarget
    max_latency_ms:      int        # P95 latency requirement
    min_accuracy_score:  float      # Minimum task-specific accuracy (0-1)
    max_vram_gb:         float      # Maximum available GPU memory
    languages:           list[str]  # Required languages
    privacy_required:    bool       # Must run locally (no API calls)

def select_slm(req: Requirements) -> str:
    """
    Rule-based SLM selector. In production, complement with benchmark measurements.
    """
    # Mobile or very constrained edge: must use smallest models
    if req.deployment == DeploymentTarget.MOBILE or req.max_vram_gb < 2:
        if "zh" in req.languages:
            return "Qwen2.5-0.5B-Instruct"   # Best small multilingual
        return "Llama-3.2-1B-Instruct"         # 1B for mobile (Q4_K_M ≈ 0.7GB)
    
    # Edge device up to 8GB
    if req.max_vram_gb <= 8:
        if req.min_accuracy_score > 0.85:
            return "Phi-4-mini-instruct"       # Best accuracy at 3.8B
        if "zh" in req.languages or "ja" in req.languages:
            return "Qwen2.5-7B-Instruct"       # Best Asian language at 7B
        return "Gemma-3-4B-Instruct"           # Strong general 4B model
    
    # Server with >8GB VRAM, or batch processing
    if req.min_accuracy_score > 0.90 and req.max_latency_ms > 2000:
        return "Qwen2.5-14B-Instruct"         # Near-LLM quality at SLM cost
    return "Mistral-7B-Instruct-v0.3"         # Reliable, widely supported

print(select_slm(Requirements(
    deployment=DeploymentTarget.EDGE_DEVICE,
    max_latency_ms=500, min_accuracy_score=0.85,
    max_vram_gb=8, languages=["en"], privacy_required=True
)))</code></pre>`,

  exercises: [
    {
      title: "Benchmark 3 SLMs on Your Target Task",
      description: "Choose a task relevant to your work (code generation, summarisation, math, or classification). Download 3 different SLMs (e.g. Phi-4-mini, Gemma-3-4B, Qwen2.5-3B) from HuggingFace. For each model: (1) run 50 task-specific test cases, (2) measure accuracy (exact match or GPT-4 judge score), (3) benchmark throughput (tokens/second) and latency (time-to-first-token), (4) measure peak GPU memory. Create a visualisation: a scatter plot of accuracy vs tokens/second, with point size proportional to memory usage. Write a recommendation: which model would you deploy for this task, and why?",
      hint: "Load each model with torch_dtype=torch.bfloat16, device_map='auto'. Measure VRAM with torch.cuda.max_memory_allocated() / 1e9. For throughput, generate 100 tokens and divide by elapsed time. Use the same prompt template for all models (apply the model's chat template with tokenizer.apply_chat_template()). Ensure you're comparing at the same temperature (use do_sample=False for deterministic comparison)."
    },
    {
      title: "Implement Speculative Decoding with a Draft-Target Model Pair",
      description: "Implement speculative decoding from scratch (without using HuggingFace's built-in assistant_model feature). Use: Phi-4-mini-instruct as the draft model, Qwen2.5-7B-Instruct as the target model. The algorithm: (1) draft model generates K=4 candidate tokens in one forward pass, (2) target model verifies all K tokens in one forward pass (parallel), (3) accept tokens greedily up to the first rejection, (4) sample one corrected token at the rejection point, repeat. Measure: speedup ratio vs target-only generation, acceptance rate (what fraction of draft tokens are accepted), optimal K value for your hardware. Visualize: acceptance rate as a function of prompt type (simple vs complex prompts).",
      hint: "The speculative decoding loop: draft_ids = draft_model.generate(input_ids, max_new_tokens=K, do_sample=False). Then: target_logits = target_model(torch.cat([input_ids, draft_ids], dim=1)).logits. For each position i in 0..K-1: compare target_proba[i] >= draft_proba[i] → accept; else sample corrected token and break. This is Algorithm 1 from the speculative decoding paper (Leviathan et al. 2023). Expected speedup: 2-3x for greedy decoding, less for high-temperature sampling."
    }
  ],

  resources: [
    { title: "Phi-4-mini — Microsoft Technical Report", url: "https://arxiv.org/abs/2503.01743", type: "article" },
    { title: "Gemma-3 Technical Report — Google DeepMind", url: "https://arxiv.org/abs/2503.19786", type: "article" },
    { title: "Speculative Decoding Paper (Leviathan et al.)", url: "https://arxiv.org/abs/2211.17192", type: "article" },
    { title: "Flash Attention 2 Paper", url: "https://arxiv.org/abs/2307.08691", type: "article" },
    { title: "Knowledge Distillation Survey", url: "https://arxiv.org/abs/2006.05525", type: "article" },
    { title: "Open LLM Leaderboard — HuggingFace", url: "https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard", type: "tool" },
    { title: "Qwen3 Technical Report", url: "https://arxiv.org/abs/2505.09388", type: "article" },
    { title: "SmolLM2 — HuggingFace Blog", url: "https://huggingface.co/blog/smollm", type: "article" },
    { title: "Grouped-Query Attention Paper", url: "https://arxiv.org/abs/2305.13245", type: "article" },
    { title: "Model Merging (TIES/SLERP) — mergekit", url: "https://github.com/arcee-ai/mergekit", type: "tool" }
  ],

  quiz: [
    {
      question: "Phi-4-mini achieves 91% on GSM8K (math reasoning) at 3.8B parameters, outperforming much larger models. What is the primary reason for this?",
      options: [
        "Phi-4-mini uses a novel attention mechanism not found in other models",
        "Microsoft trained Phi-4-mini on carefully curated high-quality synthetic data (textbooks, educational content) rather than raw web crawl data — demonstrating that data quality and curation matter more than parameter count for specific reasoning tasks",
        "Phi-4-mini uses mixture-of-experts architecture that activates more parameters during math computation",
        "The model was fine-tuned specifically on the GSM8K training set, which is why it scores high on that benchmark"
      ],
      answer: 1,
      explanation: "The Phi model family (from Microsoft Research) is the primary evidence that training data quality dominates parameter count for specific capabilities. The key insight from the 'Textbooks Are All You Need' paper (the original Phi-1 paper): the vast majority of web crawl data is low quality for teaching reasoning — it's blog posts, marketing copy, social media. Phi-1/2/3/4 were trained primarily on textbook-quality synthetic data generated by GPT-4, which is much denser in reasoning patterns per token. A 3.8B model trained on 3.4T tokens of high-quality educational content can outperform a 70B model trained on low-quality web crawl data on math tasks. This has reshaped how the field thinks about the compute-data trade-off."
    },
    {
      question: "In speculative decoding, what happens when the target model 'rejects' a draft token?",
      options: [
        "The entire draft sequence is discarded and the target model starts generation from scratch",
        "The first rejected token is replaced with a corrected token sampled from the adjusted distribution (target_proba - draft_proba, normalised), and all tokens after the rejection point are discarded — generation continues from the corrected token",
        "The draft model is retrained on the rejected token to improve future acceptance rates",
        "The target model generates K replacement tokens to substitute the rejected draft sequence"
      ],
      answer: 1,
      explanation: "The speculative decoding algorithm (Leviathan et al. 2023) uses a rejection sampling scheme that maintains the mathematical guarantee of producing samples from the target model's distribution. When a draft token at position i is rejected (target_proba[i] < draft_proba[i]), the algorithm: (1) samples a corrected token from the modified distribution max(0, target_proba - draft_proba) / Z where Z is the normalisation constant, (2) uses this corrected token as position i, (3) discards all draft tokens at positions i+1 through K. The key mathematical property: the resulting sequence is provably distributed identically to what the target model would have sampled alone. The speedup comes from the K-1 accepted tokens being 'free' — the target model validated them in parallel rather than sequentially."
    }
  ]
};
