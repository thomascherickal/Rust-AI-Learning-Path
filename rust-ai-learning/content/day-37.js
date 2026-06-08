export default {
  day: 37, date: "2026-07-28", phase: 2, week: 8, weekday: "Tuesday",
  type: "lesson", title: "Fine-Tuning LLMs: LoRA, QLoRA & PEFT",
  shortTitle: "LoRA & QLoRA", difficulty: "expert",
  estimatedTime: "4 hours", techPills: ["pytorch", "python", "ai"],
  topics: ["lora", "qlora", "peft", "fine-tuning", "parameter-efficient", "bitsandbytes", "adapters"],
  description: "Fine-tune large language models efficiently with LoRA and QLoRA — achieve near full fine-tuning quality at 10% of the memory cost.",
  objectives: [
    "Understand why full fine-tuning is prohibitively expensive for most teams",
    "Master LoRA math: low-rank decomposition of weight updates",
    "Apply QLoRA: 4-bit quantized base model + LoRA adapters",
    "Use PEFT and Hugging Face Trainer for clean training",
    "Merge LoRA adapters back into the base model",
    "Evaluate: LoRA vs full fine-tuning quality comparison"
  ],
  theory: `
<h3>LoRA Math: Why Low-Rank Works</h3>
<p>A full fine-tuned weight matrix W' = W + ΔW where ΔW ∈ ℝ^{d×k}. For d=k=4096 (LLaMA layer), ΔW has 16M parameters.<br><strong>LoRA approximates ΔW ≈ BA where B ∈ ℝ^{d×r}, A ∈ ℝ^{r×k}, with r << d,k</strong>. For r=8: only 2×4096×8 = 65K parameters — 244x fewer!</p>

<pre><code class="language-python">from peft import (
    LoraConfig, TaskType, get_peft_model,
    AutoPeftModelForCausalLM, PeftModel,
    prepare_model_for_kbit_training
)
from transformers import (
    AutoModelForCausalLM, AutoTokenizer,
    BitsAndBytesConfig, TrainingArguments
)
from trl import SFTTrainer, DataCollatorForCompletionOnlyLM
from datasets import load_dataset
import torch

# ─── QLoRA SETUP ──────────────────────────────────────────────
# Step 1: Load base model in 4-bit quantization
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",           # NormalFloat4 — best for LLMs
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True,      # Double quantization: 4.84→3.95 bits/param
)

model_id = "meta-llama/Llama-3.2-1B-Instruct"  # or mistralai/Mistral-7B-v0.1

model = AutoModelForCausalLM.from_pretrained(
    model_id,
    quantization_config=bnb_config,
    device_map="auto",
    trust_remote_code=True,
    attn_implementation="flash_attention_2",  # 2-4x faster attention
)
tokenizer = AutoTokenizer.from_pretrained(model_id, trust_remote_code=True)
if tokenizer.pad_token is None:
    tokenizer.pad_token = tokenizer.eos_token

# Critical! Prepare for k-bit training
model = prepare_model_for_kbit_training(model)

# Step 2: Configure LoRA
lora_config = LoraConfig(
    task_type=TaskType.CAUSAL_LM,
    r=8,                                  # Rank — try 8, 16, 32, 64
    lora_alpha=16,                        # Scale: alpha/r = 2.0 (controls magnitude)
    lora_dropout=0.05,
    target_modules=[                       # Which layers to adapt
        "q_proj", "k_proj", "v_proj",     # Attention projections
        "o_proj",                          # Output projection
        "gate_proj", "up_proj", "down_proj",  # MLP
    ],
    bias="none",
)

model = get_peft_model(model, lora_config)
model.print_trainable_parameters()
# "trainable params: 3,407,872 || all params: 1,241,860,096 || trainable%: 0.27"

# ─── DATA PREPARATION ─────────────────────────────────────────
dataset = load_dataset("json", data_files={"train": "train.jsonl", "test": "test.jsonl"})

def format_sample(sample):
    """Format for instruction tuning."""
    return f"""<|system|>
{sample.get('system', 'You are a helpful assistant.')}</s>
<|user|>
{sample['instruction']}</s>
<|assistant|>
{sample['response']}</s>"""

# ─── TRAINING ─────────────────────────────────────────────────
training_args = TrainingArguments(
    output_dir="./qlora-output",
    num_train_epochs=3,
    per_device_train_batch_size=4,
    gradient_accumulation_steps=4,        # Effective batch = 16
    gradient_checkpointing=True,          # Trade compute for memory
    learning_rate=2e-4,
    weight_decay=0.001,
    fp16=False, bf16=True,               # bfloat16 for modern GPUs
    max_grad_norm=0.3,
    warmup_ratio=0.03,
    lr_scheduler_type="cosine",
    logging_steps=10,
    save_strategy="epoch",
    evaluation_strategy="epoch",
    load_best_model_at_end=True,
    report_to=["wandb"],
)

trainer = SFTTrainer(
    model=model,
    args=training_args,
    train_dataset=dataset["train"],
    eval_dataset=dataset["test"],
    tokenizer=tokenizer,
    max_seq_length=2048,
    formatting_func=format_sample,
    packing=True,              # Pack multiple samples into one context — faster!
)

trainer.train()

# ─── MERGE AND SAVE ───────────────────────────────────────────
# Option A: Save just the adapters (small, composable)
model.save_pretrained("lora-adapters-only")

# Option B: Merge adapters into base model (standalone)
merged = model.merge_and_unload()
merged.save_pretrained("merged-model")
tokenizer.save_pretrained("merged-model")

print("Training complete! Adapters saved.")
</code></pre>

<h3>LoRA vs QLoRA vs Full Fine-tuning</h3>
<table class="comparison-table">
  <tr><th>Method</th><th>GPU RAM (7B model)</th><th>Quality</th><th>Speed</th></tr>
  <tr><td>Full Fine-tune</td><td>~80GB (3x model size)</td><td>Best</td><td>Slowest</td></tr>
  <tr><td>LoRA (bf16)</td><td>~14GB</td><td>~95% of full</td><td>Fast</td></tr>
  <tr class="highlight"><td>QLoRA (4-bit + LoRA)</td><td>~6GB</td><td>~93% of full</td><td>Moderate</td></tr>
  <tr><td>Prompt Tuning</td><td><4GB</td><td>~85% of full</td><td>Fastest</td></tr>
</table>
  `,
  resources: [
    { title: "LoRA Paper (Hu et al., 2021)", url: "https://arxiv.org/abs/2106.09685", type: "article" },
    { title: "QLoRA Paper (Dettmers et al., 2023)", url: "https://arxiv.org/abs/2305.14314", type: "article" },
    { title: "Hugging Face PEFT Library", url: "https://huggingface.co/docs/peft", type: "official" },
    { title: "TRL (Transformer Reinforcement Learning)", url: "https://huggingface.co/docs/trl", type: "official" },
    { title: "Sebastian Raschka — LLM Fine-Tuning Guides", url: "https://github.com/rasbt/LLMs-from-scratch", type: "article" },
    { title: "Axolotl — Best Fine-tuning Framework", url: "https://github.com/axolotl-org/axolotl", type: "tool" }
  ],
  exercises: [
    { title: "Rank Ablation Study", description: "Fine-tune the same model with LoRA ranks r=[4, 8, 16, 32]. For each rank, record: trainable parameters, training time, and final eval loss. Plot the quality vs efficiency tradeoff. At what rank does quality plateau?", hint: "Keep all other hyperparameters identical. Training time scales roughly linearly with r. Quality often plateaus around r=16-32 for most tasks." },
    { title: "Task Arithmetic with Adapters", description: "Train 2 LoRA adapters for different tasks: (A) code generation, (B) summarization. Then try combining them: model = base + 0.5*A + 0.5*B. Does the combined model perform both tasks? (Task vector addition)", hint: "Load both adapters with PeftModel, access .adapter_layers, and average the weights. This is 'model merging'." }
  ],
  aiCode: `
<pre><code class="language-python"># AI-generated: Custom LoRA implementation from scratch (educational)
import torch
import torch.nn as nn
import math

class LoRALinear(nn.Module):
    """LoRA-augmented linear layer. Trainable: A, B. Frozen: weight."""
    def __init__(self, original: nn.Linear, r: int = 8, lora_alpha: float = 16.0, dropout: float = 0.0):
        super().__init__()
        self.original = original
        for param in self.original.parameters():
            param.requires_grad = False  # Freeze base weights!

        d_in, d_out = original.in_features, original.out_features
        self.r = r
        self.scale = lora_alpha / r

        # LoRA matrices: ΔW = B @ A, initialized so ΔW ≈ 0 at start
        self.lora_A = nn.Parameter(torch.empty(r, d_in))  # [r, d_in]
        self.lora_B = nn.Parameter(torch.zeros(d_out, r))  # [d_out, r]
        # A is initialized with kaiming, B with zeros -> ΔW = B@A = 0 initially
        nn.init.kaiming_uniform_(self.lora_A, a=math.sqrt(5))
        self.dropout = nn.Dropout(dropout)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # Base: original linear
        base = self.original(x)
        # LoRA: x @ A^T @ B^T * scale = x @ (BA)^T * scale
        lora = self.dropout(x) @ self.lora_A.T @ self.lora_B.T * self.scale
        return base + lora

    def merge_weights(self):
        """Merge LoRA into base for deployment (no extra compute)."""
        with torch.no_grad():
            self.original.weight.data += self.scale * (self.lora_B @ self.lora_A)
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — LoRA from Scratch:</strong>
  <ol>
    <li>lora_B is initialized to zeros — why? What would happen if both A and B were random at the start?</li>
    <li>The scale = lora_alpha / r. For r=8, alpha=16: scale=2.0. What does this scale control?</li>
    <li>merge_weights() adds the LoRA update permanently. After merging, can you "un-merge"? Why does this matter?</li>
    <li>lora_A has shape [r, d_in] and lora_B has [d_out, r]. Show that B@A gives a [d_out, d_in] matrix — same shape as the original weight update ΔW.</li>
  </ol>
</div>
  `,
  quiz: [
    {
      question: "Why is gradient checkpointing (gradient_checkpointing=True) necessary for QLoRA on large models?",
      options: [
        "It saves gradients to disk for fault tolerance",
        "It trades compute for memory: instead of storing all intermediate activations during forward pass, it recomputes them during backward pass — reducing peak GPU memory by up to 60% at the cost of ~30% slower training",
        "It enables gradient accumulation across multiple GPUs",
        "It clips gradient norms automatically"
      ],
      answer: 1,
      explanation: "During backprop, PyTorch needs all forward activations to compute gradients. For a 7B model, storing all activations uses more GPU RAM than the model itself. Gradient checkpointing discards activations after each block and recomputes them on-the-fly during backward pass. Memory: 60% reduction. Speed: ~30% slower. For QLoRA on a single consumer GPU (24GB), this is often the difference between fitting vs OOM."
    }
  ]
};
