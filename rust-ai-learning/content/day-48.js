// ═══════════════════════════════════════════════════════════════
// DAY 48 — PROJECT 20: End-to-End MLOps Pipeline with MLflow + DVC + Evidently
// Phase 4, Week 10 | Wednesday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 48, phase: 4, week: 10,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 20: End-to-End MLOps Pipeline with MLflow + DVC + Evidently",
  shortTitle: "MLOps Pipeline",
  description: "Implement a complete MLOps pipeline: DVC data versioning, MLflow experiment tracking and model registry, automated drift monitoring with Evidently, and webhook-triggered retraining.",
  topics: ["experiment-tracking", "model-versioning", "data-versioning", "drift-monitoring", "model-stage-transitions", "webhook-retraining"],
  estimatedTime: "5 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Design and implement a full MLOps loop architecture connecting data versioning, experiment tracking, and drift monitoring",
    "Build a DVC pipeline with four reproducible stages tracked in Git: prepare, featurize, train, evaluate",
    "Use MLflow autolog() for scikit-learn and add custom metrics for domain-specific performance indicators",
    "Implement model stage transitions (None → Staging → Production) using MlflowClient with automated promotion gates",
    "Set up an Evidently monitoring workflow comparing reference and current datasets with a custom drift threshold",
    "Wire a GitHub Actions webhook to trigger pipeline retraining when drift alerts exceed the configured threshold"
  ],

  theory: `<h3>The MLOps Feedback Loop Architecture</h3>
<p>A production MLOps system is not a one-way pipeline — it is a closed loop where monitoring results feed back into training. The architecture below shows how the tools connect:</p>

<pre><code class="language-bash">┌─────────────────────────────────────────────────────────────┐
│                    MLOps Feedback Loop                       │
│                                                             │
│  Raw Data ──► DVC (version) ──► dvc repro ──► model.pkl    │
│      │                              │              │        │
│      │                         MLflow Tracking     │        │
│      │                         (experiments)       │        │
│      │                              │              │        │
│      │                    MlflowClient promotes    │        │
│      │                    to Production registry   │        │
│      │                              │              ▼        │
│  New Data                    FastAPI /predict   Serving     │
│      │                              │              │        │
│      ▼                              ▼              │        │
│  Evidently ◄──── production logs ◄──────────────┘         │
│  (drift check)                                             │
│      │                                                     │
│      │ drift > threshold                                   │
│      ▼                                                     │
│  GitHub webhook ──► retrigger dvc repro ──► new model.pkl  │
└─────────────────────────────────────────────────────────────┘</code></pre>

<h3>DVC Pipeline YAML with Four Stages</h3>
<p>The pipeline is defined in <code>dvc.yaml</code>. DVC builds a DAG from the <code>deps</code> and <code>outs</code> declarations and re-runs only stages whose upstream dependencies have changed. Hyperparameters in <code>params.yaml</code> are tracked as first-class dependencies — changing a hyperparameter marks the train stage as stale.</p>

<pre><code class="language-yaml"># dvc.yaml
stages:
  prepare:
    cmd: python src/prepare.py
    deps:
      - src/prepare.py
      - data/raw/iris.csv
    outs:
      - data/prepared/iris_clean.csv

  featurize:
    cmd: python src/featurize.py
    deps:
      - src/featurize.py
      - data/prepared/iris_clean.csv
    params:
      - params.yaml:
          - featurize.test_size
          - featurize.random_state
    outs:
      - data/features/train.pkl
      - data/features/test.pkl

  train:
    cmd: python src/train.py
    deps:
      - src/train.py
      - data/features/train.pkl
    params:
      - params.yaml:
          - model.n_estimators
          - model.max_depth
          - model.min_samples_leaf
    outs:
      - models/clf.pkl
    metrics:
      - metrics/train_metrics.json:
          cache: false

  evaluate:
    cmd: python src/evaluate.py
    deps:
      - src/evaluate.py
      - models/clf.pkl
      - data/features/test.pkl
    metrics:
      - metrics/eval_metrics.json:
          cache: false
    plots:
      - plots/confusion_matrix.csv:
          cache: false
          x: actual
          y: predicted</code></pre>

<pre><code class="language-yaml"># params.yaml — tracked by DVC, also readable by Python scripts
featurize:
  test_size: 0.2
  random_state: 42

model:
  n_estimators: 100
  max_depth: 5
  min_samples_leaf: 2</code></pre>

<h3>MLflow autolog() and Custom Metrics</h3>
<p>MLflow's <code>autolog()</code> for scikit-learn automatically captures: all parameters passed to the estimator's constructor, training metrics (training accuracy for classifiers), the fitted model as an artifact, and a feature importance plot. Custom metrics supplement autolog for domain-specific KPIs.</p>

<pre><code class="language-python"># src/train.py
import mlflow
import mlflow.sklearn
import pickle, json, time
import numpy as np
from pathlib import Path
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score, classification_report

# Enable autolog before instantiating the estimator
mlflow.sklearn.autolog(
    log_input_examples=True,
    log_model_signatures=True,
    log_models=True,
    silent=True
)

mlflow.set_tracking_uri("http://localhost:5000")
mlflow.set_experiment("iris-classification")

import yaml
params = yaml.safe_load(open("params.yaml"))["model"]

with open("data/features/train.pkl", "rb") as f:
    X_train, y_train = pickle.load(f)

with mlflow.start_run(run_name=f"rf-n{params['n_estimators']}-d{params['max_depth']}"):
    # autolog captures all RandomForestClassifier constructor params
    clf = RandomForestClassifier(**params, random_state=42)
    clf.fit(X_train, y_train)

    # ── Custom metric: inference latency ───────────────────────────
    sample = X_train[:1]
    latencies = []
    for _ in range(100):
        t0 = time.perf_counter()
        clf.predict(sample)
        latencies.append((time.perf_counter() - t0) * 1000)

    mlflow.log_metric("p50_latency_ms", float(np.percentile(latencies, 50)))
    mlflow.log_metric("p95_latency_ms", float(np.percentile(latencies, 95)))
    mlflow.log_metric("p99_latency_ms", float(np.percentile(latencies, 99)))

    # ── Save model for DVC to track ────────────────────────────────
    Path("models").mkdir(exist_ok=True)
    with open("models/clf.pkl", "wb") as f:
        pickle.dump(clf, f)

    # ── Write DVC metrics ─────────────────────────────────────────
    train_acc = clf.score(X_train, y_train)
    Path("metrics").mkdir(exist_ok=True)
    json.dump({"train_accuracy": train_acc, "n_estimators": params["n_estimators"]},
              open("metrics/train_metrics.json", "w"))</code></pre>

<h3>Model Stage Transitions via MlflowClient</h3>
<p>Automated promotion should enforce a policy: only transition to Production if the model on the held-out test set beats the current Production model AND all model validation gates pass. Below is the promotion script that implements this policy:</p>

<pre><code class="language-python"># scripts/promote.py
import pickle, mlflow
from mlflow.tracking import MlflowClient
from sklearn.metrics import accuracy_score

client = MlflowClient(tracking_uri="http://localhost:5000")
MODEL_NAME = "IrisClassifier"
ACCURACY_THRESHOLD = 0.92

with open("data/features/test.pkl", "rb") as f:
    X_test, y_test = pickle.load(f)

# ── Get the latest model in Staging ────────────────────────────
staging_versions = client.get_latest_versions(MODEL_NAME, stages=["Staging"])
if not staging_versions:
    raise RuntimeError("No model in Staging. Run training first.")

staging_mv = staging_versions[0]
staging_model = mlflow.sklearn.load_model(
    f"models:/{MODEL_NAME}/Staging"
)
staging_acc = accuracy_score(y_test, staging_model.predict(X_test))
print(f"Staging model v{staging_mv.version} accuracy: {staging_acc:.4f}")

# ── Get current Production model if it exists ──────────────────
prod_versions = client.get_latest_versions(MODEL_NAME, stages=["Production"])
if prod_versions:
    prod_model = mlflow.sklearn.load_model(f"models:/{MODEL_NAME}/Production")
    prod_acc = accuracy_score(y_test, prod_model.predict(X_test))
    print(f"Production model v{prod_versions[0].version} accuracy: {prod_acc:.4f}")
else:
    prod_acc = 0.0

# ── Promotion gate: accuracy > threshold AND beats current prod ─
if staging_acc >= ACCURACY_THRESHOLD and staging_acc > prod_acc:
    client.transition_model_version_stage(
        name=MODEL_NAME,
        version=staging_mv.version,
        stage="Production",
        archive_existing_versions=True
    )
    client.set_model_version_tag(MODEL_NAME, staging_mv.version, "promoted_by", "automated-gate")
    print(f"Promoted v{staging_mv.version} to Production (acc={staging_acc:.4f})")
else:
    print(f"Promotion BLOCKED: staging_acc={staging_acc:.4f} (threshold={ACCURACY_THRESHOLD})"
          f", prod_acc={prod_acc:.4f}")</code></pre>

<h3>Evidently Drift Monitoring Workflow</h3>
<p>The monitoring workflow uses a "reference window" (training data snapshot) and a "current window" (a rolling 7-day production data window). The comparison is run on a schedule and writes alerts to a webhook if drift exceeds the threshold.</p>

<pre><code class="language-python"># scripts/monitor.py — Run on schedule or via cron
import pandas as pd, requests
from evidently.report import Report
from evidently.metric_preset import DataDriftPreset
from evidently.metrics import DatasetDriftMetric

reference = pd.read_parquet("data/monitoring/reference_week1.parquet")
current   = pd.read_parquet("data/monitoring/current_week2.parquet")

report = Report(metrics=[
    DatasetDriftMetric(),
    DataDriftPreset(num_stattest="ks", cat_stattest="chi2"),
])
report.run(reference_data=reference, current_data=current)
report.save_html("evidently_report.html")

result = report.as_dict()
dataset_drift = result["metrics"][0]["result"]
drift_detected = dataset_drift["dataset_drift"]
drifted_cols   = dataset_drift["number_of_drifted_columns"]
total_cols     = dataset_drift["number_of_columns"]

print(f"Drift detected: {drift_detected} | {drifted_cols}/{total_cols} columns drifted")

# ── Trigger retraining via GitHub Actions webhook ──────────────
if drift_detected:
    GH_PAT = os.environ["GITHUB_PAT"]
    response = requests.post(
        "https://api.github.com/repos/myorg/ml-repo/actions/workflows/retrain.yml/dispatches",
        headers={"Authorization": f"Bearer {GH_PAT}", "Accept": "application/vnd.github+json"},
        json={"ref": "main", "inputs": {"reason": "data_drift", "drifted_columns": str(drifted_cols)}}
    )
    print(f"Retraining webhook response: {response.status_code}")</code></pre>

<h3>Makefile: The MLOps Entrypoint</h3>
<pre><code class="language-makefile"># Makefile
.PHONY: setup data train evaluate monitor promote clean

setup:
	pip install -r requirements.txt
	dvc pull
	mlflow server --host 0.0.0.0 --port 5000 --backend-store-uri sqlite:///mlruns.db &

data:
	dvc repro prepare featurize

train:
	dvc repro train
	python scripts/register_model.py   # Register run in MLflow registry as Staging

evaluate:
	dvc repro evaluate
	dvc metrics show

monitor:
	python scripts/monitor.py          # Run Evidently drift check

promote:
	python scripts/promote.py          # Gate-based promotion to Production

all: data train evaluate monitor promote

clean:
	dvc gc -w    # Remove cache files not referenced by current workspace</code></pre>`,

  project: {
    icon: "🔁",
    num: 20,
    title: "End-to-End MLOps Pipeline with MLflow + DVC + Evidently",
    requirements: [
      "DVC pipeline with 4 stages (prepare, featurize, train, evaluate) using dvc.yaml, all tracked in Git",
      "MLflow tracking server (local, SQLite backend) with at least 5 logged experiment runs across different hyperparameters",
      "Model registry: IrisClassifier transitions through None → Staging → Production via MlflowClient with accuracy gate",
      "Evidently drift report comparing synthetic Week 1 vs Week 2 datasets with at least one deliberately drifted column",
      "Promotion gate: script that only promotes Staging to Production if accuracy ≥ 0.92 AND beats current Production accuracy",
      "Makefile with targets: make train, make evaluate, make monitor, make promote, make all"
    ],
    deliverables: [
      "dvc.yaml — 4-stage pipeline definition with deps, outs, params, and metrics",
      "params.yaml — hyperparameter file tracked by DVC and readable by train script",
      "src/ — Python scripts for each pipeline stage (prepare.py, featurize.py, train.py, evaluate.py)",
      "scripts/promote.py — automated gate-based model promotion to Production",
      "scripts/monitor.py — Evidently drift check with webhook trigger",
      "evidently_report.html — HTML drift report comparing reference vs current datasets",
      "Makefile — all MLOps workflow targets",
      "metrics/eval_metrics.json — final evaluation metrics tracked by DVC"
    ],
    steps: [
      "Bootstrap the project: git init, dvc init, create directory structure (src/, data/raw/, models/, metrics/)",
      "Add the Iris CSV dataset via dvc add and configure a local DVC remote: dvc remote add -d local /tmp/dvc-storage",
      "Write all four src/ stage scripts (prepare.py, featurize.py, train.py, evaluate.py) with MLflow tracking in train.py",
      "Define dvc.yaml with all four stages, their deps/outs/params/metrics, and run dvc repro to verify the pipeline",
      "Start the MLflow server (mlflow server --port 5000) and run 5 experiments with varying n_estimators and max_depth",
      "Write scripts/register_model.py to register the best run in the MLflow registry and transition it to Staging",
      "Write scripts/promote.py with the accuracy gate and run make promote to transition to Production",
      "Generate synthetic Week 1 and Week 2 dataframes, run scripts/monitor.py, and open evidently_report.html to verify the drift report"
    ]
  },

  exercises: [
    {
      title: "Custom Inference Latency Metric in MLflow",
      description: "Modify src/train.py to measure the median and 95th-percentile inference latency (in milliseconds) by timing 1000 calls to clf.predict() on a single sample. Log these as custom MLflow metrics named p50_latency_ms and p95_latency_ms. Add a check in scripts/promote.py that blocks promotion if p95_latency_ms > 50.0, even if accuracy is above threshold.",
      hint: "Use time.perf_counter() before and after clf.predict() and collect latencies in a list. Use np.percentile(latencies, 95) for P95. In scripts/promote.py, retrieve the latency metric from the run: client.get_run(staging_mv.run_id).data.metrics['p95_latency_ms']"
    },
    {
      title: "Hyperparameter Comparison with DVC params.yaml",
      description: "Add a new section to params.yaml called 'experiment' with a field 'optimizer' (even though this is sklearn, simulate it with a different random_state). Run dvc exp run --set-param model.n_estimators=50 and again with n_estimators=200. Use dvc metrics diff and dvc params diff to compare the two experiments in the terminal.",
      hint: "DVC experiments (dvc exp run) are a higher-level abstraction than dvc repro — they snapshot the entire workspace state as a Git stash. Use dvc exp show --md to display a markdown table of all experiments with their params and metrics."
    },
    {
      title: "Evidently Drift Check as GitHub Actions Cron Job",
      description: "Create .github/workflows/drift-monitor.yml that runs on a cron schedule (every Monday at 6am UTC). The job should: install dependencies, run scripts/monitor.py, upload evidently_report.html as a GitHub Actions artifact, and post a summary comment to the most recent open pull request if drift is detected.",
      hint: "Use on: schedule: cron: '0 6 * * 1'. Upload the HTML report with actions/upload-artifact. Use the gh CLI (gh pr comment --body) to post drift alerts. Set GITHUB_PAT as a repository secret. Use if: always() on the artifact upload step so the report is saved even when drift triggers a non-zero exit."
    }
  ],

  resources: [
    { title: "MLflow Tracking — Quickstart Tutorial", url: "https://mlflow.org/docs/latest/getting-started/intro-quickstart/index.html", type: "official" },
    { title: "DVC User Guide — Pipelines", url: "https://dvc.org/doc/user-guide/pipelines/defining-pipelines", type: "official" },
    { title: "Evidently AI — Getting Started", url: "https://docs.evidentlyai.com/get-started/tutorial", type: "official" },
    { title: "Chip Huyen Blog — Real-time Machine Learning Challenges", url: "https://huyenchip.com/2022/01/02/real-time-machine-learning-challenges-and-solutions.html", type: "article" },
    { title: "neptune.ai MLOps Guide", url: "https://neptune.ai/blog/mlops", type: "article" },
    { title: "Weights & Biases — A Guide to MLOps", url: "https://wandb.ai/site/solutions/mlops", type: "course" },
    { title: "MLflow Model Registry — Workflow Guide", url: "https://mlflow.org/docs/latest/model-registry.html", type: "official" },
    { title: "DVC Documentation — Get Started", url: "https://dvc.org/doc/start", type: "official" },
    { title: "Continuous Delivery for Machine Learning (CD4ML)", url: "https://martinfowler.com/articles/cd4ml.html", type: "article" },
    { title: "Great Expectations Documentation", url: "https://docs.greatexpectations.io/docs/", type: "official" }
  ],

  quiz: [
    {
      question: "You run dvc repro and DVC says 'Stage train is cached, skipping'. What does this mean and when is it incorrect behaviour?",
      options: [
        "The stage output (models/clf.pkl) already exists on disk, so DVC skips running it regardless of whether inputs changed",
        "DVC computed the MD5 hashes of all deps and params declared for the train stage and found them identical to a previous run, so it restores the cached output without re-running",
        "DVC found a running MLflow experiment with the same run name and assumes training is already in progress",
        "The stage was manually marked as skipped with dvc stage skip in a previous run"
      ],
      answer: 1,
      explanation: "DVC uses content-addressed caching: it hashes every file listed in deps and every value in params. If the combined hash matches a previous run, DVC restores the cached outs instead of re-running. This is only incorrect if you have side effects that DVC cannot detect (e.g., the train script reads from a database not listed as a dep). The fix: declare all inputs as deps in dvc.yaml."
    },
    {
      question: "What happens to an existing Production model version when you call client.transition_model_version_stage(name, version, stage='Production', archive_existing_versions=True)?",
      options: [
        "The existing Production version is deleted from the MLflow artifact store",
        "The existing Production version is demoted to Staging for further evaluation",
        "The existing Production version is transitioned to the Archived stage, making the new version the sole Production model",
        "The existing Production version remains in Production, creating two simultaneous Production versions"
      ],
      answer: 2,
      explanation: "archive_existing_versions=True atomically moves all current Production versions to Archived before promoting the new version. The Archived stage preserves the model and all its metadata — it is never deleted. This allows instant rollback: transition the archived version back to Production. Without this flag, multiple versions could be in Production simultaneously."
    },
    {
      question: "In an Evidently drift report, what is the 'reference dataset' and why does its choice matter?",
      options: [
        "The reference dataset is the most recent production data; it acts as a benchmark for future batches",
        "The reference dataset is the data used to train the model; it represents the distribution the model was optimised for — any deviation in production data is measured against this baseline",
        "The reference dataset is a synthetic dataset generated by the data science team to represent ideal input distributions",
        "The reference dataset is the holdout test set used during model validation"
      ],
      answer: 1,
      explanation: "The reference dataset should be the training data (or a representative sample of it) because it captures the distribution P(X) that the model was trained on. Drift is defined as P_current(X) diverging from P_reference(X). If you choose a recent production window as reference, you lose the ability to detect gradual drift — each window looks similar to the previous one, masking long-term distribution shift."
    },
    {
      question: "Which of the following is a threshold-based retraining trigger?",
      options: [
        "Retraining every Sunday at midnight regardless of model performance",
        "Retraining when a human data scientist manually decides the model needs updating",
        "Retraining when Evidently reports that more than 30% of feature columns have drifted, as measured by a weekly automated monitoring job",
        "Retraining immediately after every new data record is ingested (online learning)"
      ],
      answer: 2,
      explanation: "A threshold-based trigger fires when a quantitative metric crosses a defined threshold — in this case, the percentage of drifted columns exceeding 30%. It is automated (no human decision required) and data-driven (tied to a measurable signal). Option A is schedule-based. Option B is manual (Level 0 MLOps). Option D is online learning, which is a fundamentally different architecture from batch retraining."
    }
  ]
};
