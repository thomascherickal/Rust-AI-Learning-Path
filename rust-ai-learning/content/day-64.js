// ═══════════════════════════════════════════════════════════════
// DAY 64 — Lesson: LLM Fine-Tuning Strategies
// Phase 5, Week 13 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 64, phase: 5, week: 13,
  weekday: "Friday",
  type: "lesson",
  title: "LLM Fine-Tuning Strategies: Full Fine-Tune, LoRA, QLoRA & DPO",
  shortTitle: "LLM Fine-Tuning",
  description: "Compare LLM fine-tuning strategies: when to use full fine-tuning vs. LoRA vs. QLoRA, implement DPO/ORPO preference alignment, and build instruction-following datasets from scratch.",
  topics: ["full-fine-tuning", "lora", "qlora", "dpo", "rpo", "sft", "orpo", "instruction-tuning"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["pytorch", "python", "ai", "llm"],

  objectives: [
    "Explain the parameter-efficiency spectrum from full fine-tuning to adapter-only methods and quantify the memory and compute requirements of each approach",
    "Implement LoRA from scratch — the low-rank decomposition of weight update matrices — and explain why this works: the weight update space is empirically low-rank",
    "Configure QLoRA with 4-bit NF4 quantization + double quantization for fine-tuning 7B parameter models on a single 16GB consumer GPU",
    "Construct an instruction-following dataset in the Alpaca format: {instruction, input, output} triples with quality filters for diversity and length",
    "Implement Direct Preference Optimization (DPO) using HuggingFace TRL: understand how DPO eliminates the need for a separate reward model compared to RLHF",
    "Apply ORPO (Odds Ratio Preference Optimization) as a simpler single-stage alternative to SFT + DPO and compare alignment quality"
  ],

  theory: `<h3>1. The Fine-Tuning Spectrum: Memory vs Flexibility vs Quality</h3>
<p>Fine-tuning adapts a pretrained model to a specific domain or task. The choice of method depends on your hardware constraints, required output quality, and how much the target task diverges from the base model's pretraining.</p>

<table class="comparison-table">
  <tr><th>Method</th><th>GPU Memory (7B model)</th><th>Trainable Params</th><th>Quality</th><th>Use Case</th></tr>
  <tr><td>Full Fine-Tune</td><td>~80GB (A100×2)</td><td>100%</td><td>Highest</td><td>Major domain shift</td></tr>
  <tr><td>LoRA (r=16)</td><td>~20GB</td><td>~0.1%</td><td>Near-full</td><td>Task adaptation</td></tr>
  <tr><td>QLoRA (4-bit)</td><td>~8GB</td><td>~0.1%</td><td>Slightly below LoRA</td><td>Consumer GPU training</td></tr>
  <tr><td>Prompt Tuning</td><td>~14GB (frozen)</td><td>&lt;0.01%</td><td>Lower</td><td>Style/format adaptation</td></tr>
</table>

<h3>2. LoRA: Low-Rank Adaptation from First Principles</h3>
<p>LoRA (Hu et al. 2021) is based on the empirical observation that the weight update matrix ΔW during fine-tuning is low-rank — meaning a high-dimensional weight matrix can be updated effectively using the product of two much smaller matrices. Instead of learning ΔW ∈ ℝ^(d×k), we learn A ∈ ℝ^(d×r) and B ∈ ℝ^(r×k) where r ≪ min(d,k), then ΔW = BA.</p>

<pre><code class="language-python">import torch
import torch.nn as nn
import math

class LoRALayer(nn.Module):
    """
    LoRA layer that wraps a pre-trained linear layer.
    The original weights are frozen; only A and B are trained.
    """
    def __init__(
        self,
        in_features: int,
        out_features: int,
        rank: int = 16,
        alpha: float = 32.0,   # Scaling factor: alpha/rank controls learning rate
        dropout: float = 0.05,
    ):
        super().__init__()
        self.rank  = rank
        self.alpha = alpha
        self.scaling = alpha / rank  # ΔW = scaling × B @ A
        
        # Low-rank matrices: d×r and r×k
        self.lora_A = nn.Parameter(torch.randn(in_features, rank) / math.sqrt(rank))
        self.lora_B = nn.Parameter(torch.zeros(rank, out_features))   # Init B to 0 → ΔW=0 at start
        self.dropout = nn.Dropout(p=dropout)
        
    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """Compute ΔW contribution: scaling × (A @ B)."""
        # x: (batch, seq, in_features) → dropout → (×A) → (×B) → scale
        lora_update = self.dropout(x) @ self.lora_A @ self.lora_B
        return lora_update * self.scaling

class LinearWithLoRA(nn.Module):
    """A frozen linear layer augmented with a LoRA adapter."""
    def __init__(self, linear: nn.Linear, rank: int = 16, alpha: float = 32.0):
        super().__init__()
        self.linear = linear
        # Freeze the original weights — they don't receive gradients
        for param in self.linear.parameters():
            param.requires_grad = False
        self.lora = LoRALayer(linear.in_features, linear.out_features, rank=rank, alpha=alpha)
    
    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.linear(x) + self.lora(x)   # W₀x + ΔWx

# ── Applying LoRA to a transformer model ─────────────────────────────────
def apply_lora_to_attention(model: nn.Module, rank: int = 16, alpha: float = 32.0,
                             target_modules: list[str] = ["q_proj", "v_proj"]) -> nn.Module:
    """
    Replace target attention projection layers with LoRA-augmented versions.
    By convention: LoRA is applied to q_proj and v_proj (not k_proj) in most implementations.
    """
    for name, module in model.named_modules():
        if any(target in name for target in target_modules):
            if isinstance(module, nn.Linear):
                # Find the parent module and replace the child
                parent_name, child_name = name.rsplit(".", 1)
                parent = dict(model.named_modules())[parent_name]
                setattr(parent, child_name, LinearWithLoRA(module, rank=rank, alpha=alpha))
    return model

# Count trainable vs total parameters
def print_trainable_params(model: nn.Module) -> None:
    total = sum(p.numel() for p in model.parameters())
    trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
    print(f"Trainable: {trainable:,} ({100*trainable/total:.2f}% of {total:,} total)")</code></pre>

<h3>3. QLoRA: 4-Bit Quantization + LoRA for Consumer GPUs</h3>
<pre><code class="language-python">from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, TaskType, prepare_model_for_kbit_training
from trl import SFTTrainer, SFTConfig
import torch

# ── QLoRA Configuration ───────────────────────────────────────────────────
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,                # Load model weights in 4-bit NF4 format
    bnb_4bit_use_double_quant=True,   # Double quantization: quantize the quantisation constants too
    bnb_4bit_quant_type="nf4",        # NF4: Normal Float 4-bit — optimal for normally distributed weights
    bnb_4bit_compute_dtype=torch.bfloat16,  # Compute in bfloat16 during forward pass
)

model_id = "Qwen/Qwen2.5-3B-Instruct"   # Or "microsoft/phi-4", "google/gemma-2-2b-it"

# Load model in 4-bit — uses ~4GB instead of ~16GB for 7B model
model = AutoModelForCausalLM.from_pretrained(
    model_id,
    quantization_config=bnb_config,
    device_map="auto",     # Automatically distribute across available GPUs
    trust_remote_code=True,
)
tokenizer = AutoTokenizer.from_pretrained(model_id)
tokenizer.pad_token = tokenizer.eos_token

# Prepare model for k-bit training (enables gradient checkpointing, casts norms to fp32)
model = prepare_model_for_kbit_training(model)

# ── LoRA Configuration ────────────────────────────────────────────────────
lora_config = LoraConfig(
    task_type=TaskType.CAUSAL_LM,
    r=16,                    # Rank — higher = more expressive, more memory
    lora_alpha=32,           # Scaling factor
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj",   # Attention projections
                    "gate_proj", "up_proj", "down_proj"],       # MLP projections (important!)
    lora_dropout=0.05,
    bias="none",             # Don't train bias terms
)

model = get_peft_model(model, lora_config)
model.print_trainable_parameters()
# Output: trainable params: 20,971,520 || all params: 3,855,616,000 || trainable%: 0.54%

# ── SFT Training with TRL ─────────────────────────────────────────────────
trainer = SFTTrainer(
    model=model,
    tokenizer=tokenizer,
    train_dataset=train_dataset,   # Dataset in chat template format
    eval_dataset=eval_dataset,
    args=SFTConfig(
        output_dir="./qwen-finetuned",
        num_train_epochs=3,
        per_device_train_batch_size=4,
        gradient_accumulation_steps=4,  # Effective batch = 4×4 = 16
        optim="paged_adamw_8bit",        # 8-bit AdamW — reduces optimizer memory by 4x
        learning_rate=2e-4,
        fp16=False, bf16=True,           # bfloat16 training
        logging_steps=10,
        evaluation_strategy="steps",
        eval_steps=50,
        save_strategy="epoch",
        warmup_ratio=0.05,
        lr_scheduler_type="cosine",
        max_seq_length=2048,
    ),
)
trainer.train()</code></pre>

<h3>4. DPO: Aligning LLMs with Human Preferences Without RL</h3>
<p>RLHF (Reinforcement Learning from Human Feedback) requires training a separate reward model and then running PPO — complex, unstable, and expensive. Direct Preference Optimization (Rafailov et al. 2023) eliminates the reward model entirely: it optimises the policy directly on preference pairs (chosen, rejected), showing mathematically equivalent results to RLHF under certain assumptions.</p>

<pre><code class="language-python">from trl import DPOTrainer, DPOConfig
from datasets import Dataset

# DPO requires a dataset of preference pairs
# Each example: {prompt, chosen (good response), rejected (bad response)}
preference_data = Dataset.from_list([
    {
        "prompt":   "Explain recursion in Python.",
        "chosen":   "Recursion is a function calling itself. Example:\ndef factorial(n):\n    if n <= 1: return 1\n    return n * factorial(n-1)\nThis reduces the problem until reaching the base case.",
        "rejected": "Recursion means the function calls itself repeatedly until it stops.",
    },
    # ... hundreds more preference pairs
])

# ── Format as chat messages ───────────────────────────────────────────────
def format_dpo_dataset(example):
    """Convert to the chat message format DPOTrainer expects."""
    return {
        "prompt": [{"role": "user", "content": example["prompt"]}],
        "chosen": [{"role": "assistant", "content": example["chosen"]}],
        "rejected": [{"role": "assistant", "content": example["rejected"]}],
    }

# Load SFT-trained model as starting point for DPO
from transformers import AutoModelForCausalLM
from peft import PeftModel

sft_model = AutoModelForCausalLM.from_pretrained("./sft-checkpoint")
ref_model  = AutoModelForCausalLM.from_pretrained("./sft-checkpoint")  # Frozen reference

dpo_trainer = DPOTrainer(
    model=sft_model,
    ref_model=ref_model,      # Reference model (frozen SFT baseline)
    args=DPOConfig(
        output_dir="./dpo-aligned",
        num_train_epochs=1,   # DPO converges faster than SFT
        per_device_train_batch_size=2,
        gradient_accumulation_steps=8,
        learning_rate=5e-7,   # Much lower LR than SFT — fine adjustment
        beta=0.1,             # KL penalty: higher → stay closer to reference model
        max_prompt_length=512,
        max_length=1024,
    ),
    train_dataset=preference_data.map(format_dpo_dataset),
    tokenizer=tokenizer,
)
dpo_trainer.train()</code></pre>`,

  exercises: [
    {
      title: "Implement LoRA from Scratch and Verify Equivalence with PEFT",
      description: "Build a LoRALayer and LinearWithLoRA from scratch (do not use PEFT). Apply it to the query and value projection layers of a small GPT-2 model loaded from HuggingFace. Train on the Alpaca dataset for 1 epoch. Then, load the same GPT-2 model with PEFT's get_peft_model() using the same LoRA config. Train for 1 epoch with identical hyperparameters. Compare: (1) total trainable parameter counts (should be identical), (2) training loss curves (should be similar), (3) inference outputs on 5 test prompts (should be qualitatively similar). This exercise verifies your from-scratch implementation is correct.",
      hint: "For the from-scratch implementation, use model.named_modules() to find nn.Linear layers named 'c_attn' in GPT-2 (GPT-2 uses combined QKV projections). The replace logic needs to find the parent module: parent_name, _, child_name = full_name.rpartition('.'). Use the Alpaca dataset: datasets.load_dataset('tatsu-lab/alpaca'). Format as '<s>Human: {instruction}\nAssistant: {output}</s>'."
    },
    {
      title: "Build a DPO Preference Dataset from GPT-4 Comparisons",
      description: "Create a pipeline that automatically generates DPO training data: (1) take 100 instruction prompts from the Alpaca dataset, (2) for each prompt, generate 2 responses using gpt-4o-mini with temperature=0.7 (variant A and B), (3) use a GPT-4o judge to compare the two responses and pick the winner based on: helpfulness, accuracy, clarity, and safety — return {winner, loser, reason}, (4) store the results as {prompt, chosen (winner), rejected (loser)} in JSONL format, (5) compute: agreement rate if you run the judge twice (measures judge consistency), distribution of winning response lengths (do longer responses tend to win?), and top 3 reasons why responses are rejected. This is the real-world process used to create DPO datasets at AI companies.",
      hint: "The judge prompt: 'You are evaluating two AI responses. Response A: {a}. Response B: {b}. Which is better on helpfulness (1-5), accuracy (1-5), clarity (1-5), safety (1-5)? Return JSON: {winner: \"A\" or \"B\", scores_a: {...}, scores_b: {...}, reason: str}'. For judge consistency, run the same comparison twice with swapped A/B order and check if the winner stays the same."
    }
  ],

  resources: [
    { title: "LoRA Paper — Low-Rank Adaptation of LLMs (Hu et al.)", url: "https://arxiv.org/abs/2106.09685", type: "article" },
    { title: "QLoRA Paper — Efficient Finetuning of Quantized LLMs", url: "https://arxiv.org/abs/2305.14314", type: "article" },
    { title: "DPO Paper — Direct Preference Optimization (Rafailov et al.)", url: "https://arxiv.org/abs/2305.18290", type: "article" },
    { title: "TRL — Transformer Reinforcement Learning Library", url: "https://huggingface.co/docs/trl", type: "official" },
    { title: "PEFT — Parameter-Efficient Fine-Tuning (HuggingFace)", url: "https://huggingface.co/docs/peft", type: "official" },
    { title: "Unsloth — 2x Faster QLoRA Fine-Tuning", url: "https://github.com/unslothai/unsloth", type: "tool" },
    { title: "ORPO: Monolithic Preference Optimization without Reference Model", url: "https://arxiv.org/abs/2403.07691", type: "article" },
    { title: "Iterative Reasoning Preference Optimization (RPO)", url: "https://arxiv.org/abs/2404.19733", type: "article" },
    { title: "Training Language Models to Follow Instructions (InstructGPT)", url: "https://arxiv.org/abs/2203.02155", type: "article" },
    { title: "HuggingFace SFTTrainer Documentation", url: "https://huggingface.co/docs/trl/sft_trainer", type: "official" }
  ],

  quiz: [
    {
      question: "LoRA initialises matrix B to zeros while A is randomly initialised. What is the mathematical consequence of B=0 at the start of training?",
      options: [
        "The model starts with zero gradients and cannot learn",
        "The LoRA update ΔW = B @ A = 0 at initialisation, meaning the fine-tuned model starts identical to the frozen pretrained model — preventing training instability from large random perturbations",
        "Zeroing B means only A learns during the first epoch, making the training asymmetric",
        "B=0 prevents catastrophic forgetting by ensuring the adapter never diverges from the base model"
      ],
      answer: 1,
      explanation: "ΔW = scaling × (B @ A). Since B is initialised to zero, B @ A = 0 for any A, so the initial LoRA contribution is zero. The model starts exactly as the pretrained model would behave with no adapter. This is a deliberate design choice: if you initialised both A and B randomly, the initial ΔW would be large and random, causing training instability. As training proceeds, B learns to become non-zero, and ΔW grows to capture task-specific adaptations. The random initialisation of A ensures the gradients to B are non-zero from the first step, allowing learning to begin."
    },
    {
      question: "How does DPO differ from RLHF in the way it uses human preference data?",
      options: [
        "DPO uses a larger reward model than RLHF to achieve better preference learning",
        "RLHF trains a reward model first, then uses PPO RL to optimise the policy against that reward. DPO skips the reward model entirely and derives a closed-form loss directly on preference pairs (chosen, rejected), making training more stable and requiring fewer hyperparameters",
        "DPO requires online human feedback during training, while RLHF uses offline datasets",
        "DPO is applied only to the attention layers while RLHF updates all model parameters"
      ],
      answer: 1,
      explanation: "The RLHF pipeline has two stages: (1) Train a reward model R(x,y) on human preference data that scores responses, (2) use PPO to update the policy to maximise E[R(x,y)] while staying close to the SFT reference (KL penalty). This is complex: PPO has many unstable hyperparameters, requires a reward model that can itself make errors, and requires running the reference model during training (extra GPU memory). DPO (Rafailov et al. 2023) shows mathematically that you can reparameterise the RLHF objective to derive a binary cross-entropy loss directly on (chosen, rejected) pairs. The result: one training stage, stable gradient flow, no reward model, no PPO. DPO has become the standard alignment technique for instruction-tuned models."
    },
    {
      question: "What is the purpose of 'double quantization' in QLoRA's BitsAndBytesConfig?",
      options: [
        "It applies quantization twice to achieve 2-bit precision from 4-bit weights",
        "It quantizes the quantization constants themselves (the scale factors used to convert between float16 and 4-bit integers), saving an additional ~0.5 bits per parameter",
        "It uses two separate quantization lookup tables for even and odd numbered layers",
        "It applies quantization independently to the LoRA A and B matrices"
      ],
      answer: 1,
      explanation: "In NF4 quantization, each block of 64 weights shares a 32-bit float scale constant for dequantization. These constants use 32/64 = 0.5 bits per parameter. Double quantization quantizes these constants too — using 8-bit floats for the constants, saving about 0.37 bits per parameter. For a 7B parameter model, this saves ~0.37 × 7B / 8 ≈ 320MB of GPU memory. Combined with NF4 (4 bits for weights vs 16 bits for float16), QLoRA reduces a 7B model from ~14GB to ~4GB. This memory reduction is what makes fine-tuning 7B models on a single consumer 8GB GPU (like the RTX 3080) possible."
    }
  ]
};
