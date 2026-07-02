// ═══════════════════════════════════════════════════════════════
// DAY 19 — PROJECT 8: Deep Dive into the HuggingFace Ecosystem
// Phase 2, Week 4 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 19, phase: 2, week: 4,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 8: Deep Dive into the HuggingFace Ecosystem",
  shortTitle: "HuggingFace Deep Dive",
  description: "Master the full HuggingFace stack: Hub model downloads, Transformers pipelines, Datasets API, AutoModel fine-tuning prep, and Accelerate for multi-GPU training.",
  topics: ["huggingface", "transformers", "datasets-api", "model-hub", "pipeline", "accelerate", "peft"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["pytorch", "python", "ai"],

  objectives: [
    "Download and inspect model configs and weights from the HuggingFace Hub",
    "Use pipeline() for zero-shot NLP tasks: classification, NER, QA, summarisation, translation",
    "Load, preprocess, and batch datasets using the HF datasets library",
    "Prepare a model for downstream fine-tuning with AutoModelForSequenceClassification",
    "Apply PEFT LoRA adapters to reduce trainable parameters by 99%",
    "Use Accelerate for device-agnostic multi-GPU training with minimal code changes"
  ],

  theory: `<h3>The HuggingFace Ecosystem Overview</h3>
<p>HuggingFace provides the de facto standard APIs for working with transformer models. The ecosystem has four pillars: <strong>Hub</strong> (model hosting), <strong>Transformers</strong> (model API), <strong>Datasets</strong> (data loading), and <strong>PEFT/TRL</strong> (efficient fine-tuning).</p>

<h3>1. Pipelines — Instant Inference</h3>
<pre><code class="language-python">from transformers import pipeline

# Text classification
clf = pipeline("text-classification", model="cardiffnlp/twitter-roberta-base-sentiment-latest")
result = clf("PyTorch and HuggingFace make AI engineering enjoyable!")
print(result)  # [{'label': 'POSITIVE', 'score': 0.987}]

# Named Entity Recognition
ner = pipeline("ner", model="dslim/bert-base-NER", aggregation_strategy="simple")
entities = ner("Elon Musk founded SpaceX in Hawthorne, California.")
for e in entities: print(f"{e['word']} → {e['entity_group']} ({e['score']:.2f})")

# Summarisation
summariser = pipeline("summarisation", model="facebook/bart-large-cnn", device=0)
text = "..." * 500  # long article
summary = summariser(text, max_length=150, min_length=40, do_sample=False)
print(summary[0]["summary_text"])

# Translation
translator = pipeline("translation", model="Helsinki-NLP/opus-mt-en-de")
print(translator("HuggingFace makes state-of-the-art NLP accessible."))</code></pre>

<h3>2. Datasets API — Efficient Data Loading</h3>
<pre><code class="language-python">from datasets import load_dataset, Dataset
import pandas as pd

# Load from Hub
ds = load_dataset("imdb")                             # Download IMDB
print(ds)  # DatasetDict with train/test splits
print(ds["train"].features)                           # {'text': Value, 'label': ClassLabel}

# Map transformations (runs in parallel with multiprocessing)
from transformers import AutoTokenizer
tok = AutoTokenizer.from_pretrained("bert-base-uncased")

def tokenise(batch):
    return tok(batch["text"], truncation=True, max_length=512, padding="max_length")

ds_tokenised = ds.map(tokenise, batched=True, num_proc=4)
ds_tokenised.set_format(type="torch", columns=["input_ids","attention_mask","label"])

# From local data
df = pd.read_csv("my_data.csv")
local_ds = Dataset.from_pandas(df)
local_ds = local_ds.train_test_split(test_size=0.1, seed=42)</code></pre>

<h3>3. Fine-Tuning with AutoModel + PEFT LoRA</h3>
<pre><code class="language-python">from transformers import AutoModelForSequenceClassification, AutoTokenizer, TrainingArguments, Trainer
from peft import get_peft_model, LoraConfig, TaskType
import evaluate

model_name = "distilbert-base-uncased"
model = AutoModelForSequenceClassification.from_pretrained(model_name, num_labels=2)

# Apply LoRA — only train adapters (0.5% of params)
lora_cfg = LoraConfig(
    task_type=TaskType.SEQ_CLS,
    r=16,              # Rank
    lora_alpha=32,     # Scaling
    lora_dropout=0.1,
    target_modules=["q_lin", "v_lin"],  # Which layers to adapt
)
model = get_peft_model(model, lora_cfg)
model.print_trainable_parameters()
# trainable params: 147,456 || all params: 66,507,266 || trainable%: 0.22

accuracy = evaluate.load("accuracy")
def compute_metrics(eval_pred):
    logits, labels = eval_pred
    preds = logits.argmax(-1)
    return accuracy.compute(predictions=preds, references=labels)

args = TrainingArguments(
    output_dir="./imdb-lora", num_train_epochs=3,
    per_device_train_batch_size=16, learning_rate=2e-4,
    evaluation_strategy="epoch", save_strategy="epoch",
    load_best_model_at_end=True, report_to="none",
)
trainer = Trainer(model=model, args=args,
                  train_dataset=ds_tokenised["train"],
                  eval_dataset=ds_tokenised["test"],
                  compute_metrics=compute_metrics)
trainer.train()</code></pre>

<div class="info-box important">⚠️ <strong>LoRA Key Insight:</strong> Instead of updating all weights W, LoRA adds low-rank matrices W + BA where B and A have rank r &lt;&lt; d. This reduces trainable parameters from millions to thousands while achieving comparable fine-tuning quality.</div>`,

  project: {
    icon: "\ud83e\udd17",
    num: 8,
    title: "Deep Dive into the HuggingFace Ecosystem",
    requirements: ["Use pipeline() for at least 3 different NLP tasks",
        "Load and preprocess a HF dataset with map() + batched=True",
        "Apply LoRA to a pre-trained model and print trainable parameter count",
        "Run Trainer.train() and achieve >85% eval accuracy on IMDB"],
    deliverables: ["Jupyter notebook or Python script with all 4 components",
        "Training logs showing loss curve and eval accuracy",
        "Saved LoRA adapter weights (adapter_model.bin)"],
    steps: ["Install: uv pip install transformers datasets peft evaluate accelerate",
        "Explore the HF Hub \u2014 download 'distilbert-base-uncased' config and inspect architecture",
        "Run pipeline() demos for classification, NER, summarisation, and translation",
        "Load IMDB, tokenize with map(batched=True, num_proc=4), set torch format",
        "Apply LoRA config and print_trainable_parameters() to verify adapter insertion",
        "Configure TrainingArguments and run Trainer.train() for 3 epochs",
        "Evaluate on test set and save the adapter with trainer.save_model()"]
  },

  resources: [
    { title: "HuggingFace Hub", url: "https://huggingface.co/", type: "official" },
    { title: "Transformers Documentation", url: "https://huggingface.co/docs/transformers/index", type: "official" },
    { title: "Datasets Documentation", url: "https://huggingface.co/docs/datasets/index", type: "official" },
    { title: "PEFT Documentation", url: "https://huggingface.co/docs/peft/index", type: "official" },
    { title: "HuggingFace NLP Course (Free)", url: "https://huggingface.co/learn/nlp-course/chapter1/1", type: "tutorial" },
    { title: "Accelerate Documentation", url: "https://huggingface.co/docs/accelerate/index", type: "official" },
    { title: "LoRA: Low-Rank Adaptation of Large Language Models (Paper)", url: "https://arxiv.org/abs/2106.09685", type: "paper" },
    { title: "Accelerate Quicktour", url: "https://huggingface.co/docs/accelerate/quicktour", type: "official" },
    { title: "Transformers Trainer Documentation", url: "https://huggingface.co/docs/transformers/main_classes/trainer", type: "official" },
    { title: "Datasets — Loading Guide", url: "https://huggingface.co/docs/datasets/loading", type: "official" }
  ],

  exercises: [
    { title: "Zero-shot classification pipeline", description: "Use the zero-shot-classification pipeline with 'facebook/bart-large-mnli'. Classify 5 sentences from a tech article into labels ['finance','technology','sports','politics','science']. Print label + score for each.", hint: "pipeline('zero-shot-classification', model='facebook/bart-large-mnli')(text, candidate_labels=[...])" },
    { title: "Dataset preprocessing pipeline", description: "Load the 'ag_news' dataset, tokenize with 'distilbert-base-uncased', apply map() with batched=True and num_proc=4, then set format to torch. Measure how long map() takes vs a non-batched version.", hint: "Use time.perf_counter() around the map() calls. batched=True + num_proc=4 should be 5-10x faster." }
  ],

  quiz: [
    { question: "What does LoRA's rank parameter `r` control?", options: ["The learning rate", "The dimension of the low-rank decomposition matrices \u2014 higher r means more parameters and expressiveness", "The number of attention heads", "The batch size"], answer: 1, explanation: "LoRA adds matrices B (d\u00d7r) and A (r\u00d7k). Rank r controls the 'width' of the bottleneck. r=4 is sufficient for many tasks; r=64 approaches full fine-tuning expressiveness." },
    { question: "What advantage does `datasets.map(batched=True, num_proc=4)` provide?", options: ["It runs on GPU", "It applies tokenization in parallel using 4 CPU processes, dramatically speeding up preprocessing", "It reduces the dataset size", "It removes duplicate samples"], answer: 1, explanation: "The datasets library uses Apache Arrow for zero-copy data sharing between processes. batched=True + num_proc processes multiple samples simultaneously, achieving near-linear speedup." }
  ]
};
