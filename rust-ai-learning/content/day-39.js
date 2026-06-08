export default {
  day: 39, date: "2026-07-30", phase: 2, week: 8, weekday: "Thursday",
  type: "project", title: "PROJECT 16: Fine-tune Mistral 7B with QLoRA",
  shortTitle: "Mistral Fine-tuning", difficulty: "expert",
  estimatedTime: "6 hours", techPills: ["pytorch", "python", "ai"],
  topics: ["mistral", "qlora", "peft", "trl", "sft-trainer", "custom-dataset", "dpo"],
  description: "Fine-tune Mistral 7B on a custom instruction dataset using QLoRA — achieving GPT-3.5 level quality on a single 24GB GPU.",

  objectives: [
    "Prepare a custom instruction dataset in ShareGPT/Alpaca format",
    "Fine-tune Mistral 7B with QLoRA using TRL SFTTrainer",
    "Achieve substantial quality improvement over base model on your task",
    "Export merged model and run inference locally with Ollama",
    "Evaluate quality before/after fine-tuning",
    "Push trained adapter to Hugging Face Hub"
  ],

  theory: `
<h3>Data Preparation — The Most Important Step</h3>
<p>Model quality is 80% data, 20% training. Garbage in = garbage out.</p>

<pre><code class="language-python">import json, random
from pathlib import Path
from datasets import Dataset
from transformers import AutoTokenizer

# ─── STEP 1: Data Format ───────────────────────────────────────
# Alpaca format (simple)
alpaca_sample = {
    "instruction": "Explain Rust's ownership model",
    "input": "",  # Optional context
    "output": "Rust's ownership model is..."
}

# ShareGPT format (multi-turn)
sharegpt_sample = {
    "conversations": [
        {"from": "system", "value": "You are a Rust expert."},
        {"from": "human", "value": "Explain ownership in Rust."},
        {"from": "gpt", "value": "Rust ownership ensures each value has one owner..."},
    ]
}

# Mistral chat template format (what we'll use)
def format_mistral(sample: dict) -> str:
    """Convert to Mistral instruction format."""
    system = sample.get("system", "You are a helpful AI assistant.")
    return (
        f"<s>[INST] <<SYS>>\n{system}\n<</SYS>>\n\n"
        f"{sample['instruction']} [/INST] "
        f"{sample['output']} </s>"
    )

# ─── STEP 2: Dataset Quality Checks ───────────────────────────
def filter_samples(samples: list[dict]) -> list[dict]:
    """Remove low-quality samples before training."""
    clean = []
    for s in samples:
        # Skip too short
        if len(s.get("output", "")) < 50: continue
        # Skip too long (>2048 tokens)
        if len(s.get("output", "").split()) > 400: continue
        # Skip if output looks like truncation
        if s["output"].endswith("..."): continue
        clean.append(s)
    return clean

# ─── STEP 3: Create Dataset ───────────────────────────────────
# Generate training data about Rust + AI topics
training_data = [
    {
        "instruction": "What is the difference between Arc and Rc in Rust?",
        "output": "Arc (Atomic Reference Counting) and Rc (Reference Counting) both enable multiple ownership...",
        "system": "You are a Rust programming expert."
    },
    {
        "instruction": "How does attention mechanism work in transformers?",
        "output": "The attention mechanism computes a weighted sum of value vectors...",
        "system": "You are an AI/ML expert."
    },
    # ... 500-1000 samples ideally
]

clean_data = filter_samples(training_data)
random.shuffle(clean_data)
split = int(len(clean_data) * 0.9)
train_samples = clean_data[:split]
test_samples  = clean_data[split:]

# Save as JSONL
Path("data").mkdir(exist_ok=True)
with open("data/train.jsonl", "w") as f:
    for s in train_samples: f.write(json.dumps(s) + "\n")
with open("data/test.jsonl", "w") as f:
    for s in test_samples: f.write(json.dumps(s) + "\n")

print(f"Train: {len(train_samples)}, Test: {len(test_samples)}")
</code></pre>

<pre><code class="language-python"># ─── STEP 4: QLoRA Training ────────────────────────────────────
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
from trl import SFTTrainer, SFTConfig
from datasets import load_dataset

model_id = "mistralai/Mistral-7B-v0.3"  # or Llama-3.1-8B-Instruct

# 4-bit quantization
bnb = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True,
)

model = AutoModelForCausalLM.from_pretrained(
    model_id, quantization_config=bnb,
    device_map="auto", attn_implementation="eager"
)
tokenizer = AutoTokenizer.from_pretrained(model_id)
tokenizer.pad_token = tokenizer.eos_token
tokenizer.padding_side = "right"

model = prepare_model_for_kbit_training(model)

peft_config = LoraConfig(
    r=16, lora_alpha=32,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj",
                    "gate_proj", "up_proj", "down_proj"],
    lora_dropout=0.05, bias="none", task_type="CAUSAL_LM"
)

model = get_peft_model(model, peft_config)
model.print_trainable_parameters()

dataset = load_dataset("json", data_files={"train": "data/train.jsonl", "test": "data/test.jsonl"})

sft_config = SFTConfig(
    output_dir="mistral-qlora",
    num_train_epochs=3,
    per_device_train_batch_size=2,
    gradient_accumulation_steps=8,          # Effective batch = 16
    gradient_checkpointing=True,
    learning_rate=2e-4,
    weight_decay=0.001,
    bf16=True, fp16=False,
    max_grad_norm=0.3,
    warmup_ratio=0.03,
    lr_scheduler_type="cosine",
    logging_steps=5, save_steps=100,
    evaluation_strategy="steps", eval_steps=50,
    load_best_model_at_end=True,
    max_seq_length=2048,
    packing=True,
    report_to="wandb",
)

trainer = SFTTrainer(
    model=model,
    tokenizer=tokenizer,
    args=sft_config,
    train_dataset=dataset["train"],
    eval_dataset=dataset["test"],
    formatting_func=format_mistral,
    peft_config=peft_config,
)

trainer.train()
trainer.model.save_pretrained("mistral-qlora/final")

# ─── STEP 5: Merge and test ────────────────────────────────────
from peft import AutoPeftModelForCausalLM

merged = AutoPeftModelForCausalLM.from_pretrained(
    "mistral-qlora/final", device_map="auto", torch_dtype=torch.bfloat16
)
merged = merged.merge_and_unload()
merged.save_pretrained("mistral-7b-finetuned")
tokenizer.save_pretrained("mistral-7b-finetuned")

# Push to HuggingFace Hub
merged.push_to_hub("your-username/mistral-7b-rust-ai")
tokenizer.push_to_hub("your-username/mistral-7b-rust-ai")

# Test inference
pipe = pipeline("text-generation", model=merged, tokenizer=tokenizer)
result = pipe("Explain Rust's borrow checker:", max_new_tokens=200, temperature=0.7)
print(result[0]["generated_text"])
</code></pre>
  `,

  project: {
    icon: "🚀",
    num: 16,
    title: "Fine-tune Mistral 7B with QLoRA",
    requirements: [
      "Custom instruction dataset: ≥200 samples on your chosen domain",
      "QLoRA with 4-bit NF4 quantization + double quant",
      "LoRA: r=16, alpha=32, all attention + MLP modules",
      "SFTTrainer with gradient checkpointing + packing",
      "Qualitative before/after evaluation on 10 test prompts"
    ],
    deliverables: [
      "Trained adapter saved to disk",
      "Merged model pushed to HuggingFace Hub",
      "Before/after comparison: base model vs fine-tuned (10 prompts)",
      "Training loss curve plot",
      "Notes: What was your domain? What quality improvements did you observe?"
    ],
    steps: [
      "Choose a domain: Rust docs, AI concepts, your own expertise",
      "Generate 200-500 (instruction, output) pairs — manually or with GPT-4",
      "Format in Mistral chat template and split train/test",
      "Set up QLoRA config (4-bit + LoRA)",
      "Train with SFTTrainer for 3 epochs",
      "Generate responses from base model on 10 test prompts",
      "Generate responses from fine-tuned model on same 10 prompts",
      "Compare and document quality improvements"
    ]
  },

  resources: [
    { title: "Mistral 7B on HuggingFace", url: "https://huggingface.co/mistralai/Mistral-7B-v0.3", type: "official" },
    { title: "TRL SFTTrainer Docs", url: "https://huggingface.co/docs/trl/sft_trainer", type: "official" },
    { title: "QLoRA Paper", url: "https://arxiv.org/abs/2305.14314", type: "article" },
    { title: "Axolotl — Best Fine-tuning Framework", url: "https://github.com/axolotl-org/axolotl", type: "tool" },
    { title: "Alpaca Dataset Generator", url: "https://github.com/tatsu-lab/stanford_alpaca", type: "tool" },
    { title: "Open Hermes 2.5 Dataset", url: "https://huggingface.co/datasets/teknium/OpenHermes-2.5", type: "tool" }
  ],

  exercises: [
    {
      title: "DPO Fine-tuning",
      description: "After SFT, apply Direct Preference Optimization (DPO) to further align the model. Create 50 preference pairs: (prompt, chosen_response, rejected_response). Use TRL's DPOTrainer. Compare: SFT-only vs SFT+DPO on your test prompts.",
      hint: "from trl import DPOTrainer, DPOConfig. Dataset needs 'prompt', 'chosen', 'rejected' columns."
    },
    {
      title: "Flash Attention Speedup",
      description: "Enable Flash Attention 2 for your training run. Compare training speed (steps/second), GPU memory usage, and final model quality with and without Flash Attention. Install: pip install flash-attn --no-build-isolation",
      hint: "AutoModelForCausalLM.from_pretrained(..., attn_implementation='flash_attention_2'). Requires Ampere+ GPU (A100, RTX 3090, 4090)."
    }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Custom data generation pipeline for fine-tuning
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
import json, asyncio, aiohttp
from pydantic import BaseModel

class TrainingSample(BaseModel):
    instruction: str
    output: str
    quality_score: float  # 0-10, LLM-judged

async def generate_sample(topic: str, seed_llm: ChatOpenAI) -> TrainingSample:
    # Step 1: Generate QA pair
    qa_prompt = ChatPromptTemplate.from_messages([
        ("system", "Generate a question-answer pair about the given topic. Return JSON."),
        ("human", "Topic: {topic}\n\nReturn: {{\"question\": ..., \"answer\": ...}}")
    ])
    response = await seed_llm.ainvoke(qa_prompt.format_messages(topic=topic))
    data = json.loads(response.content)

    # Step 2: Judge quality
    judge_prompt = f"Rate the quality of this Q&A pair 0-10:\nQ: {data['question']}\nA: {data['answer']}\nReturn just a number."
    quality_response = await seed_llm.ainvoke(judge_prompt)
    score = float(quality_response.content.strip())

    return TrainingSample(instruction=data["question"], output=data["answer"], quality_score=score)

async def generate_dataset(topics: list[str], n_per_topic: int = 10) -> list[dict]:
    llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.8)
    tasks = [generate_sample(topic, llm) for topic in topics for _ in range(n_per_topic)]
    samples = await asyncio.gather(*tasks)
    # Filter low quality
    return [s.dict() for s in samples if s.quality_score >= 7.0]
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Synthetic Data Pipeline:</strong>
  <ol>
    <li>This uses GPT-4o-mini to generate AND judge quality — what is "model collapse" and is this approach at risk?</li>
    <li>The quality threshold is 7.0 — how was this chosen? What would you do if most samples score below 7?</li>
    <li>asyncio.gather() runs all tasks concurrently — with 100 topics × 10 samples, how many API calls happen simultaneously? Is there a rate limit risk?</li>
    <li>This is "self-instruct" data generation. Name one real dataset built this way (hint: Alpaca).</li>
  </ol>
</div>
  `,

  quiz: [
    {
      question: "Why is packing=True in SFTConfig important for training efficiency?",
      options: [
        "It compresses model weights during training",
        "Short samples waste context window space. Packing concatenates multiple samples up to max_seq_length, maximizing GPU utilization — often 2-4x faster training vs padding each sample individually",
        "It implements gradient checkpointing automatically",
        "It combines multiple LoRA adapters during training"
      ],
      answer: 1,
      explanation: "Without packing, each batch of 4 samples might only fill 30% of the 2048-token context window — 70% is padding. The GPU computes attention over all 2048 tokens but most are wasted. Packing concatenates samples with a separator token, filling the context window completely. For datasets with short samples (<500 tokens), packing can 3-4x your training throughput."
    }
  ]
};
