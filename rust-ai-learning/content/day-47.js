// ═══════════════════════════════════════════════════════════════
// DAY 47 — MLOps Deep Dive: Model Registry, Feature Stores & Drift Detection
// Phase 4, Week 10 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 47, phase: 4, week: 10,
  weekday: "Tuesday",
  type: "lesson",
  title: "MLOps Deep Dive: Model Registry, Feature Stores & Drift Detection",
  shortTitle: "MLOps Deep Dive",
  description: "Master the MLOps lifecycle: version models and datasets with MLflow + DVC, serve features with Feast, detect data/model drift with Evidently AI, and automate retraining triggers.",
  topics: ["mlflow", "dvc", "feast", "evidently-ai", "model-drift", "data-drift", "retraining-triggers"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Map the three MLOps maturity levels and identify what automation is missing at each level",
    "Use MLflow to track experiments (metrics, parameters, artifacts) and manage a model registry with Staging/Production stages",
    "Version datasets and ML pipelines with DVC, connect remote storage (GCS/S3), and reproduce pipeline runs with dvc repro",
    "Define entities, feature views, and online/offline stores in Feast and retrieve features for both training and serving",
    "Generate data drift reports with Evidently AI using DataDriftPreset and interpret column-level drift scores",
    "Understand PSI-based model drift, concept drift types, and implement the three patterns of retraining triggers"
  ],

  theory: `<h3>MLOps Maturity Levels</h3>
<p>Google's MLOps whitepaper defines three maturity levels. Most organisations operate at Level 0 and believe they are at Level 1.</p>

<table class="comparison-table">
  <tr><th>Level</th><th>Characteristics</th><th>Pain Points</th></tr>
  <tr><td><strong>Level 0 — Manual</strong></td><td>Data scientists train models in notebooks, deploy by copying files manually, no experiment tracking</td><td>Models are not reproducible; no one knows which model is in production or how it was trained</td></tr>
  <tr><td><strong>Level 1 — Pipeline Automation</strong></td><td>Automated ML pipeline: data → train → evaluate → push. Experiment tracking with MLflow. Feature store for consistency between training and serving</td><td>Pipeline is triggered manually. No automated retraining when drift is detected</td></tr>
  <tr><td><strong>Level 2 — CI/CD for ML</strong></td><td>Automated pipeline triggers on new data, drift alerts, or schedule. Model registry with governance. Shadow deployments and A/B testing infrastructure</td><td>High engineering investment; requires platform team</td></tr>
</table>

<h3>MLflow: Experiment Tracking and Model Registry</h3>
<p>MLflow has four components: Tracking (log runs), Projects (package code), Models (serve models), and Registry (version models). The tracking server stores run metadata to a backend store (SQLite/PostgreSQL) and artifacts to an artifact store (local FS/S3/GCS).</p>

<pre><code class="language-python">import mlflow
import mlflow.sklearn
from sklearn.ensemble import RandomForestClassifier
from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, f1_score

# Point to your MLflow tracking server
mlflow.set_tracking_uri("http://localhost:5000")
mlflow.set_experiment("wine-classification")

X, y = load_wine(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Start a run — everything inside is tracked
with mlflow.start_run(run_name="rf-n100") as run:
    # Log hyperparameters
    params = {"n_estimators": 100, "max_depth": 5, "min_samples_leaf": 2}
    mlflow.log_params(params)

    clf = RandomForestClassifier(**params, random_state=42)
    clf.fit(X_train, y_train)
    preds = clf.predict(X_test)

    # Log evaluation metrics
    mlflow.log_metric("accuracy", accuracy_score(y_test, preds))
    mlflow.log_metric("f1_macro", f1_score(y_test, preds, average="macro"))

    # Log the model with an input signature for type validation at serving time
    signature = mlflow.models.infer_signature(X_train, clf.predict(X_train))
    mlflow.sklearn.log_model(clf, "model", signature=signature)

    print(f"Run ID: {run.info.run_id}")

# ── Model Registry: promote the best run to Staging ────────────
from mlflow.tracking import MlflowClient

client = MlflowClient()

# Register the model (creates version 1 in registry)
model_uri = f"runs:/{run.info.run_id}/model"
mv = mlflow.register_model(model_uri, "WineClassifier")

# Transition to Staging after review
client.transition_model_version_stage(
    name="WineClassifier",
    version=mv.version,
    stage="Staging",
    archive_existing_versions=False
)

# After integration tests pass, promote to Production
client.transition_model_version_stage(
    name="WineClassifier",
    version=mv.version,
    stage="Production",
    archive_existing_versions=True   # Archives previous Production version
)

# Load from registry in serving code
prod_model = mlflow.sklearn.load_model("models:/WineClassifier/Production")</code></pre>

<h3>DVC: Data Version Control</h3>
<p>Git tracks code; DVC tracks data and models. DVC stores a small <code>.dvc</code> pointer file in Git (containing the MD5 hash, size, and remote path) while the actual data lives in remote storage. The key mental model: <strong>DVC is to data what Git LFS is to large files, but designed specifically for ML pipelines</strong>.</p>

<pre><code class="language-bash"># Initialise DVC in a git repo
git init && dvc init

# Configure GCS remote storage
dvc remote add -d gcs-remote gs://my-ml-bucket/dvc-cache
dvc remote modify gcs-remote credentialpath /path/to/service-account.json

# Track a dataset — creates data/raw/wine.csv.dvc and .gitignore
dvc add data/raw/wine.csv
git add data/raw/wine.csv.dvc data/raw/.gitignore
git commit -m "Add wine dataset v1"
dvc push   # Uploads to GCS</code></pre>

<pre><code class="language-yaml"># dvc.yaml — defines the ML pipeline as a DAG
stages:
  prepare:
    cmd: python src/prepare.py data/raw/wine.csv data/prepared/
    deps:
      - src/prepare.py
      - data/raw/wine.csv
    outs:
      - data/prepared/train.pkl
      - data/prepared/test.pkl

  train:
    cmd: python src/train.py
    deps:
      - src/train.py
      - data/prepared/train.pkl
    params:
      - params.yaml:
          - model.n_estimators
          - model.max_depth
    outs:
      - models/model.pkl
    metrics:
      - metrics/scores.json:
          cache: false

  evaluate:
    cmd: python src/evaluate.py
    deps:
      - src/evaluate.py
      - models/model.pkl
      - data/prepared/test.pkl
    metrics:
      - metrics/scores.json:
          cache: false</code></pre>

<pre><code class="language-bash"># Reproduce the pipeline (only re-runs changed stages)
dvc repro

# Visualise the DAG
dvc dag

# Compare metrics between git commits/branches
dvc metrics diff main feature/new-features

# Checkout a previous dataset version
git checkout v1.0  # Checkout the .dvc pointer file
dvc checkout       # Pull the actual data matching that pointer</code></pre>

<h3>Feast: Feature Store Architecture</h3>
<p>A feature store solves the <em>training-serving skew</em> problem: if training uses one feature computation (Python/Pandas) and serving uses another (Java/SQL), predictions degrade silently. Feast computes features once and serves them from both an offline store (for training) and an online store (for low-latency serving).</p>

<pre><code class="language-python"># feature_store/feature_repo.py
from datetime import timedelta
from feast import Entity, FeatureView, Field, FileSource
from feast.types import Float32, Int64

# 1. Define the entity (the "join key" for features)
driver = Entity(name="driver_id", join_keys=["driver_id"])

# 2. Define the data source (Parquet file for offline; Redis for online)
driver_stats_source = FileSource(
    name="driver_stats_source",
    path="data/driver_stats.parquet",
    timestamp_field="event_timestamp",
    created_timestamp_column="created",
)

# 3. Define what features belong to this entity
driver_stats_fv = FeatureView(
    name="driver_hourly_stats",
    entities=[driver],
    ttl=timedelta(hours=24),     # Features expire after 24h in online store
    schema=[
        Field(name="conv_rate", dtype=Float32),
        Field(name="acc_rate", dtype=Float32),
        Field(name="avg_daily_trips", dtype=Int64),
    ],
    source=driver_stats_source,
    tags={"team": "data-science", "model": "eta-prediction"},
)

# ── Materialise features to online store ─────────────────────────
# feast materialize-incremental $(date -u +"%Y-%m-%dT%H:%M:%S")

# ── Retrieve features for TRAINING (offline — point-in-time correct) ──
from feast import FeatureStore
import pandas as pd

store = FeatureStore(repo_path="feature_store/")

entity_df = pd.DataFrame({
    "driver_id": [1001, 1002, 1003],
    "event_timestamp": pd.to_datetime(["2024-01-15", "2024-01-15", "2024-01-14"]),
    "label": [1, 0, 1]
})

training_df = store.get_historical_features(
    entity_df=entity_df,
    features=["driver_hourly_stats:conv_rate", "driver_hourly_stats:acc_rate"]
).to_df()

# ── Retrieve features for SERVING (online — microsecond latency) ──
online_features = store.get_online_features(
    features=["driver_hourly_stats:conv_rate", "driver_hourly_stats:acc_rate"],
    entity_rows=[{"driver_id": 1001}]
).to_dict()</code></pre>

<h3>Data Drift Detection with Evidently AI</h3>
<p>Data drift occurs when the statistical distribution of model inputs in production diverges from the training distribution. Evidently AI computes per-column drift scores using statistical tests appropriate to the feature type: Wasserstein distance for numerical features, Jensen-Shannon divergence for categorical features.</p>

<pre><code class="language-python">import pandas as pd
from evidently.report import Report
from evidently.metric_preset import DataDriftPreset, DataQualityPreset
from evidently.metrics import ColumnDriftMetric

# Load reference (training) and current (production) datasets
reference_data = pd.read_parquet("data/training_baseline.parquet")
current_data = pd.read_parquet("data/production_week_5.parquet")

# ── Full Data Drift Report ────────────────────────────────────────
report = Report(metrics=[
    DataDriftPreset(),          # Tests every column for drift
    DataQualityPreset(),        # Nulls, ranges, unique value counts
    ColumnDriftMetric(column_name="conv_rate"),   # Per-column deep dive
])

report.run(reference_data=reference_data, current_data=current_data)

# Save HTML report for stakeholders
report.save_html("drift_report.html")

# Extract results programmatically for alerting
result = report.as_dict()
drift_summary = result["metrics"][0]["result"]
print(f"Columns with drift: {drift_summary['number_of_drifted_columns']}")
print(f"Dataset drift detected: {drift_summary['dataset_drift']}")

# ── Trigger retraining if drift exceeds threshold ─────────────────
DRIFT_THRESHOLD = 0.3   # Fraction of columns allowed to drift

drifted_fraction = (
    drift_summary["number_of_drifted_columns"] /
    drift_summary["number_of_columns"]
)

if drifted_fraction > DRIFT_THRESHOLD:
    # In production, this would post to a webhook or create a GitHub issue
    print(f"ALERT: {drifted_fraction:.0%} of columns drifted. Triggering retraining.")
    # requests.post(RETRAINING_WEBHOOK_URL, json={"reason": "data_drift"})</code></pre>

<h3>Model Drift: PSI and Concept Drift</h3>
<p><strong>Population Stability Index (PSI)</strong> measures how much a model's output distribution (prediction scores) has shifted compared to the training period. PSI &lt; 0.1 = stable; 0.1–0.2 = minor drift, monitor closely; PSI &gt; 0.2 = significant drift, retrain.</p>
<p>There are three types of concept drift: <em>Sudden drift</em> (abrupt distribution shift, e.g., COVID-19 changing purchase behaviour overnight), <em>Gradual drift</em> (slow seasonal changes), and <em>Recurring drift</em> (e.g., holiday shopping patterns that repeat annually).</p>

<h3>Retraining Trigger Patterns</h3>
<ul>
  <li><strong>Scheduled:</strong> Retrain every Monday at 2am. Simple, predictable, but may retrain when unnecessary or miss urgent drift.</li>
  <li><strong>Threshold-based:</strong> When Evidently reports PSI &gt; 0.2 or accuracy &lt; 0.80 on labelled production data, fire the retraining pipeline. Requires a ground truth feedback loop.</li>
  <li><strong>Event-based:</strong> An external event (product launch, market shock) fires a webhook that triggers immediate retraining. Requires business process integration.</li>
</ul>`,

  exercises: [
    {
      title: "Track 3 Optimizer Experiments in MLflow",
      description: "Train a simple neural network on MNIST using PyTorch with three different optimizers: SGD (lr=0.01), Adam (lr=0.001), and AdaGrad (lr=0.01). Log each as a separate MLflow run in an experiment named 'mnist-optimizer-comparison'. Log: the optimizer name as a param, accuracy and loss as metrics per epoch, and the final model as an artifact. Then use the MLflow UI to compare the learning curves.",
      hint: "Use mlflow.pytorch.autolog() to automatically log all metrics, params, and the model — it hooks into PyTorch training loops. Start the UI with: mlflow ui --port 5000. Compare runs via the 'Chart' tab in the experiment view."
    },
    {
      title: "Build a DVC Pipeline with Two Stages",
      description: "Create a DVC pipeline with two stages using dvc.yaml: (1) 'preprocess' that reads data/raw/iris.csv and writes data/processed/train.pkl + data/processed/test.pkl; (2) 'train' that reads data/processed/train.pkl and writes models/clf.pkl + metrics/scores.json. Run dvc repro and verify that changing a parameter in params.yaml causes only the affected downstream stages to re-run.",
      hint: "Run dvc dag to visualise the pipeline graph. Use dvc status to see which stages are stale. DVC uses MD5 hashes of all deps and params to determine staleness — not file modification times."
    },
    {
      title: "Generate an Evidently Drift Report",
      description: "Create two synthetic Pandas DataFrames: a 'reference' DataFrame (1000 rows) with features drawn from N(0,1), and a 'current' DataFrame (1000 rows) where one feature is drawn from N(1.5, 1) and another from a Uniform distribution instead of Normal. Run Evidently's DataDriftPreset and save the HTML report. Identify which features drifted and what statistical test was used for each.",
      hint: "Install: pip install evidently. The DataDriftPreset automatically selects the test: Kolmogorov-Smirnov for numerical features with > 1000 rows, chi-squared for categorical. Inspect report.as_dict()['metrics'][0]['result']['drift_by_columns'] for per-column details."
    }
  ],

  resources: [
    { title: "MLflow Official Documentation", url: "https://mlflow.org/docs/latest/index.html", type: "official" },
    { title: "DVC Documentation — Get Started", url: "https://dvc.org/doc/start", type: "official" },
    { title: "Feast Feature Store Documentation", url: "https://docs.feast.dev/", type: "official" },
    { title: "Evidently AI Documentation", url: "https://docs.evidentlyai.com/", type: "official" },
    { title: "Google MLOps Whitepaper: Practitioners Guide", url: "https://cloud.google.com/resources/mlops-whitepaper", type: "article" },
    { title: "Made With ML — MLOps Course", url: "https://madewithml.com/", type: "course" },
    { title: "MLflow Model Registry — Workflow Guide", url: "https://mlflow.org/docs/latest/model-registry.html", type: "official" },
    { title: "Evidently AI — Get Started Tutorial", url: "https://docs.evidentlyai.com/get-started/tutorial", type: "official" },
    { title: "Feast — Quickstart Guide", url: "https://docs.feast.dev/getting-started/quickstart", type: "official" },
    { title: "DVC — Data Pipelines Get Started", url: "https://dvc.org/doc/start/data-pipelines", type: "official" }
  ],

  quiz: [
    {
      question: "In MLflow's model registry, what does transitioning a model version to the 'Archived' stage signify?",
      options: [
        "The model is deleted from the artifact store to free storage space",
        "The model is no longer active (not in Production or Staging) but is preserved for historical reference and rollback",
        "The model is being retrained and will return to Staging after training completes",
        "The model is deployed to a read-only shadow environment for A/B testing"
      ],
      answer: 1,
      explanation: "Archived means the model version is retired from active use but still exists in the artifact store. It is never deleted automatically. When archive_existing_versions=True is passed during a stage transition, all previous versions in that stage are moved to Archived. This preserves the full lineage of which models were in Production and when."
    },
    {
      question: "Why is DVC preferred over Git LFS for tracking ML datasets?",
      options: [
        "DVC is faster than Git LFS because it uses a different network protocol",
        "DVC supports more storage backends and, critically, defines ML pipelines as reproducible DAGs with dvc.yaml, enabling dvc repro to re-run only changed stages",
        "DVC encrypts data while Git LFS stores data in plaintext",
        "DVC allows datasets larger than 5GB while Git LFS has a hard 5GB limit"
      ],
      answer: 1,
      explanation: "While DVC and Git LFS both store large files in remote storage with small pointer files in Git, DVC's key differentiator is dvc.yaml: it defines the entire ML pipeline as a DAG where each stage declares its inputs (deps), outputs (outs), params, and metrics. dvc repro then rebuilds only the stages whose inputs have changed, making experiments reproducible and efficient."
    },
    {
      question: "What is the primary difference between Feast's offline store and online store?",
      options: [
        "The offline store is for historical data older than 30 days; the online store holds recent data",
        "The offline store is read-only; the online store supports writes from the feature pipeline",
        "The offline store is a data warehouse (BigQuery/Parquet) optimised for large-scale historical feature retrieval for training; the online store (Redis/DynamoDB) is optimised for millisecond-latency lookups during model serving",
        "The offline store holds raw features; the online store holds post-processed, model-ready features"
      ],
      answer: 2,
      explanation: "The offline store (typically BigQuery, Snowflake, or Parquet files) handles point-in-time correct historical feature retrieval — scanning millions of rows to construct training datasets. This can take seconds to minutes. The online store (Redis, DynamoDB, Cassandra) holds the latest feature value per entity and returns it in <10ms for real-time serving. feast materialize copies features from offline to online."
    },
    {
      question: "Which type of concept drift describes a model's performance degrading gradually over several months as customer purchasing behaviour slowly shifts with economic conditions?",
      options: [
        "Sudden drift",
        "Gradual drift",
        "Recurring drift",
        "Covariate shift"
      ],
      answer: 1,
      explanation: "Gradual drift (also called incremental drift) describes a slow, continuous change in the underlying data distribution. Economic shifts, demographic changes, and evolving user preferences typically manifest as gradual drift. Covariate shift specifically refers to P(X) changing while P(Y|X) remains constant — inputs change but the relationship between inputs and outputs does not. Sudden drift is abrupt (e.g., COVID-19 lockdown effect on demand models)."
    }
  ]
};
