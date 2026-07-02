// ═══════════════════════════════════════════════════════════════
// DAY 56 — PROJECT 24: Feature Store + Model Registry + Serving Pattern Implementation
// Phase 4, Week 12 | Monday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 56, phase: 4, week: 12,
  weekday: "Monday",
  type: "project",
  title: "PROJECT 24: Feature Store + Model Registry + Serving Pattern Implementation",
  shortTitle: "ML Patterns in Practice",
  description: "Implement three key ML design patterns end-to-end: a Feast feature store pipeline, MLflow model registry with stage gates, and a two-phase prediction serving system with shadow mode and A/B testing.",
  topics: ["feast-feature-store", "mlflow-registry", "two-phase-prediction", "canary-serving", "shadow-mode", "a-b-testing"],
  estimatedTime: "5 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Configure a Feast feature store with offline and online storage, defining Entity and FeatureView objects for user-level features",
    "Materialise features from the offline store to the online store and retrieve them both historically and in real-time",
    "Register two sklearn models (LogisticRegression and RandomForest) in the MLflow Model Registry and promote the best model to Production stage",
    "Implement the Two-Phase Prediction pattern in FastAPI: cheap model handles most requests, expensive model handles low-confidence cases",
    "Build a Shadow Mode endpoint that serves predictions from Model A while silently evaluating Model B in a background task",
    "Implement an A/B testing endpoint that assigns users deterministically to model variants using user_id hashing"
  ],

  theory: `<h3>Three Patterns That Power Production ML Systems</h3>
<p>Most ML tutorials stop at model training. Production ML engineering requires three additional infrastructure concerns that are invisible in notebooks but critical at scale: <strong>where do features come from?</strong> (feature stores), <strong>how do models graduate from experiments to production?</strong> (model registries), and <strong>how do you serve multiple model versions safely?</strong> (serving patterns). This project implements all three in a cohesive system.</p>

<p>The patterns reinforce each other: the feature store ensures training-serving skew is eliminated (same feature computation logic for both), the model registry ensures only validated models reach production, and the serving patterns ensure new models can be introduced safely without risking user experience.</p>

<h3>Feast Feature Store: Setup and Architecture</h3>
<p>Feast (Feature Store) decouples feature computation from model training and serving. It maintains two stores: an <strong>offline store</strong> (typically BigQuery or Parquet files) for historical feature retrieval during training, and an <strong>online store</strong> (Redis or SQLite for local dev) for low-latency feature retrieval during inference. Materialisation is the process of copying features from offline to online store.</p>

<pre><code class="language-yaml"># feast/feature_store.yaml
project: user_prediction_store
registry: data/registry.db
provider: local
online_store:
  type: sqlite
  path: data/online_store.db
offline_store:
  type: file
entity_key_serialization_version: 2</code></pre>

<p>Feature definitions use Python objects. An <code>Entity</code> is the primary key (e.g., user_id), and a <code>FeatureView</code> groups related features computed from a data source:</p>

<pre><code class="language-python"># feast/feature_definitions.py
from datetime import timedelta
from feast import Entity, FeatureView, Field, FileSource
from feast.types import Float32, Int64

# Define the entity (primary key)
user_entity = Entity(
    name="user_id",
    description="Unique identifier for a user",
)

# Define the data source (offline store — parquet file)
user_stats_source = FileSource(
    path="data/user_stats.parquet",
    timestamp_field="event_timestamp",
)

# Define the feature view
user_features_view = FeatureView(
    name="user_features",
    entities=[user_entity],
    ttl=timedelta(days=7),  # Features expire after 7 days
    schema=[
        Field(name="age", dtype=Int64),
        Field(name="purchase_count", dtype=Int64),
        Field(name="avg_order_value", dtype=Float32),
    ],
    online=True,  # Enable online serving
    source=user_stats_source,
)</code></pre>

<pre><code class="language-python"># Materialise features to online store
# feast/materialise.py
import subprocess
from datetime import datetime, timezone

def materialise_features():
    # Apply feature definitions to the registry
    subprocess.run(["feast", "-c", "feast/", "apply"], check=True)

    # Materialise from offline to online store (last 7 days of data)
    subprocess.run([
        "feast", "-c", "feast/", "materialize-incremental",
        datetime.now(timezone.utc).isoformat()
    ], check=True)
    print("Materialisation complete — online store is up to date")

if __name__ == "__main__":
    materialise_features()</code></pre>

<h3>Feature Retrieval: Training vs Serving</h3>
<p>The critical insight of a feature store is that <em>the same feature definition</em> powers both training (historical batch retrieval) and serving (online point-in-time retrieval). This eliminates training-serving skew — the most common source of silent production ML bugs.</p>

<pre><code class="language-python"># Historical feature retrieval for model training
from feast import FeatureStore
import pandas as pd

store = FeatureStore(repo_path="feast/")

# Entity DataFrame: which users, at which point in time?
entity_df = pd.DataFrame({
    "user_id": [1001, 1002, 1003, 1004, 1005],
    "event_timestamp": pd.to_datetime([
        "2024-01-15", "2024-01-15", "2024-01-16",
        "2024-01-16", "2024-01-17"
    ], utc=True)
})

# Feast performs a point-in-time join — only uses features
# that existed BEFORE the event_timestamp (prevents data leakage)
training_df = store.get_historical_features(
    entity_df=entity_df,
    features=["user_features:age", "user_features:purchase_count",
               "user_features:avg_order_value"],
).to_df()

print(training_df.head())

# Online feature retrieval for serving (sub-millisecond)
online_features = store.get_online_features(
    features=["user_features:age", "user_features:purchase_count",
               "user_features:avg_order_value"],
    entity_rows=[{"user_id": 1001}],  # Real-time user ID from request
).to_dict()

print(online_features)
# {'user_id': [1001], 'age': [34], 'purchase_count': [12], 'avg_order_value': [47.5]}</code></pre>

<h3>MLflow Model Registry: Registering and Promoting Models</h3>
<p>The MLflow Model Registry provides a centralised model hub with stage gates: <code>None → Staging → Production → Archived</code>. Only models that pass validation are promoted. This creates an auditable lineage of every model version in production.</p>

<pre><code class="language-python"># mlflow_registry.py
import mlflow
import mlflow.sklearn
from mlflow import MlflowClient
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import numpy as np

mlflow.set_tracking_uri("sqlite:///mlflow.db")
client = MlflowClient()

X, y = make_classification(n_samples=1000, n_features=3, random_state=42)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

# Train and register LogisticRegression (fast, cheap model)
with mlflow.start_run(run_name="logistic_regression_v1"):
    lr = LogisticRegression(max_iter=200, random_state=42)
    lr.fit(X_train, y_train)
    acc = accuracy_score(y_test, lr.predict(X_test))
    mlflow.log_metric("accuracy", acc)
    mlflow.sklearn.log_model(
        lr, artifact_path="model",
        registered_model_name="fast_model"  # Auto-registers in registry
    )

# Train and register RandomForest (slow, accurate model)
with mlflow.start_run(run_name="random_forest_v1"):
    rf = RandomForestClassifier(n_estimators=200, random_state=42)
    rf.fit(X_train, y_train)
    acc = accuracy_score(y_test, rf.predict(X_test))
    mlflow.log_metric("accuracy", acc)
    mlflow.sklearn.log_model(
        rf, artifact_path="model",
        registered_model_name="accurate_model"
    )

# Promote both models to Production stage
for model_name in ["fast_model", "accurate_model"]:
    versions = client.search_model_versions(f"name='{model_name}'")
    latest_version = max(int(v.version) for v in versions)
    client.transition_model_version_stage(
        name=model_name,
        version=str(latest_version),
        stage="Production",
        archive_existing_versions=True,  # Archive older Production versions
    )
    print(f"Promoted {model_name} v{latest_version} to Production")

# Load Production models for serving
fast_model = mlflow.sklearn.load_model("models:/fast_model/Production")
accurate_model = mlflow.sklearn.load_model("models:/accurate_model/Production")</code></pre>

<h3>Two-Phase Prediction Pattern</h3>
<p>The Two-Phase pattern (also called "cascading classifiers" or "model cascade") saves compute cost: a cheap model handles the majority of predictions with sufficient confidence, while an expensive model is invoked only when confidence is below a threshold. A typical system might see 80% of predictions handled by the cheap model, reducing GPU/CPU costs by 60-70%.</p>

<pre><code class="language-python"># api/main.py (excerpt)
from fastapi import FastAPI, BackgroundTasks
from pydantic import BaseModel
import numpy as np, mlflow.sklearn, hashlib

app = FastAPI()

# Load models at startup
fast_model = mlflow.sklearn.load_model("models:/fast_model/Production")
accurate_model = mlflow.sklearn.load_model("models:/accurate_model/Production")

CONFIDENCE_THRESHOLD = 0.80  # Escalate if max probability < 80%

class PredictRequest(BaseModel):
    user_id: int
    features: list[float]  # [age, purchase_count, avg_order_value]

@app.post("/predict")
def predict_two_phase(req: PredictRequest):
    X = np.array([req.features])
    # Phase 1: Fast model
    probas = fast_model.predict_proba(X)[0]
    confidence = float(np.max(probas))

    if confidence >= CONFIDENCE_THRESHOLD:
        return {"prediction": int(np.argmax(probas)),
                "confidence": confidence, "model_used": "fast"}
    else:
        # Phase 2: Escalate to accurate model
        probas = accurate_model.predict_proba(X)[0]
        return {"prediction": int(np.argmax(probas)),
                "confidence": float(np.max(probas)),
                "model_used": "accurate", "escalated": True}</code></pre>

<h3>Shadow Mode: Safe Model Evaluation in Production</h3>
<p>Shadow mode lets you run a new model against real production traffic without exposing its predictions to users. Model A serves the actual response; Model B runs asynchronously in a background task. Both predictions are logged for comparison. When Model B's logged predictions match Model A's at high rates, you have confidence to promote it.</p>

<pre><code class="language-python">import asyncio, logging
shadow_log = logging.getLogger("shadow")

async def log_shadow_prediction(features: list, shadow_pred: int, primary_pred: int):
    """Runs in background — does not block the response"""
    agreement = shadow_pred == primary_pred
    shadow_log.info(f"shadow_pred={shadow_pred} primary_pred={primary_pred} "
                    f"agreement={agreement} features={features}")
    # In production: write to BigQuery, Kafka, or a metrics store

@app.post("/predict/shadow")
async def predict_shadow(req: PredictRequest, background_tasks: BackgroundTasks):
    X = np.array([req.features])
    # Primary model response (returned to user)
    primary_pred = int(fast_model.predict(X)[0])
    # Shadow model runs in background (user never waits for this)
    shadow_pred = int(accurate_model.predict(X)[0])
    background_tasks.add_task(
        log_shadow_prediction, req.features, shadow_pred, primary_pred
    )
    return {"prediction": primary_pred, "model": "primary"}</code></pre>

<h3>A/B Testing: Deterministic Traffic Splitting</h3>
<p>A/B testing exposes different user populations to different model versions. Using <code>user_id % 2</code> (or a hash-based approach for more buckets) ensures each user is always assigned to the same variant — critical for consistent UX and for measuring per-user metrics over time. Log the variant assignment so analysts can query "which variant did user X receive?"</p>

<pre><code class="language-python">@app.post("/predict/ab")
def predict_ab(req: PredictRequest):
    X = np.array([req.features])
    # Deterministic assignment: same user always gets same variant
    variant = "A" if req.user_id % 2 == 0 else "B"
    model = fast_model if variant == "A" else accurate_model
    pred = int(model.predict(X)[0])
    # Log variant for downstream analysis
    # In production: write to feature store or analytics DB
    return {"prediction": pred, "variant": variant, "user_id": req.user_id}</code></pre>`,

  project: {
    icon: "🎨",
    num: 24,
    title: "Feature Store + Model Registry + Serving Pattern Implementation",
    requirements: [
      "Feast feature store configured with SQLite online store, defining a user Entity and user_features FeatureView with age, purchase_count, avg_order_value",
      "Parquet data file with at least 100 synthetic user records and event timestamps for offline feature storage",
      "Two sklearn models: LogisticRegression (fast) and RandomForest (accurate), both trained on Feast-retrieved features",
      "Both models registered in MLflow Model Registry under 'fast_model' and 'accurate_model' and promoted to Production stage",
      "FastAPI application with /predict (two-phase), /predict/shadow, and /predict/ab endpoints all loading from MLflow registry",
      "Jupyter notebook demonstrating feature materialisation, historical retrieval, model registration, and all three serving endpoints with sample outputs"
    ],
    deliverables: [
      "feast/ directory containing feature_store.yaml, feature_definitions.py, and materialise.py",
      "data/user_stats.parquet — synthetic user feature data with event timestamps",
      "mlflow_registry.py — trains, logs, and promotes both models to Production",
      "api/main.py — FastAPI app with /predict, /predict/shadow, /predict/ab endpoints",
      "notebooks/demo.ipynb — end-to-end demonstration with cell outputs showing all patterns working",
      "mlflow.db and data/registry.db — local MLflow and Feast registry databases committed for reproducibility"
    ],
    steps: [
      "Generate synthetic data: create data/user_stats.parquet with pandas (100 users, 3 features, event_timestamp column)",
      "Write feast/feature_store.yaml and feast/feature_definitions.py; run 'feast apply' to initialise the registry",
      "Run materialise.py to push features to the SQLite online store; verify with store.get_online_features()",
      "Write mlflow_registry.py: retrieve historical features, train LogisticRegression and RandomForest, log both to MLflow",
      "Promote both models to Production stage using MlflowClient.transition_model_version_stage()",
      "Implement api/main.py: load both Production models, implement /predict with two-phase confidence threshold",
      "Add /predict/shadow endpoint using FastAPI BackgroundTasks to log shadow predictions asynchronously",
      "Add /predict/ab endpoint with deterministic user_id-based variant assignment and variant logging"
    ]
  },

  exercises: [
    {
      title: "Confidence Calibration Before Two-Phase Threshold",
      description: "The default predict_proba() from sklearn models is often poorly calibrated — a model that outputs 0.85 confidence might be right only 70% of the time. Wrap both models with CalibratedClassifierCV(cv='prefit', method='isotonic') after training. Retrain the calibrators on a held-out calibration set (15% of data). Verify calibration with sklearn.calibration.calibration_curve and compare the calibration curves before and after. Only then apply the 0.80 confidence threshold in the two-phase endpoint.",
      hint: "Use CalibratedClassifierCV(estimator=lr, cv='prefit') after fitting lr. You need a separate calibration set (not the training set) to fit the calibrator. Use joblib.dump() to serialise the calibrated models alongside the raw models in MLflow."
    },
    {
      title: "Log Escalation Rate as MLflow Metric",
      description: "The two-phase pattern's cost savings depend on the escalation rate — how often the expensive model is invoked. Add an endpoint /predict/batch that accepts a list of up to 100 prediction requests, runs the two-phase pattern, and logs the escalation rate (escalations / total_requests) as an MLflow metric using mlflow.log_metric('escalation_rate', rate) in a new MLflow run. Print a report showing the confidence distribution of the batch.",
      hint: "Use mlflow.start_run(run_name='serving_batch') as a context manager. Compute escalation_rate = sum(1 for r in results if r['escalated']) / len(results). Log the threshold value as an mlflow.log_param() so you can compare rates across different threshold experiments."
    },
    {
      title: "Feature Freshness Validation",
      description: "Stale features cause silent model degradation. Add a /predict/validated endpoint that first checks the feature timestamp from Feast before making a prediction. If the user's most recent feature record is older than 24 hours (comparing event_timestamp to datetime.now(UTC)), return a 422 Unprocessable Entity error with a message explaining the freshness violation. This simulates a production freshness SLA check.",
      hint: "After calling store.get_online_features(), check the returned feature metadata for the timestamp. You may need to query the offline store with a direct parquet read to get the max event_timestamp per user_id. Use FastAPI's HTTPException(status_code=422, detail='Feature freshness violation: ...') to return the error."
    }
  ],

  resources: [
    { title: "Feast Feature Store Documentation", url: "https://docs.feast.dev/", type: "official" },
    { title: "MLflow Model Registry Guide", url: "https://mlflow.org/docs/latest/model-registry.html", type: "official" },
    { title: "FastAPI Background Tasks", url: "https://fastapi.tiangolo.com/tutorial/background-tasks/", type: "official" },
    { title: "sklearn Calibrated Classifier", url: "https://scikit-learn.org/stable/modules/calibration.html", type: "official" },
    { title: "Feature Store Comparison: Feast vs Tecton vs Hopsworks", url: "https://www.featurestore.org/", type: "article" },
    { title: "Feast — Quickstart Guide", url: "https://docs.feast.dev/getting-started/quickstart", type: "official" },
    { title: "MLflow Tracking — Quickstart Tutorial", url: "https://mlflow.org/docs/latest/getting-started/intro-quickstart/index.html", type: "official" },
    { title: "Canary Release — Martin Fowler", url: "https://martinfowler.com/bliki/CanaryRelease.html", type: "article" },
    { title: "Dark Launching (Shadow Testing) — Martin Fowler", url: "https://martinfowler.com/bliki/DarkLaunching.html", type: "article" },
    { title: "Google Cloud — ML Design Patterns Blog Series", url: "https://cloud.google.com/blog/topics/developers-practitioners/ml-design-patterns", type: "article" }
  ],

  quiz: [
    {
      question: "What does Feast 'materialisation' do, and why is it necessary?",
      options: [
        "It trains ML models using features from the offline store",
        "It copies feature values from the offline store (e.g., Parquet/BigQuery) to the online store (Redis/SQLite) so they can be retrieved with low latency during serving",
        "It converts Python feature definitions into SQL queries for the data warehouse",
        "It validates that features in the offline store match the schema defined in FeatureView objects"
      ],
      answer: 1,
      explanation: "Materialisation bridges the offline store (optimised for large batch reads during training) and the online store (optimised for low-latency single-entity lookups during serving). Without materialisation, serving would query the slow offline store on every prediction request. You run materialisation on a schedule (e.g., hourly) to keep the online store fresh."
    },
    {
      question: "When calling MlflowClient.transition_model_version_stage() with archive_existing_versions=True, what happens to the previous Production model?",
      options: [
        "It is permanently deleted from the Model Registry",
        "It remains in Production stage alongside the new version",
        "It is automatically moved to the Archived stage, preserving its artifacts but marking it as no longer active",
        "It is moved to the Staging stage for further testing"
      ],
      answer: 2,
      explanation: "archive_existing_versions=True is a safety mechanism: when you promote a new version to Production, any existing Production versions are automatically moved to Archived. Archived models retain all artifacts and metadata — you can always reload an Archived model with models:/model_name/Archived. This prevents two models from both being in Production simultaneously."
    },
    {
      question: "In the Two-Phase Prediction pattern, what should the confidence threshold be set to if you want to minimise cost while maintaining accuracy equal to the accurate model alone?",
      options: [
        "0.50 — anything above random chance uses the cheap model",
        "1.00 — always use the accurate model",
        "It should be determined empirically: find the threshold where the cheap model's accuracy on a validation set equals the accurate model's accuracy on the same samples",
        "0.80 is always the optimal threshold regardless of the dataset"
      ],
      answer: 2,
      explanation: "The optimal threshold is dataset-dependent. You find it by: (1) running the cheap model on a validation set, (2) sorting predictions by confidence, (3) finding the confidence cutoff where the cheap model's accuracy among high-confidence predictions matches the accurate model's overall accuracy. This is usually done offline as a calibration step, not hardcoded."
    },
    {
      question: "What is the key difference between Shadow Mode and A/B Testing in ML serving?",
      options: [
        "Shadow mode only works with neural networks; A/B testing works with any model",
        "In shadow mode, users see predictions from BOTH models; in A/B testing, users see predictions from only ONE model",
        "Shadow mode runs the challenger model silently in the background without affecting user responses, while A/B testing exposes each user population to a different model's actual predictions",
        "Shadow mode requires more infrastructure than A/B testing and should always be preferred"
      ],
      answer: 2,
      explanation: "Shadow mode is risk-free evaluation: users always receive Model A's prediction, but Model B also runs and its prediction is logged. This lets you measure Model B's accuracy on real traffic without any user impact. A/B testing actually changes what users see — group A gets Model A's prediction, group B gets Model B's prediction — so it can measure downstream business metrics (click-through rate, conversion) but carries risk if Model B is worse."
    }
  ]
};
