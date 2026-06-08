export default {
  day: 24,
  date: "2026-07-09",
  phase: 2,
  week: 5,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 10: Fine-tune BERT for Text Classification",
  shortTitle: "BERT Fine-tuning",
  description: "Fine-tune a pre-trained BERT model for sentiment analysis using Hugging Face Transformers — the most important skill in modern NLP.",
  topics: ["bert", "hugging-face", "transformers", "fine-tuning", "nlp", "text-classification", "tokenizer"],
  estimatedTime: "5 hours",
  difficulty: "advanced",
  techPills: ["pytorch", "python", "ai"],

  objectives: [
    "Load and understand pre-trained BERT from Hugging Face",
    "Build a fine-tuning dataset with AutoTokenizer",
    "Add a classification head and fine-tune with AdamW + linear warmup",
    "Achieve >93% accuracy on SST-2 sentiment classification",
    "Evaluate with full metrics: accuracy, F1, confusion matrix",
    "Export the model to ONNX for production deployment"
  ],

  theory: `
<h3>The Fine-Tuning Paradigm</h3>
<p>BERT was pre-trained on 3.3B words with masked language modeling. Fine-tuning adapts its weights to your task in 2-5 epochs — vs training from scratch which needs millions of examples.</p>

<pre><code class="language-python">import torch
import torch.nn as nn
from transformers import (
    AutoTokenizer, AutoModelForSequenceClassification,
    get_linear_schedule_with_warmup
)
from torch.utils.data import Dataset, DataLoader
from datasets import load_dataset  # pip install datasets
import numpy as np
from sklearn.metrics import accuracy_score, f1_score, classification_report

# ─── SETUP ────────────────────────────────────────────────────
MODEL_NAME = "bert-base-uncased"     # 110M params
# Alternatives: "distilbert-base-uncased" (66M, 60% faster)
#               "roberta-base" (125M, better performance)
#               "microsoft/deberta-v3-small" (SOTA for small models)

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Using {device}")

# ─── DATA ─────────────────────────────────────────────────────
# SST-2: Stanford Sentiment Treebank (positive/negative)
raw = load_dataset("glue", "sst2")
print(f"Train: {len(raw['train'])}, Val: {len(raw['validation'])}")

tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

# Quick check: what does tokenization look like?
sample = tokenizer("The movie was absolutely fantastic!", truncation=True, max_length=128)
print(sample.keys())     # input_ids, attention_mask, token_type_ids
print(tokenizer.decode(sample["input_ids"]))
# [CLS] the movie was absolutely fantastic ! [SEP]
</code></pre>

<pre><code class="language-python">class SentimentDataset(Dataset):
    def __init__(self, split, tokenizer, max_length: int = 128):
        self.data = raw[split]
        self.tok = tokenizer
        self.max_len = max_length

    def __len__(self): return len(self.data)

    def __getitem__(self, idx: int) -> dict:
        item = self.data[idx]
        encoded = self.tok(
            item["sentence"],
            max_length=self.max_len,
            padding="max_length",
            truncation=True,
            return_tensors="pt",
        )
        return {
            "input_ids":      encoded["input_ids"].squeeze(),
            "attention_mask": encoded["attention_mask"].squeeze(),
            "labels": torch.tensor(item["label"], dtype=torch.long),
        }

train_ds = SentimentDataset("train",      tokenizer)
val_ds   = SentimentDataset("validation", tokenizer)

BATCH = 32
train_loader = DataLoader(train_ds, batch_size=BATCH, shuffle=True, num_workers=2)
val_loader   = DataLoader(val_ds,   batch_size=BATCH, shuffle=False, num_workers=2)
</code></pre>

<pre><code class="language-python"># ─── MODEL ────────────────────────────────────────────────────
# AutoModelForSequenceClassification adds a classification head on top of BERT
model = AutoModelForSequenceClassification.from_pretrained(
    MODEL_NAME,
    num_labels=2,
    hidden_dropout_prob=0.1,
    attention_probs_dropout_prob=0.1,
).to(device)

# Differential learning rates — lower LR for BERT, higher for classifier head
optimizer = torch.optim.AdamW([
    {"params": model.bert.parameters(), "lr": 2e-5},           # BERT layers
    {"params": model.classifier.parameters(), "lr": 1e-4},     # New head
], eps=1e-8, weight_decay=0.01)

EPOCHS = 4
total_steps = len(train_loader) * EPOCHS
warmup_steps = total_steps // 10  # 10% warmup

# Linear warmup + linear decay — standard for BERT fine-tuning
scheduler = get_linear_schedule_with_warmup(
    optimizer, num_warmup_steps=warmup_steps, num_training_steps=total_steps
)

# ─── TRAINING ─────────────────────────────────────────────────
def train_epoch(model, loader):
    model.train()
    total_loss, all_preds, all_labels = 0., [], []
    for batch in loader:
        input_ids      = batch["input_ids"].to(device)
        attention_mask = batch["attention_mask"].to(device)
        labels         = batch["labels"].to(device)

        optimizer.zero_grad(set_to_none=True)
        outputs = model(input_ids=input_ids, attention_mask=attention_mask, labels=labels)
        loss = outputs.loss  # Cross-entropy built into the model!
        loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step()
        scheduler.step()

        total_loss += loss.item()
        all_preds.extend(outputs.logits.argmax(-1).cpu().numpy())
        all_labels.extend(labels.cpu().numpy())

    return total_loss / len(loader), accuracy_score(all_labels, all_preds)

@torch.no_grad()
def evaluate(model, loader):
    model.eval()
    all_preds, all_labels = [], []
    for batch in loader:
        input_ids      = batch["input_ids"].to(device)
        attention_mask = batch["attention_mask"].to(device)
        outputs = model(input_ids=input_ids, attention_mask=attention_mask)
        all_preds.extend(outputs.logits.argmax(-1).cpu().numpy())
        all_labels.extend(batch["labels"].numpy())
    acc = accuracy_score(all_labels, all_preds)
    f1  = f1_score(all_labels, all_preds, average="weighted")
    return acc, f1

best_val_acc = 0.0
for epoch in range(1, EPOCHS + 1):
    train_loss, train_acc = train_epoch(model, train_loader)
    val_acc, val_f1 = evaluate(model, val_loader)
    print(f"Epoch {epoch}: loss={train_loss:.4f} train_acc={train_acc:.4f} val_acc={val_acc:.4f} f1={val_f1:.4f}")
    if val_acc > best_val_acc:
        best_val_acc = val_acc
        model.save_pretrained("best_bert_sst2")
        tokenizer.save_pretrained("best_bert_sst2")

print(f"\\nBest val accuracy: {best_val_acc:.4f}")  # Target: > 93%
print(classification_report(all_labels, all_preds, target_names=["Negative", "Positive"]))

# ─── INFERENCE ────────────────────────────────────────────────
from transformers import pipeline
classifier = pipeline("text-classification", model="best_bert_sst2", device=0 if torch.cuda.is_available() else -1)
print(classifier("This film was an absolute masterpiece!"))
print(classifier("Boring, predictable, and way too long."))
</code></pre>
  `,

  project: {
    icon: "🤗",
    num: 10,
    title: "Fine-tune BERT for Text Classification",
    requirements: [
      "Hugging Face AutoTokenizer + AutoModelForSequenceClassification",
      "Custom PyTorch Dataset wrapping Hugging Face datasets",
      "Differential learning rates (BERT layers vs classifier head)",
      "Linear warmup + decay schedule",
      "Val accuracy > 93% on SST-2"
    ],
    deliverables: [
      "Working fine-tuning script achieving >93% val accuracy",
      "Saved model in HuggingFace format (best_bert_sst2/)",
      "Classification report (precision, recall, F1)",
      "Quick inference demo with pipeline API",
      "Notes: what is the effect of dropout and learning rate?"
    ],
    steps: [
      "pip install transformers datasets accelerate scikit-learn",
      "Load SST-2 with datasets library",
      "Build SentimentDataset using AutoTokenizer",
      "Load AutoModelForSequenceClassification with num_labels=2",
      "Set up AdamW with differential LRs + warmup scheduler",
      "Write train_epoch() and evaluate() functions",
      "Train for 4 epochs — monitor val accuracy each epoch",
      "Save best model and run inference with pipeline()"
    ]
  },

  resources: [
    { title: "Hugging Face Transformers Docs", url: "https://huggingface.co/docs/transformers/", type: "official" },
    { title: "BERT Paper (Devlin et al., 2018)", url: "https://arxiv.org/abs/1810.04805", type: "article" },
    { title: "HF Fine-tuning Tutorial", url: "https://huggingface.co/docs/transformers/training", type: "official" },
    { title: "Hugging Face datasets Library", url: "https://huggingface.co/docs/datasets/", type: "official" },
    { title: "GLUE Benchmark", url: "https://gluebenchmark.com/", type: "tool" },
    { title: "The Illustrated BERT", url: "http://jalammar.github.io/illustrated-bert/", type: "article" }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Layer-wise Learning Rate Decay (LLRD)
# Used by many top NLP teams for better BERT fine-tuning

def get_llrd_optimizer(model, base_lr=2e-5, decay=0.9):
    """
    Apply exponentially decaying LRs per BERT layer.
    Top layers (classifier) get base_lr.
    Lower layers get base_lr * decay^layer_distance.
    """
    no_decay = ["bias", "LayerNorm.weight"]
    layers = [model.bert.embeddings] + list(model.bert.encoder.layer)
    layers.reverse()  # Start from top (closest to output)

    optimizer_groups = []
    for i, layer in enumerate(layers):
        lr = base_lr * (decay ** i)
        optimizer_groups += [
            {"params": [p for n, p in layer.named_parameters()
                        if not any(nd in n for nd in no_decay)],
             "weight_decay": 0.01, "lr": lr},
            {"params": [p for n, p in layer.named_parameters()
                        if any(nd in n for nd in no_decay)],
             "weight_decay": 0.0, "lr": lr},
        ]
    # Add classifier head at full LR
    optimizer_groups += [{"params": model.classifier.parameters(), "lr": base_lr * 10}]
    return torch.optim.AdamW(optimizer_groups)
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — LLRD:</strong>
  <ol>
    <li>Why are bias and LayerNorm excluded from weight decay? What is weight decay trying to prevent?</li>
    <li>The layers list is reversed — what is the reasoning? (Think: which layers are "closer to input"?)</li>
    <li>The classifier gets base_lr * 10 — why much higher? What happens if you use the same LR as BERT?</li>
    <li>With decay=0.9 and 12 BERT layers, what is the LR ratio between layer 1 and layer 12?</li>
  </ol>
</div>
  `,

  exercises: [
    {
      title: "Try DistilBERT vs BERT-base",
      description: "Replace bert-base-uncased with distilbert-base-uncased. Train both for the same number of epochs. Compare: final accuracy, training time, model size (model.num_parameters()), and inference latency (time 100 predictions).",
      hint: "DistilBERT has 66M params (vs 110M). It's ~60% faster. Expect accuracy to drop by ~1-2% on SST-2."
    },
    {
      title: "Custom BERT for Your Domain",
      description: "Fine-tune BERT on a domain-specific classification task of your choice (movie reviews, product reviews, news categories). Use the Hugging Face datasets Hub to find a suitable dataset. Document what preprocessing was needed.",
      hint: "Try: imdb (binary), ag_news (4-class), yelp_review_full (5-class). Adjust num_labels accordingly."
    }
  ],

  quiz: [
    {
      question: "Why do we use get_linear_schedule_with_warmup rather than a standard cosine scheduler for BERT fine-tuning?",
      options: [
        "Cosine schedulers don't work with AdamW",
        "BERT fine-tuning is very sensitive to early large updates — warmup slowly increases LR so the pre-trained weights aren't disrupted in the first steps",
        "Linear schedule converges faster than cosine",
        "It's just a convention — both work equally well"
      ],
      answer: 1,
      explanation: "Pre-trained BERT weights encode valuable knowledge. Early large gradient updates (at the default LR) can corrupt these weights — 'catastrophic forgetting'. Warmup starts with a near-zero LR, allowing the model to first adapt the classification head, then gradually fine-tune the BERT layers. The original BERT paper recommends warmup for 6-10% of total steps."
    }
  ]
};
