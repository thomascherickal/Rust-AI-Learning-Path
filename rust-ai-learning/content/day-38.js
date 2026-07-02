// ═══════════════════════════════════════════════════════════════
// DAY 38 — Fine-Tuning LLMs: LoRA, QLoRA & PEFT with HuggingFace
// Phase 3, Week 8 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 38, phase: 3, week: 8,
  weekday: "Tuesday",
  type: "lesson",
  title: "Fine-Tuning LLMs: LoRA, QLoRA & PEFT with HuggingFace",
  shortTitle: "LoRA & QLoRA Fine-Tuning",
  description: "Master parameter-efficient fine-tuning (PEFT): understand why full fine-tuning is impractical, implement LoRA and QLoRA adapters to fine-tune a 7B LLM on a single GPU, and push your adapter to HuggingFace Hub.",
  topics: ["lora", "qlora", "peft", "fine-tuning", "huggingface", "bitsandbytes", "trl", "sft"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Explain why full fine-tuning of 7B+ LLMs requires 80GB+ VRAM and how LoRA reduces this to 6-8GB",
    "Implement LoRA adapters with PEFT: configure rank, alpha, and target modules",
    "Apply 4-bit quantisation with bitsandbytes NF4 for QLoRA on consumer GPUs",
    "Fine-tune a Mistral-7B or LLaMA-3-8B model with HuggingFace TRL's SFTTrainer",
    "Evaluate fine-tuned model perplexity and task accuracy vs base model",
    "Push LoRA adapter weights to HuggingFace Hub and merge back into base model"
  ],

  theory: `<h3>Why PEFT? The Parameter Problem</h3>
<table class="comparison-table">
  <tr><th>Method</th><th>Trainable Params</th><th>VRAM (7B model)</th><th>Training Speed</th></tr>
  <tr><td>Full Fine-Tuning</td><td>7,000M (100%)</td><td>~80GB</td><td>Slow</td></tr>
  <tr><td>LoRA (r=16)</td><td>~4M (0.06%)</td><td>~16GB</td><td>3-5x faster</td></tr>
  <tr><td>QLoRA (4-bit+LoRA)</td><td>~4M (0.06%)</td><td>~6GB</td><td>Slightly slower than LoRA</td></tr>
  <tr><td>Prompt Tuning</td><td>~8K (0.0001%)</td><td>~8GB</td><td>Fastest</td></tr>
</table>

<h3>LoRA: Low-Rank Adaptation Theory</h3>
<p>A weight matrix W (d x k) is updated as: <strong>W' = W + BA</strong>, where B is (d x r) and A is (r x k), with rank r &lt;&lt; min(d, k). Instead of updating W directly (d*k parameters), we train only B and A (r*(d+k) parameters). For d=4096, k=4096, r=16: full=16.7M params vs LoRA=131K params — 128x reduction!</p>

<pre><code class="language-python">from peft import LoraConfig, get_peft_model, TaskType
from transformers import AutoModelForCausalLM, AutoTokenizer
import torch

model_id = "mistralai/Mistral-7B-v0.1"

tokenizer = AutoTokenizer.from_pretrained(model_id)
tokenizer.pad_token = tokenizer.eos_token

model = AutoModelForCausalLM.from_pretrained(
    model_id,
    torch_dtype=torch.float16,
    device_map="auto",  # Distribute across available GPUs
)

# Apply LoRA adapter
lora_config = LoraConfig(
    task_type=TaskType.CAUSAL_LM,
    r=16,               # Rank of the low-rank matrices
    lora_alpha=32,      # Scaling factor (usually 2x rank)
    target_modules=["q_proj", "v_proj", "k_proj", "o_proj"],  # Attention layers
    lora_dropout=0.05,
    bias="none",
)

model = get_peft_model(model, lora_config)
model.print_trainable_parameters()
# trainable params: 4,194,304 || all params: 7,245,438,976 || trainable%: 0.0579</code></pre>

<h3>QLoRA: 4-bit Quantisation + LoRA</h3>
<pre><code class="language-python">from transformers import BitsAndBytesConfig
from peft import prepare_model_for_kbit_training

# 4-bit NF4 quantisation config
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_use_double_quant=True,   # Nested quantisation for memory savings
    bnb_4bit_quant_type="nf4",        # Normal Float 4 — better than int4 for LLMs
    bnb_4bit_compute_dtype=torch.bfloat16,
)

# Load model in 4-bit (fits 7B model in 6GB VRAM!)
model = AutoModelForCausalLM.from_pretrained(
    model_id,
    quantization_config=bnb_config,
    device_map="auto",
)

# Prepare for k-bit training (enables gradient checkpointing)
model = prepare_model_for_kbit_training(model)
model = get_peft_model(model, lora_config)
print(f"GPU memory: {torch.cuda.memory_allocated()/1e9:.1f} GB")</code></pre>

<h3>SFTTrainer: Supervised Fine-Tuning</h3>
<pre><code class="language-python">from trl import SFTTrainer, SFTConfig
from datasets import load_dataset

# Dataset: instruction-following format
dataset = load_dataset("timdettmers/openassistant-guanaco", split="train[:5000]")

def format_example(example):
    return {"text": f"### Human: {example['text'].split('### Human:')[1].split('### Assistant:')[0].strip()}
### Assistant: {example['text'].split('### Assistant:')[1].strip()}"}

dataset = dataset.map(format_example)

trainer = SFTTrainer(
    model=model,
    tokenizer=tokenizer,
    train_dataset=dataset,
    args=SFTConfig(
        output_dir="./outputs",
        num_train_epochs=1,
        per_device_train_batch_size=4,
        gradient_accumulation_steps=4,   # Effective batch = 16
        gradient_checkpointing=True,
        optim="paged_adamw_32bit",        # Memory-efficient optimiser for QLoRA
        learning_rate=2e-4,
        lr_scheduler_type="cosine",
        warmup_ratio=0.05,
        logging_steps=10,
        save_strategy="epoch",
        fp16=True,
        dataset_text_field="text",
        max_seq_length=512,
    ),
)

trainer.train()</code></pre>

<h3>Save, Push & Merge Adapter</h3>
<pre><code class="language-python">from peft import PeftModel

# Save adapter only (tiny — just LoRA weights)
model.save_pretrained("./lora-adapter")
tokenizer.save_pretrained("./lora-adapter")

# Push to HuggingFace Hub
model.push_to_hub("your-username/mistral-7b-rust-ai-lora")

# Inference: load base + adapter
base = AutoModelForCausalLM.from_pretrained(model_id, torch_dtype=torch.float16)
merged = PeftModel.from_pretrained(base, "./lora-adapter")

# Merge adapter weights into base (for faster inference, no PEFT overhead)
merged = merged.merge_and_unload()
merged.save_pretrained("./merged-model")

# Generate text
inputs = tokenizer("Explain Rust ownership:", return_tensors="pt").to("cuda")
with torch.no_grad():
    output = merged.generate(**inputs, max_new_tokens=200, temperature=0.7)
print(tokenizer.decode(output[0], skip_special_tokens=True))</code></pre>

<div class="info-box important">⚠️ <strong>Training Data Quality:</strong> 1000 high-quality, diverse examples outperform 100,000 noisy ones. Use the Alpaca or ShareGPT instruction format consistently. Always evaluate on a held-out set — if perplexity on the eval set is rising while training loss falls, you are overfitting (reduce epochs or increase dropout).</div>`,

  resources: [
    { title: "HuggingFace PEFT Documentation", url: "https://huggingface.co/docs/peft/index", type: "official" },
    { title: "QLoRA Paper (Dettmers et al. 2023)", url: "https://arxiv.org/abs/2305.14314", type: "paper" },
    { title: "TRL SFTTrainer Documentation", url: "https://huggingface.co/docs/trl/sft_trainer", type: "official" },
    { title: "bitsandbytes Documentation", url: "https://huggingface.co/docs/bitsandbytes/main/en/index", type: "official" },
    { title: "LoRA Paper (Hu et al. 2021)", url: "https://arxiv.org/abs/2106.09685", type: "paper" },
    { title: "Axolotl Fine-Tuning Framework", url: "https://github.com/OpenAccess-AI-Collective/axolotl", type: "github" },
    { title: "HuggingFace Fine-Tuning Course", url: "https://huggingface.co/learn/nlp-course/chapter3/1", type: "official" },
    { title: "Unsloth — 2x Faster Fine-Tuning", url: "https://github.com/unslothai/unsloth", type: "github" },
    { title: "HuggingFace Hub — Model Upload Guide", url: "https://huggingface.co/docs/hub/models-uploading", type: "official" },
    { title: "PEFT LoRA Conceptual Guide", url: "https://huggingface.co/docs/peft/conceptual_guides/lora", type: "official" }
  ],

  exercises: [
    { title: "Inspect LoRA adapter size", description: "Load any HuggingFace causal LM (e.g., GPT-2 for CPU) and apply a LoraConfig with r=8 on q_proj and v_proj. Call model.print_trainable_parameters(). Compare adapter file size on disk (model.save_pretrained()) vs the full model size. Calculate the compression ratio.", hint: "Use distilgpt2 or gpt2 (small enough for CPU). The adapter directory will contain adapter_config.json and adapter_model.safetensors. Full model: ~500MB. Adapter: ~1-5MB." },
    { title: "Build a fine-tuning dataset", description: "Create a dataset of 50 instruction-following examples in the Alpaca format: {instruction, input, output} where instruction is a Rust/AI technical question and output is a detailed answer. Save as train.jsonl. Write a format_prompt() function that converts this to the text field format expected by SFTTrainer.", hint: "Alpaca format: '### Instruction:\\n{instruction}\\n\\n### Input:\\n{input}\\n\\n### Response:\\n{output}'. Use json.dumps() to write each row. Use datasets.load_dataset('json', data_files=...) to load." }
  ],

  quiz: [
    { question: "In LoRA, what is the 'rank' r parameter controlling?", options: ["The number of training epochs", "The dimensionality of the low-rank decomposition matrices \u2014 lower rank means fewer parameters and less expressive power, higher rank means more capacity but more memory", "The learning rate", "The number of attention heads"], answer: 1, explanation: "Rank r controls the trade-off between model capacity and parameter efficiency. r=4 adds very few parameters but may underfit complex tasks. r=64 approaches full fine-tuning quality for challenging tasks. For most instruction-tuning tasks, r=16 is a good starting point." },
    { question: "What is 'gradient checkpointing' and why is it used in QLoRA training?", options: ["It saves model checkpoints every N steps", "It recomputes intermediate activations during the backward pass instead of storing them, trading compute for memory \u2014 enabling training of large models on limited VRAM", "It checks gradient norms for stability", "It clips gradients to prevent explosion"], answer: 1, explanation: "During backprop, storing all intermediate activations for a 7B model requires ~50GB. Gradient checkpointing recomputes activations on-the-fly during the backward pass, reducing memory to O(sqrt(layers)) at the cost of ~30% slower training \u2014 essential for fitting QLoRA in 6-8GB VRAM." }
  ]
};
