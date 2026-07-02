// ═══════════════════════════════════════════════════════════════
// DAY 55 — Lesson: ML Design Patterns
// Phase 4, Week 12 | Monday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 55,
  date: "2026-01-01",
  phase: 4,
  week: 12,
  weekday: "Monday",
  type: "lesson",
  title: "ML Design Patterns: Feature, Training, Serving & Reproducibility",
  shortTitle: "ML Design Patterns",
  description: "Master 12 essential ML design patterns: Transform, Rebalancing, Feature Store, Multimodal Input, Cascade, Two-Phase Predictions, Checkpointing, and Reproducibility patterns that solve recurring problems in production ML systems.",
  topics: ["feature-store-pattern", "transform-pattern", "multimodal-input", "rebalancing", "checkpoints", "two-phase-predictions", "cascade"],
  estimatedTime: "5 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Explain why ML design patterns emerged and how they differ from traditional software design patterns in that they address the data-dependency and non-determinism inherent in ML systems",
    "Implement the Transform pattern using sklearn Pipeline so preprocessing logic is inseparable from the model artifact, eliminating training-serving skew",
    "Apply the Rebalancing pattern to an imbalanced binary classification dataset using SMOTE oversampling and class_weight parameter, measuring AUC improvement",
    "Design a Feature Store architecture distinguishing offline store (for training) from online store (for low-latency serving), and implement a simple Feast feature retrieval",
    "Implement the Two-Phase Predictions pattern to reduce inference cost by 60%: use a fast logistic regression gatekeeper that only escalates uncertain predictions to an expensive BERT model",
    "Configure PyTorch Lightning model checkpointing with best-model saving (by validation AUC) and implement training resumption from a checkpoint"
  ],

  theory: `<h3>1. Why ML Design Patterns? The Problem Space</h3>
<p>In 1994, the Gang of Four book "Design Patterns" catalogued 23 recurring solutions to software architecture problems. In 2020, the O'Reilly book "Machine Learning Design Patterns" (Lakshmanan, Robinson, Munn) applied the same thinking to ML: ML systems face recurring, well-understood problems that have known good solutions — but practitioners keep rediscovering them from scratch.</p>

<p>ML design patterns differ from software patterns in three ways:</p>
<ol>
  <li><strong>Data dependency:</strong> ML models depend on data in ways that code doesn't depend on configuration. Patterns like Feature Store and Reproducibility address the fact that the same code with different data produces different models.</li>
  <li><strong>Training-serving skew:</strong> The model is trained in one environment (batch, high-latency, rich features) and served in another (real-time, low-latency, restricted features). Patterns like Transform and Feature Store bridge this gap.</li>
  <li><strong>Non-determinism:</strong> Even with the same code and data, results differ across runs due to random initialization, hardware differences, and floating-point non-determinism. The Reproducibility pattern addresses this systematically.</li>
</ol>

<div class="info-box note"><strong>The three categories of ML design patterns:</strong> (1) <strong>Data representation patterns</strong> — how to handle data quality issues (Rebalancing, Bridged Schema, Windowed Inference); (2) <strong>Problem representation patterns</strong> — how to frame the ML problem (Cascade, Two-Phase Predictions, Neutral Class); (3) <strong>Model training patterns</strong> — how to train effectively and reproducibly (Checkpointing, Transfer Learning, Distribution Strategy).</div>

<h3>2. Transform Pattern: Bundle Preprocessing with the Model</h3>
<p>Training-serving skew is one of the most common causes of model performance degradation in production. It occurs when the preprocessing applied to training data differs from the preprocessing applied at serving time — even subtly. A StandardScaler fit on training data uses the training mean and variance; if the serving pipeline recomputes statistics from a different distribution, inputs are scaled differently and the model fails.</p>

<p>The <strong>Transform pattern</strong> solves this by embedding all preprocessing logic inside the model artifact. When you save the model, you save the preprocessing too. At serving time, raw features go in and predictions come out — the pipeline handles all transformation internally.</p>

<pre><code class="language-python">import numpy as np
import joblib
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split

# Simulate mixed feature types
X, y = make_classification(n_samples=10000, n_features=10, random_state=42)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# ❌ WRONG: Fit scaler separately and save it separately
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
model = LogisticRegression()
model.fit(X_train_scaled, y_train)
# At serving time, you MUST remember to apply the scaler —
# and you MUST use the SAME scaler fit on training data.
# This is a deployment footgun.

# ✅ CORRECT: Transform pattern — scaler IS part of the model
pipeline = Pipeline(steps=[
    ("scaler",    StandardScaler()),           # Preprocessing step 1
    ("classifier", LogisticRegression(max_iter=1000))  # Model step
])

pipeline.fit(X_train, y_train)   # scaler.fit_transform + model.fit in one call

# The entire pipeline is a single deployable artifact
joblib.dump(pipeline, "model.joblib")

# At serving time: raw features in, predictions out
# No need to remember any preprocessing steps
loaded_pipeline = joblib.load("model.joblib")
raw_features = X_test[:5]                    # Completely raw — not scaled
predictions = loaded_pipeline.predict(raw_features)  # Pipeline handles scaling internally
probabilities = loaded_pipeline.predict_proba(raw_features)
print(f"Predictions: {predictions}")
print(f"Probabilities: {probabilities[:, 1].round(3)}")

# ── Real-world example: mixed numeric + categorical features ──────
import pandas as pd
from sklearn.impute import SimpleImputer

# Sample data with mixed types
data = pd.DataFrame({
    'age': [25, 32, None, 45, 28],
    'income': [50000, 80000, 60000, None, 45000],
    'city': ['NYC', 'LA', 'NYC', 'Chicago', 'LA'],
    'subscribed': [1, 0, 1, 0, 1]
})

numeric_features = ['age', 'income']
categorical_features = ['city']

# ColumnTransformer applies different preprocessing to different columns
preprocessor = ColumnTransformer(transformers=[
    ('num', Pipeline([
        ('imputer', SimpleImputer(strategy='median')),
        ('scaler', StandardScaler()),
    ]), numeric_features),
    ('cat', Pipeline([
        ('imputer', SimpleImputer(strategy='most_frequent')),
        ('encoder', OneHotEncoder(handle_unknown='ignore', sparse_output=False)),
    ]), categorical_features),
])

full_pipeline = Pipeline(steps=[
    ('preprocessor', preprocessor),
    ('classifier', LogisticRegression()),
])

X_data = data.drop('subscribed', axis=1)
y_data = data['subscribed']
full_pipeline.fit(X_data, y_data)
joblib.dump(full_pipeline, "subscription_model.joblib")</code></pre>

<h3>3. Rebalancing Pattern: Handling Class Imbalance</h3>
<p>Class imbalance — where one class is dramatically underrepresented — is pervasive in fraud detection (0.1% fraud), medical diagnosis (rare diseases), and churn prediction (5% churn). A naive model learns to predict the majority class always, achieving 99% accuracy but 0% recall on the minority class. The Rebalancing pattern offers several complementary approaches.</p>

<pre><code class="language-python">import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, roc_auc_score
from sklearn.model_selection import train_test_split

# Create severely imbalanced dataset: 5% positive class
X, y = make_classification(
    n_samples=10000,
    n_classes=2,
    weights=[0.95, 0.05],   # 95% negative, 5% positive
    n_features=20,
    random_state=42
)
X_train, X_test, y_train, y_test = train_test_split(X, y, stratify=y, test_size=0.2)

# ── Approach 1: Baseline (no rebalancing) ─────────────────────────
model_baseline = LogisticRegression(max_iter=1000)
model_baseline.fit(X_train, y_train)
y_pred_baseline = model_baseline.predict(X_test)
print("Baseline AUC:", roc_auc_score(y_test, model_baseline.predict_proba(X_test)[:, 1]))
print(classification_report(y_test, y_pred_baseline))

# ── Approach 2: class_weight='balanced' ───────────────────────────
# sklearn computes weights = n_samples / (n_classes * np.bincount(y))
# This makes the minority class loss count proportionally more
model_weighted = LogisticRegression(class_weight='balanced', max_iter=1000)
model_weighted.fit(X_train, y_train)
y_pred_weighted = model_weighted.predict(X_test)
print("Weighted AUC:", roc_auc_score(y_test, model_weighted.predict_proba(X_test)[:, 1]))

# ── Approach 3: SMOTE Oversampling ────────────────────────────────
# SMOTE = Synthetic Minority Over-sampling Technique
# Creates synthetic minority examples by interpolating between real ones
from imblearn.over_sampling import SMOTE
from imblearn.pipeline import Pipeline as ImbPipeline

smote = SMOTE(random_state=42, k_neighbors=5)
X_resampled, y_resampled = smote.fit_resample(X_train, y_train)
print(f"Original: {np.bincount(y_train)} → Resampled: {np.bincount(y_resampled)}")

model_smote = LogisticRegression(max_iter=1000)
model_smote.fit(X_resampled, y_resampled)
print("SMOTE AUC:", roc_auc_score(y_test, model_smote.predict_proba(X_test)[:, 1]))

# ── Best practice: SMOTE inside a Pipeline to prevent data leakage ─
# SMOTE must ONLY be applied to training data. If done before train/test split,
# synthetic examples leak information into the test set.
from imblearn.pipeline import Pipeline as ImbPipeline
from sklearn.preprocessing import StandardScaler

fraud_pipeline = ImbPipeline(steps=[
    ('scaler', StandardScaler()),
    ('smote', SMOTE(random_state=42)),    # Only applied during fit, not transform
    ('classifier', LogisticRegression(max_iter=1000)),
])
fraud_pipeline.fit(X_train, y_train)

# ── PyTorch: class weights in CrossEntropyLoss ─────────────────────
import torch
import torch.nn as nn

# Compute weights inversely proportional to class frequency
class_counts = np.bincount(y_train)
total = len(y_train)
class_weights = torch.tensor(
    [total / (2 * count) for count in class_counts],
    dtype=torch.float32
)
criterion = nn.CrossEntropyLoss(weight=class_weights)
# Use this criterion in your training loop — minority class errors penalized more</code></pre>

<h3>4. Feature Store Pattern: Offline Store vs Online Store</h3>
<p>A Feature Store is a centralized repository that makes features available for both model training (offline, batch) and model serving (online, low-latency). Without a Feature Store, the same feature computation logic is duplicated in the training pipeline and the serving API — two implementations that inevitably drift apart.</p>

<p><strong>Offline store:</strong> Historical feature values stored in a columnar format (Parquet, BigQuery, Redshift) for time-travel queries. Training retrieves features as they existed at the time of each labeled event (point-in-time correct joins), preventing data leakage from the future.</p>

<p><strong>Online store:</strong> Latest feature values for each entity (user, item) stored in a low-latency key-value store (Redis, DynamoDB, Cassandra) for sub-millisecond serving. The Feature Store materializes features from the offline store into the online store via a scheduled batch job or streaming pipeline.</p>

<pre><code class="language-python">from datetime import datetime
import pandas as pd
from feast import FeatureStore, Entity, FeatureView, Field, FileSource
from feast.types import Float32, Int64

# Define the entity (what we're computing features for)
driver = Entity(name="driver_id", join_keys=["driver_id"])

# Define the feature source (Parquet file on disk or GCS/S3)
driver_stats_source = FileSource(
    path="data/driver_stats.parquet",
    timestamp_field="event_timestamp",
)

# Define the feature view (which features to compute)
from feast import FeatureView
driver_stats_fv = FeatureView(
    name="driver_hourly_stats",
    entities=[driver],
    ttl=timedelta(hours=2),
    schema=[
        Field(name="conv_rate",      dtype=Float32),
        Field(name="acc_rate",       dtype=Float32),
        Field(name="avg_daily_trips", dtype=Int64),
    ],
    source=driver_stats_source,
)

# ── Training: retrieve historical features for labeled examples ────
store = FeatureStore(repo_path="feast_repo/")

# The entity_df contains entity IDs and the timestamp at which we want features
# Point-in-time correct: gets features as they existed AT that timestamp
entity_df = pd.DataFrame({
    "driver_id":       [1001, 1002, 1003],
    "event_timestamp": [datetime(2024, 1, 10), datetime(2024, 1, 11), datetime(2024, 1, 12)],
    "label":           [1, 0, 1]   # Whether driver completed a trip
})

training_df = store.get_historical_features(
    entity_df=entity_df,
    features=["driver_hourly_stats:conv_rate", "driver_hourly_stats:acc_rate"],
).to_df()

print(training_df.head())
# driver_id | event_timestamp | conv_rate | acc_rate | label
# Features from BEFORE event_timestamp only — no future leakage!

# ── Serving: retrieve latest features for real-time inference ──────
# The Feature Store materializes features to Redis (online store)
store.materialize_incremental(end_date=datetime.now())

# At serving time: O(1) lookup, typically <5ms
online_features = store.get_online_features(
    features=["driver_hourly_stats:conv_rate", "driver_hourly_stats:acc_rate"],
    entity_rows=[{"driver_id": 1001}]
).to_dict()

print(online_features)
# {'driver_id': [1001], 'conv_rate': [0.82], 'acc_rate': [0.73}]</code></pre>

<h3>5. Checkpointing Pattern: PyTorch Lightning Best-Model Strategy</h3>
<p>Deep learning training can take hours or days. Without checkpointing, a single GPU preemption or OOM error loses all progress. The Checkpointing pattern saves model state at regular intervals and at performance milestones.</p>

<pre><code class="language-python">import torch
import pytorch_lightning as pl
from pytorch_lightning.callbacks import ModelCheckpoint, EarlyStopping

class TextClassifier(pl.LightningModule):
    def __init__(self, vocab_size: int, embed_dim: int, num_classes: int):
        super().__init__()
        self.save_hyperparameters()   # Saves all __init__ args to checkpoint
        self.embedding = torch.nn.Embedding(vocab_size, embed_dim)
        self.fc = torch.nn.Linear(embed_dim, num_classes)

    def forward(self, x):
        embedded = self.embedding(x).mean(dim=1)
        return self.fc(embedded)

    def training_step(self, batch, batch_idx):
        x, y = batch
        loss = torch.nn.functional.cross_entropy(self(x), y)
        self.log("train_loss", loss, on_step=True, on_epoch=True)
        return loss

    def validation_step(self, batch, batch_idx):
        x, y = batch
        logits = self(x)
        loss = torch.nn.functional.cross_entropy(logits, y)
        preds = logits.argmax(dim=-1)
        acc = (preds == y).float().mean()
        self.log("val_loss", loss, prog_bar=True)
        self.log("val_acc", acc, prog_bar=True)

    def configure_optimizers(self):
        return torch.optim.AdamW(self.parameters(), lr=1e-3)

# ── Checkpoint Callback: save best model by validation AUC ────────
best_checkpoint = ModelCheckpoint(
    dirpath="checkpoints/",
    filename="best-{epoch:02d}-{val_acc:.3f}",
    monitor="val_acc",            # Metric to track
    mode="max",                   # 'max' for accuracy, 'min' for loss
    save_top_k=3,                 # Keep top 3 checkpoints
    save_last=True,               # Also save the latest (for resumption)
    verbose=True,
)

# ── Early Stopping: halt when val_loss stops improving ────────────
early_stopping = EarlyStopping(
    monitor="val_loss",
    patience=5,           # Stop after 5 epochs without improvement
    mode="min",
    verbose=True,
)

trainer = pl.Trainer(
    max_epochs=50,
    callbacks=[best_checkpoint, early_stopping],
    gradient_clip_val=1.0,         # Prevent gradient explosion
    log_every_n_steps=10,
)

model = TextClassifier(vocab_size=10000, embed_dim=128, num_classes=3)
trainer.fit(model, train_dataloaders=train_loader, val_dataloaders=val_loader)

# ── Resuming from checkpoint after interruption ────────────────────
# Resume training from the last checkpoint (preserves optimizer state, epoch number)
trainer_resume = pl.Trainer(max_epochs=50, callbacks=[best_checkpoint, early_stopping])
trainer_resume.fit(model, train_loader, val_loader,
                   ckpt_path="checkpoints/last.ckpt")  # Resume from last

# ── Load best model for inference ─────────────────────────────────
best_model = TextClassifier.load_from_checkpoint(
    best_checkpoint.best_model_path
)
best_model.eval()
print(f"Best checkpoint: {best_checkpoint.best_model_path}")
print(f"Best val_acc: {best_checkpoint.best_model_score:.4f}")</code></pre>

<h3>6. Two-Phase Predictions Pattern: Cost-Aware Inference</h3>
<p>In production ML, the most expensive model (BERT, GPT, a large ensemble) is rarely needed for every prediction. Many inputs have obvious answers that a cheap model can handle correctly. The Two-Phase Predictions pattern routes only uncertain or difficult cases to the expensive model, dramatically reducing inference cost and latency.</p>

<pre><code class="language-python">import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from typing import Tuple

# Phase 1: Fast, cheap gatekeeper — trained on full dataset
def build_gatekeeper(X_train, y_train):
    """Build a TF-IDF + Logistic Regression gatekeeper (sub-millisecond inference)."""
    pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(max_features=10000, ngram_range=(1, 2))),
        ('clf', LogisticRegression(C=1.0, max_iter=1000))
    ])
    pipeline.fit(X_train, y_train)
    return pipeline

# Phase 2: Expensive, accurate model (simulated — would be BERT in production)
def expensive_model_predict(texts: list[str]) -> np.ndarray:
    """Simulate an expensive BERT model call (200ms latency per batch)."""
    import time
    time.sleep(0.2 * len(texts) / 32)   # Simulate 200ms per 32-example batch
    # In reality: return bert_model.predict(tokenizer(texts, ...))
    return np.random.choice([0, 1], size=len(texts))

def two_phase_predict(
    gatekeeper,
    texts: list[str],
    confidence_threshold: float = 0.85
) -> Tuple[np.ndarray, dict]:
    """
    Two-phase prediction:
    - If gatekeeper confidence >= threshold: use gatekeeper prediction (fast path)
    - If gatekeeper confidence < threshold: escalate to expensive model (slow path)
    """
    # Phase 1: Get gatekeeper probabilities
    proba = gatekeeper.predict_proba(texts)                 # Shape: (n, n_classes)
    confidence = proba.max(axis=1)                          # Confidence per example
    gatekeeper_preds = proba.argmax(axis=1)

    # Route examples
    high_confidence_mask = confidence >= confidence_threshold
    low_confidence_indices = np.where(~high_confidence_mask)[0]

    final_predictions = gatekeeper_preds.copy()

    # Phase 2: Escalate only low-confidence examples to expensive model
    if len(low_confidence_indices) > 0:
        uncertain_texts = [texts[i] for i in low_confidence_indices]
        expensive_preds = expensive_model_predict(uncertain_texts)
        final_predictions[low_confidence_indices] = expensive_preds

    stats = {
        "total": len(texts),
        "fast_path": int(high_confidence_mask.sum()),
        "slow_path": len(low_confidence_indices),
        "fast_path_pct": f"{100 * high_confidence_mask.mean():.1f}%",
        "avg_confidence": f"{confidence.mean():.3f}",
    }
    return final_predictions, stats

# Example usage
sample_texts = [
    "I absolutely love this product! Best purchase ever.",   # Very positive — easy
    "Total garbage. Broke after one day.",                   # Very negative — easy
    "It's okay I guess. Not amazing but not terrible.",     # Ambiguous — escalate
    "Decent quality for the price.",                        # Somewhat easy
]

gatekeeper = build_gatekeeper(X_train, y_train)   # Train on your sentiment data
predictions, stats = two_phase_predict(gatekeeper, sample_texts, confidence_threshold=0.85)
print(f"Routing stats: {stats}")
# → fast_path_pct: ~70-80% of inputs handled by the cheap gatekeeper</code></pre>

<h3>7. Cascade Pattern: Routing to Progressively More Expensive Models</h3>
<p>The Cascade pattern extends Two-Phase Predictions to an ordered sequence of models with increasing cost and accuracy. It's ideal when there's a wide range of input difficulty — most inputs are easy (handled by the smallest model), some are medium difficulty (need a mid-size model), and a few are genuinely hard (require the largest model).</p>

<pre><code class="language-python">from dataclasses import dataclass
from typing import Optional
import numpy as np

@dataclass
class ModelTier:
    name: str
    model: object
    confidence_threshold: float
    cost_per_call: float   # Relative cost (e.g., ms of GPU time)

def cascade_predict(
    tiers: list[ModelTier],
    X: np.ndarray
) -> tuple[np.ndarray, list[str]]:
    """
    Cascade through models from cheapest to most expensive.
    Each example is routed to the first tier where the model is confident enough.
    """
    n = len(X)
    final_preds = np.full(n, -1, dtype=int)   # -1 = not yet decided
    routing_log = [''] * n                     # Track which tier handled each example

    remaining_indices = np.arange(n)

    for tier in tiers:
        if len(remaining_indices) == 0:
            break

        # Get predictions and confidence for remaining examples
        X_remaining = X[remaining_indices]
        proba = tier.model.predict_proba(X_remaining)
        confidence = proba.max(axis=1)
        preds = proba.argmax(axis=1)

        # Decide which examples this tier handles
        handled_mask = (confidence >= tier.confidence_threshold) | (tier == tiers[-1])
        handled_local = np.where(handled_mask)[0]
        handled_global = remaining_indices[handled_local]

        # Assign predictions for handled examples
        final_preds[handled_global] = preds[handled_local]
        for idx in handled_global:
            routing_log[idx] = tier.name

        # Continue with unhandled examples
        remaining_indices = remaining_indices[~handled_mask]

    total_cost = sum(
        tier.cost_per_call * sum(1 for log in routing_log if log == tier.name)
        for tier in tiers
    )
    baseline_cost = tiers[-1].cost_per_call * n
    print(f"Cost savings: {100 * (1 - total_cost/baseline_cost):.1f}%")
    print(f"Routing: {', '.join(f'{tier.name}: {routing_log.count(tier.name)}' for tier in tiers)}")

    return final_preds, routing_log</code></pre>

<h3>8. Reproducibility Pattern: Seed Everything</h3>
<p>ML experiments that cannot be reproduced cannot be debugged, audited, or improved systematically. The Reproducibility pattern mandates seeding all random number generators, pinning all dependencies, and versioning both code and data.</p>

<pre><code class="language-python">import os
import random
import numpy as np
import torch
import pytorch_lightning as pl

def seed_everything(seed: int = 42) -> None:
    """
    Reproducibility pattern: seed ALL sources of randomness.
    PyTorch Lightning also provides pl.seed_everything(seed) which does this.
    """
    random.seed(seed)                           # Python built-in random
    np.random.seed(seed)                        # NumPy
    torch.manual_seed(seed)                     # PyTorch CPU
    torch.cuda.manual_seed(seed)                # PyTorch GPU (single GPU)
    torch.cuda.manual_seed_all(seed)            # PyTorch GPU (multi-GPU)

    # CUDA convolution determinism (slower but fully deterministic)
    torch.backends.cudnn.deterministic = True
    torch.backends.cudnn.benchmark = False      # Disable auto-tuning (non-deterministic)

    # Environment variable for Python hash randomization
    os.environ["PYTHONHASHSEED"] = str(seed)

# Pin dependencies: requirements.txt with exact versions
# requirements.txt
# torch==2.3.0+cu118
# pytorch-lightning==2.2.5
# numpy==1.26.4
# scikit-learn==1.5.0
# feast==0.38.0

# Version your data with DVC (Data Version Control)
# dvc init
# dvc add data/training_data.parquet         # Tracks data file in .dvc
# git add data/training_data.parquet.dvc     # Commit the .dvc pointer, not the data
# dvc push                                    # Push data to remote (S3, GCS)

# Log the data version in MLflow or W&B for experiment tracking
import mlflow
mlflow.set_tracking_uri("http://mlflow.company.com")
with mlflow.start_run():
    mlflow.log_param("seed", 42)
    mlflow.log_param("data_version", "v2.3.1")   # Pin to DVC tag
    mlflow.log_param("model_type", "bert-base-uncased")
    mlflow.log_metric("val_auc", 0.924)
    mlflow.pytorch.log_model(model, "model")</code></pre>`,

  exercises: [
    {
      title: "Implement the Transform Pattern with sklearn Pipeline",
      description: "Build a complete text classification pipeline that bundles TF-IDF vectorization inside the model artifact. Use the 20 Newsgroups dataset (sklearn.datasets.fetch_20newsgroups). Create a Pipeline with: (1) TfidfVectorizer with max_features=50000, ngram_range=(1,2), sublinear_tf=True; (2) TruncatedSVD for dimensionality reduction to 300 components (LSA); (3) LogisticRegression with C=5 and class_weight='balanced'. Train the pipeline, evaluate accuracy on the test set, then save it with joblib.dump. Load it back and verify that you can pass raw text strings directly to predict() without any separate preprocessing step. Compare the saved model file size with and without SVD to understand the storage tradeoff.",
      hint: "For text pipelines, TruncatedSVD (which performs Latent Semantic Analysis on the sparse TF-IDF matrix) must come before the classifier. After SVD, the features are dense floats. The whole pipeline is saved as one joblib file that includes the vocabulary (from TfidfVectorizer), the SVD transformation matrix, and the logistic regression coefficients. Use pipeline.named_steps['tfidf'].vocabulary_ to inspect what was learned."
    },
    {
      title: "Apply the Cascade Pattern with Logistic Regression → BERT Gatekeeper",
      description: "Implement a two-tier cascade for sentiment classification using the SST-2 dataset from HuggingFace. Tier 1: TF-IDF + Logistic Regression (gatekeeper). Tier 2: DistilBERT fine-tuned on SST-2. Set the confidence threshold at 0.80 for Tier 1. Measure: (1) accuracy of Tier 1 alone, (2) accuracy of Tier 2 alone, (3) accuracy of the cascade, (4) what percentage of examples are handled by Tier 1. Analyze the examples that the gatekeeper gets wrong vs what BERT fixes. Plot a histogram of Tier 1 confidence scores split by correct/incorrect predictions to visualize why the threshold of 0.80 is effective.",
      hint: "Load SST-2 from datasets.load_dataset('glue', 'sst2'). For Tier 1, use sentence.split() tokenization and TF-IDF. For Tier 2, use transformers.pipeline('text-classification', model='distilbert-base-uncased-finetuned-sst-2-english'). The cascade should show ~70-80% of examples handled by Tier 1 with minimal accuracy loss (<0.5%) compared to pure BERT, while reducing inference time by 3-5x."
    },
    {
      title: "Compare AUC with and without SMOTE on an Imbalanced Dataset",
      description: "Use the creditcard.csv dataset from Kaggle (or generate a synthetic imbalanced dataset with make_classification(weights=[0.99, 0.01])). Train three models: (1) LogisticRegression with no rebalancing, (2) LogisticRegression with class_weight='balanced', (3) LogisticRegression with SMOTE preprocessing. For each model, compute: ROC-AUC, precision-recall AUC, F1-score for the minority class, and a confusion matrix. Plot ROC curves for all three models on the same figure. Critically analyze: which approach has the best AUC? Which has the best F1? Why do they differ, and which metric is more appropriate for fraud detection?",
      hint: "Always use stratified splits for imbalanced data: train_test_split(..., stratify=y). SMOTE must only be applied to training data — put it in an imbalanced-learn Pipeline to prevent leakage. For the PR-AUC, use sklearn.metrics.average_precision_score. For fraud detection, PR-AUC is usually more informative than ROC-AUC because it focuses on the positive (fraud) class performance without being distorted by the large number of true negatives."
    }
  ],

  resources: [
    { title: "Google Cloud ML Design Patterns Blog Series", url: "https://cloud.google.com/architecture/ml-on-gcp-best-practices", type: "article" },
    { title: "Feast Feature Store Documentation", url: "https://docs.feast.dev/", type: "official" },
    { title: "scikit-learn Pipeline Documentation", url: "https://scikit-learn.org/stable/modules/pipeline.html", type: "official" },
    { title: "PyTorch Lightning Checkpointing Guide", url: "https://lightning.ai/docs/pytorch/stable/common/checkpointing.html", type: "official" },
    { title: "imbalanced-learn — SMOTE and Resampling", url: "https://imbalanced-learn.org/stable/", type: "tool" },
    { title: "ML Design Patterns — Reference Code (GitHub)", url: "https://github.com/GoogleCloudPlatform/ml-design-patterns", type: "tool" },
    { title: "MLflow Model Registry — Workflow Guide", url: "https://mlflow.org/docs/latest/model-registry.html", type: "official" },
    { title: "scikit-learn — Model Persistence Documentation", url: "https://scikit-learn.org/stable/model_persistence.html", type: "official" },
    { title: "DVC Documentation — Get Started", url: "https://dvc.org/doc/start", type: "official" },
    { title: "Great Expectations Documentation", url: "https://docs.greatexpectations.io/docs/", type: "official" }
  ],

  quiz: [
    {
      question: "The Transform pattern bundles preprocessing inside the model artifact. What specific production problem does this primarily solve?",
      options: [
        "It reduces model inference latency by eliminating separate preprocessing API calls",
        "It prevents training-serving skew by ensuring the exact same preprocessing logic and fitted parameters (e.g., scaler mean/variance) are used both during training and at serving time",
        "It enables model versioning by storing all model components in a single file",
        "It reduces memory usage by sharing the preprocessing graph between the training and serving runtimes"
      ],
      answer: 1,
      explanation: "Training-serving skew is the primary problem. When preprocessing is separate, it's easy to: (1) accidentally recompute scaler statistics from a different dataset at serving time, (2) apply preprocessing in a different order, or (3) update the preprocessing code in training without updating serving. By wrapping preprocessing inside the model (sklearn Pipeline, TF SavedModel with preprocessing layers), the model artifact is self-contained and the skew cannot occur — you save and load one object that handles everything."
    },
    {
      question: "In the Two-Phase Predictions pattern, a logistic regression gatekeeper routes 75% of traffic to itself and 25% to an expensive BERT model. If the gatekeeper takes 2ms and BERT takes 200ms, what is the average latency reduction compared to always using BERT?",
      options: [
        "75% reduction — since 75% of requests skip BERT",
        "Approximately 87.5% reduction: average latency is (0.75×2 + 0.25×200) = 51.5ms vs 200ms baseline",
        "25% reduction — only the slow path is affected",
        "No reduction — total compute is the same; only parallelism changes"
      ],
      answer: 1,
      explanation: "Average latency = (fast_path_fraction × fast_model_latency) + (slow_path_fraction × slow_model_latency) = (0.75 × 2ms) + (0.25 × 200ms) = 1.5ms + 50ms = 51.5ms. Compared to always using BERT at 200ms, the Two-Phase pattern reduces average latency to 51.5ms — a 74.25% reduction. The key insight is that cost scales with the fraction of traffic going to the expensive model, making the routing threshold a direct cost-accuracy trade-off knob."
    },
    {
      question: "What is the critical difference between a Feature Store's offline store and online store, and why are both necessary?",
      options: [
        "The offline store is for development/testing; the online store is for production. They contain the same data.",
        "The offline store provides historical features for training with point-in-time correct joins (preventing future data leakage); the online store provides the latest feature values with sub-millisecond latency for real-time serving",
        "The offline store is encrypted for security; the online store is unencrypted for performance",
        "The offline store computes features on-the-fly from raw data; the online store caches precomputed features from the offline store"
      ],
      answer: 1,
      explanation: "The offline and online stores solve completely different problems. The offline store enables point-in-time correct training: if a user churned on Jan 15, you retrieve their features as they existed on Jan 14 (not their current values) — preventing future data leakage that would cause optimistic training AUC that doesn't generalize to production. The online store (Redis, DynamoDB) holds only the LATEST feature values and is optimized for sub-millisecond lookup latency needed in real-time serving. Both are needed because you can't run complex historical SQL queries during inference."
    },
    {
      question: "When using PyTorch Lightning ModelCheckpoint with save_top_k=3 and save_last=True, what is the purpose of the 'last.ckpt' file separate from the top-3 checkpoints?",
      options: [
        "last.ckpt saves only the model weights; the top-3 checkpoints save the complete optimizer state",
        "last.ckpt enables training resumption from exactly where training stopped (preserving optimizer state, epoch counter, and LR scheduler state), even if the last checkpoint isn't in the top 3 by validation metric",
        "last.ckpt is a symlink to the best checkpoint for convenient loading",
        "last.ckpt is used by the EarlyStopping callback to determine when to stop training"
      ],
      answer: 1,
      explanation: "save_last=True saves the most recent checkpoint (last.ckpt) after every epoch, regardless of its validation score. This is for training resumption: if your training job is preempted after epoch 47, ckpt_path='last.ckpt' in trainer.fit() resumes from epoch 47 with the correct optimizer state (momentum, Adam running averages), LR scheduler state, and epoch counter. The top-k checkpoints are for model selection — you pick the best-performing one for deployment. These serve different purposes: last.ckpt = crash recovery; top-k = model selection."
    }
  ]
};
