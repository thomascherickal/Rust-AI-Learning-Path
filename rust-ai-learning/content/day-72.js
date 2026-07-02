// ═══════════════════════════════════════════════════════════════
// DAY 72 — Lesson: SLM Quantization & Optimization
// Phase 6, Week 15 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 72, phase: 6, week: 15,
  weekday: "Tuesday",
  type: "lesson",
  title: "SLM Quantization: GPTQ, AWQ, GGUF & Production Optimization",
  shortTitle: "SLM Quantization",
  description: "Master SLM quantization: implement GPTQ and AWQ for GPU deployment, create GGUF models for CPU/edge deployment, benchmark quality-size tradeoffs, and configure INT8 calibration.",
  topics: ["gptq", "awq", "gguf", "int8-quantization", "mixed-precision", "calibration-dataset", "onnx-export"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "pytorch", "ai"],

  objectives: [
    "Explain the three types of quantization — post-training quantization (PTQ), quantization-aware training (QAT), and dynamic quantization — and when each is applicable",
    "Implement GPTQ quantization from scratch: understand the Optimal Brain Surgeon framework and why layer-wise quantization with Hessian information preserves quality better than naive round-to-nearest",
    "Apply AWQ (Activation-Aware Weight Quantization) and compare quality against GPTQ at the same bit width",
    "Build a GGUF quantization pipeline: convert a HuggingFace model to GGUF, benchmark Q2_K through Q8_0 formats on quality and inference speed",
    "Configure INT8 quantization with a calibration dataset using bitsandbytes: understand why calibration matters and how to choose representative samples",
    "Export a SLM to ONNX for deployment on CPUs, mobile devices, and edge AI hardware with ONNX Runtime"
  ],

  theory: `<h3>1. Quantization Fundamentals: Why Quality Degrades at Low Bits</h3>
<p>Quantization maps continuous float16 values to discrete integer levels. At FP16 (16-bit), you have 65,536 distinct values. At INT8, only 256. At INT4, only 16. The quantization error (the difference between the original and quantized weight) compounds through the network's layers — small errors in early attention layers affect all subsequent computations.</p>

<table class="comparison-table">
  <tr><th>Format</th><th>Bits</th><th>Size (7B model)</th><th>MMLU Loss</th><th>Speed vs FP16</th></tr>
  <tr><td>FP16</td><td>16</td><td>14.0 GB</td><td>baseline</td><td>1.0x</td></tr>
  <tr><td>INT8 (bitsandbytes)</td><td>8</td><td>7.0 GB</td><td>~0.5%</td><td>1.2x</td></tr>
  <tr><td>GPTQ INT4</td><td>4</td><td>3.8 GB</td><td>~1.5%</td><td>2.5x</td></tr>
  <tr><td>AWQ INT4</td><td>4</td><td>3.8 GB</td><td>~1.2%</td><td>2.5x</td></tr>
  <tr><td>GGUF Q4_K_M</td><td>4.5</td><td>4.1 GB</td><td>~1.0%</td><td>1.8x (CPU)</td></tr>
  <tr><td>GGUF Q2_K</td><td>2.6</td><td>2.7 GB</td><td>~5.0%</td><td>3x (CPU)</td></tr>
</table>

<h3>2. AWQ: Activation-Aware Weight Quantization</h3>
<pre><code class="language-python">from awq import AutoAWQForCausalLM
from transformers import AutoTokenizer

model_path  = "microsoft/Phi-4-mini-instruct"
output_path = "./phi4-mini-awq-4bit"

# Load model for AWQ quantization
model     = AutoAWQForCausalLM.from_pretrained(model_path, device_map="auto")
tokenizer = AutoTokenizer.from_pretrained(model_path)

# AWQ uses a calibration dataset to identify 'salient' weights
# Salient weights = weights that activate large activation magnitudes
# AWQ keeps these weights at higher precision to minimize quality loss
quant_config = {
    "zero_point":  True,         # Zero-point quantization (asymmetric)
    "q_group_size": 128,          # Group 128 weights share the same scale factor
    "w_bit": 4,                   # 4-bit weights
    "version": "GEMM",            # GEMM: fast inference kernel
}

# Calibration dataset — use 128 representative samples from your target domain
from datasets import load_dataset

calib_data = load_dataset("tatsu-lab/alpaca", split="train").select(range(128))
calib_texts = [
    tokenizer.apply_chat_template(
        [{"role": "user", "content": row["instruction"]}],
        tokenize=False, add_generation_prompt=True
    )
    for row in calib_data
]

# Quantize — takes ~15 minutes on an A100 for a 7B model
model.quantize(tokenizer, quant_config=quant_config, calib_data=calib_texts)

# Save quantized model
model.save_quantized(output_path)
tokenizer.save_pretrained(output_path)

# Load and use the quantized model (3x smaller, 2.5x faster)
from awq import AutoAWQForCausalLM
model_awq = AutoAWQForCausalLM.from_quantized(output_path, fuse_layers=True, device_map="auto")

# Why AWQ > naive INT4:
# AWQ identifies that 1% of weights are responsible for 80% of quantization error.
# These 'salient' weights are scaled UP before quantization (by a factor s),
# then the activation is scaled DOWN (by 1/s) to compensate.
# This is mathematically equivalent but makes the important weights easier to quantize accurately.</code></pre>

<h3>3. GPTQ Quantization</h3>
<pre><code class="language-python">from auto_gptq import AutoGPTQForCausalLM, BaseQuantizeConfig
from transformers import AutoTokenizer
from datasets import load_dataset

model_name = "Qwen/Qwen2.5-7B-Instruct"
tokenizer  = AutoTokenizer.from_pretrained(model_name)

# GPTQ configuration
quantize_config = BaseQuantizeConfig(
    bits=4,            # 4-bit quantization
    group_size=128,    # Every 128 weights share one scale — balance between quality and size
    desc_act=False,    # Act-order: sort columns by activation magnitude (better quality, slower)
    damp_percent=0.01, # Damping factor for Hessian approximation (stability)
)

# Load model for quantization (must be in FP16/BF16 first)
model = AutoGPTQForCausalLM.from_pretrained(
    model_name,
    quantize_config=quantize_config,
    torch_dtype="auto",
    device_map="auto",
)

# Build calibration dataset
# GPTQ uses second-order Hessian information to find optimal quantization
# Quality of calibration dataset affects quantization quality significantly
def get_calibration_dataset(tokenizer, n_samples: int = 512, seq_len: int = 512):
    """Use a mix of domain-relevant samples for calibration."""
    dataset = load_dataset("wikitext", "wikitext-2-raw-v1", split="train")
    texts   = [t for t in dataset["text"] if len(t) > 100][:n_samples]
    return [tokenizer(t, return_tensors="pt", max_length=seq_len, truncation=True)["input_ids"][0]
            for t in texts]

calib_dataset = get_calibration_dataset(tokenizer)
model.quantize(calib_dataset)   # ~20-40 minutes for 7B on A100

# Save as GPTQ model
model.save_quantized("./qwen25-7b-gptq-4bit", use_safetensors=True)

# Fast inference with ExLlamaV2 backend (fastest GPTQ runtime)
from auto_gptq import AutoGPTQForCausalLM
gptq_model = AutoGPTQForCausalLM.from_quantized(
    "./qwen25-7b-gptq-4bit",
    use_safetensors=True,
    device_map="auto",
    inject_fused_attention=True,   # Fused attention kernel for speed
)</code></pre>

<h3>4. ONNX Export for Cross-Platform Deployment</h3>
<pre><code class="language-python">from optimum.exporters.onnx import main_export
from optimum.onnxruntime import ORTModelForCausalLM
from transformers import AutoTokenizer

# Export to ONNX — supports: CPUs, GPUs, Jetson Nano, Raspberry Pi, Windows ARM
main_export(
    model_name_or_path="microsoft/Phi-4-mini-instruct",
    output="./phi4-mini-onnx",
    task="text-generation-with-past",   # With KV-cache for fast inference
    device="cpu",
    dtype="fp32",        # Use fp32 for CPU compatibility; fp16 for GPU
)

# Load and run inference with ONNX Runtime
ort_model = ORTModelForCausalLM.from_pretrained("./phi4-mini-onnx")
tokenizer  = AutoTokenizer.from_pretrained("microsoft/Phi-4-mini-instruct")

inputs = tokenizer("Explain Rust ownership in one paragraph.", return_tensors="pt")
outputs = ort_model.generate(**inputs, max_new_tokens=150)
print(tokenizer.decode(outputs[0], skip_special_tokens=True))

# ── ONNX Runtime on edge devices ─────────────────────────────────────────
# For Raspberry Pi 4 (ARM64): use ort-nightly[arm64] wheel
# For Jetson Nano (CUDA): use ort-nightly[gpu] wheel
# For mobile (iOS/Android): use ORT Mobile package
# Performance on Raspberry Pi 4 (Q4 GGUF): ~2 tokens/second for 3B model</code></pre>`,

  exercises: [
    {
      title: "Compare AWQ vs GPTQ vs GGUF Quality on 50 Benchmarks",
      description: "Take one SLM (e.g., Qwen2.5-3B-Instruct). Create 4 quantized versions: (1) AWQ INT4, (2) GPTQ INT4, (3) GGUF Q4_K_M, (4) GGUF Q8_0 (high quality reference). Run all 4 on the same 50-question benchmark (mix of MMLU questions). Measure: accuracy per quantization format, file size on disk, inference throughput (tokens/sec), peak memory usage. Create a comprehensive comparison table. Which format would you choose for: (a) a server deployment with 8GB VRAM budget, (b) a developer laptop with no GPU, (c) a Raspberry Pi with 4GB RAM?",
      hint: "For GGUF creation: clone llama.cpp, use python convert_hf_to_gguf.py and then llama-quantize for different formats. Load GGUF with llama-cpp-python: from llama_cpp import Llama; model = Llama(model_path='model.gguf', n_gpu_layers=0 for CPU). For AWQ: pip install autoawq. For GPTQ: pip install auto-gptq. Use the same MMLU questions via datasets.load_dataset('cais/mmlu', 'all')."
    },
    {
      title: "Build a Quantization Quality Evaluator",
      description: "Build a QuantizationQualityEvaluator that: (1) takes a base model and a quantized model as input, (2) computes perplexity on a held-out text corpus (use wikitext-103 test split), (3) runs 20 representative task prompts and scores outputs with semantic similarity to the base model's outputs using sentence-transformers (cosine similarity), (4) measures KL divergence between base and quantized model's output probability distributions on 100 sample prompts, (5) produces a final quality report with: perplexity delta, average semantic similarity, average KL divergence, recommendation (acceptable/marginal/unacceptable). Test on Q4_K_M vs Q8_0 vs FP16 to validate that your evaluator correctly ranks them by quality.",
      hint: "Perplexity = exp(average cross-entropy loss). Compute with: loss = model(input_ids, labels=input_ids).loss; ppl = torch.exp(loss). Lower perplexity = better. For KL divergence: kl = torch.nn.functional.kl_div(q.log(), p, reduction='batchmean') where p=base_proba, q=quantized_proba. Recommendation thresholds: perplexity delta < 0.5 → acceptable; 0.5-2.0 → marginal; >2.0 → unacceptable."
    }
  ],

  resources: [
    { title: "GPTQ Paper — Accurate Post-Training Quantization", url: "https://arxiv.org/abs/2210.17323", type: "article" },
    { title: "AWQ Paper — Activation-Aware Weight Quantization", url: "https://arxiv.org/abs/2306.00978", type: "article" },
    { title: "AutoAWQ — Fast AWQ Quantization", url: "https://github.com/casper-hansen/AutoAWQ", type: "tool" },
    { title: "AutoGPTQ — GPTQ Quantization Library", url: "https://github.com/PanQiWei/AutoGPTQ", type: "tool" },
    { title: "GGUF Format Documentation", url: "https://github.com/ggerganov/ggml/blob/master/docs/gguf.md", type: "article" },
    { title: "Optimum — HuggingFace Optimization Library (ONNX, OpenVINO)", url: "https://huggingface.co/docs/optimum/index", type: "official" },
    { title: "Unsloth Documentation", url: "https://docs.unsloth.ai/", type: "official" },
    { title: "llama.cpp — GitHub Repository", url: "https://github.com/ggerganov/llama.cpp", type: "github" },
    { title: "HuggingFace — Quantization Overview", url: "https://huggingface.co/docs/transformers/main/en/quantization/overview", type: "official" },
    { title: "TRL — Supervised Fine-Tuning Trainer Docs", url: "https://huggingface.co/docs/trl/sft_trainer", type: "official" }
  ],

  quiz: [
    {
      question: "AWQ (Activation-Aware Weight Quantization) achieves better quality than naive round-to-nearest INT4 quantization. What is the key technique that enables this?",
      options: [
        "AWQ uses more bits for important weights and fewer bits for unimportant weights",
        "AWQ identifies 'salient' weights (those that produce large activation magnitudes) and scales them up before quantization, making them easier to represent accurately at 4-bit precision — then scales the corresponding activation down to compensate, preserving mathematical equivalence",
        "AWQ applies quantization iteratively, starting with the largest model layers and working inward",
        "AWQ uses a mixed-precision scheme: 8-bit for attention layers, 4-bit for MLP layers"
      ],
      answer: 1,
      explanation: "AWQ's key insight: about 1% of weights are 'salient' — when quantized to 4-bit, they cause disproportionate quality loss because they activate large activation values. Quantizing a weight w that typically activates x = 100 introduces error: Δw × x = Δw × 100. But if you scale: w' = s × w (scale up weight by factor s), and the weight is now quantized with smaller relative error. Then you apply x' = x / s (scale down activation) to compensate. The mathematical output w × x = w' × x' is preserved. Because w' is now larger, the quantization levels (which are at fixed intervals of (max-min)/15 for 4-bit) cover the important part of the weight range more finely, reducing quantization error. This is equivalent to using more 'effective bits' for the important weights without actually storing more bits."
    },
    {
      question: "What is the difference between Q4_K_M and Q4_0 GGUF quantization formats, and when should you prefer Q4_K_M?",
      options: [
        "Q4_K_M uses 4 bits for model weights and M bits for KV cache; Q4_0 uses 4 bits for everything",
        "Q4_K_M uses k-quants (grouped quantization with mixed precision for different tensor types — attention tensors use higher precision than MLP tensors); Q4_0 uses simple uniform 4-bit quantization. Q4_K_M consistently outperforms Q4_0 at similar file sizes",
        "Q4_K_M is only compatible with Metal (macOS GPU); Q4_0 is cross-platform",
        "Q4_K_M quantizes key and query tensors separately from value tensors; Q4_0 quantizes them identically"
      ],
      answer: 1,
      explanation: "GGUF k-quants (Q2_K, Q3_K, Q4_K, etc.) use a mixed-precision approach at the tensor level. The 'K' means k-quants, and the 'M' means medium (other variants: S=small, L=large). K-quant models assign different quantization precisions to different tensor types based on their sensitivity: attention output weights and embedding layers are kept at slightly higher precision, while less sensitive MLP intermediate layers use more aggressive quantization. This keeps the most quality-critical tensors accurate while still achieving overall 4-bit storage efficiency. In practice, Q4_K_M typically achieves 0.3-0.5 perplexity points better than Q4_0 at the same file size, and is the recommended default for production deployments where quality matters."
    }
  ]
};
