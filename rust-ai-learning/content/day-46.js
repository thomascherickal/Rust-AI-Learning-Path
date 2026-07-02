// ═══════════════════════════════════════════════════════════════
// DAY 46 — PROJECT 19: Full CI/CD Pipeline for ML — GitHub Actions + Docker + Cloud
// Phase 4, Week 10 | Monday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 46, phase: 4, week: 10,
  weekday: "Monday",
  type: "project",
  title: "PROJECT 19: Full CI/CD Pipeline for ML — GitHub Actions + Docker + Cloud",
  shortTitle: "ML CI/CD Pipeline",
  description: "Build an end-to-end CI/CD pipeline for ML: automated test suite, Docker multi-stage build, model validation gate, push to Artifact Registry, and deploy to Cloud Run.",
  topics: ["github-actions", "docker-build", "pytest", "model-testing", "artifact-registry", "cloud-deploy"],
  estimatedTime: "5 hours",
  difficulty: "advanced",
  techPills: ["docker", "python", "gcp"],

  objectives: [
    "Understand the unique challenges of CI/CD for ML: data versioning, model validation gates, and the ML test pyramid",
    "Write a complete multi-stage GitHub Actions workflow covering lint, test, build, model-validate, push, and deploy",
    "Build an optimised multi-stage Dockerfile for a FastAPI ML service that separates build and runtime layers",
    "Implement a model accuracy gate that blocks promotion if the model scores below 85% on a held-out test set",
    "Push Docker images to GCP Artifact Registry with git-SHA and semver tags using Workload Identity Federation",
    "Deploy to Cloud Run via the gcloud CLI in GitHub Actions and implement a rollback strategy using revision suffixes"
  ],

  theory: `<h3>Why ML CI/CD Is Harder Than Software CI/CD</h3>
<p>Traditional software CI/CD validates code correctness: unit tests either pass or fail deterministically. ML CI/CD must also validate <em>statistical correctness</em>: does the model generalise? Is inference fast enough? Has the data distribution shifted? This creates a three-dimensional test pyramid unique to ML systems.</p>

<table class="comparison-table">
  <tr><th>Test Layer</th><th>What It Validates</th><th>Tool</th></tr>
  <tr><td>Unit tests</td><td>Feature engineering functions, pre/post-processing logic</td><td>pytest</td></tr>
  <tr><td>Integration tests</td><td>Full inference pipeline end-to-end, API contract</td><td>pytest + httpx</td></tr>
  <tr><td>Model validation gate</td><td>Accuracy ≥ threshold, latency ≤ threshold on held-out set</td><td>pytest + sklearn metrics</td></tr>
  <tr><td>Data validation</td><td>Schema, distribution checks on training data</td><td>Great Expectations / Pandera</td></tr>
</table>

<h3>Complete GitHub Actions Workflow for ML</h3>
<p>The pipeline has five jobs chained with <code>needs:</code> to form a directed acyclic graph. Each job runs in its own container; artifacts (the trained model) are passed between jobs using GitHub's artifact store.</p>

<pre><code class="language-yaml"># .github/workflows/ml-pipeline.yml
name: ML CI/CD Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  PROJECT_ID: my-gcp-project
  REGION: us-central1
  REGISTRY: us-central1-docker.pkg.dev
  IMAGE: us-central1-docker.pkg.dev/my-gcp-project/ml-models/inference-api

jobs:
  lint:
    name: Lint & Format Check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.11" }
      - run: pip install ruff mypy
      - run: ruff check .
      - run: ruff format --check .
      - run: mypy app/ --ignore-missing-imports

  test:
    name: Unit & Integration Tests
    needs: lint
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.11" }
      - run: pip install -r requirements.txt pytest pytest-cov httpx
      - run: pytest tests/ -v --cov=app --cov-report=xml -m "not model_gate"
      - uses: codecov/codecov-action@v4

  train-and-validate:
    name: Train Model & Validation Gate
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.11" }
      - run: pip install -r requirements.txt pytest
      - name: Train model on CI dataset
        run: python scripts/train.py --output model.pkl
      - name: Run model validation gate
        run: pytest tests/test_model.py -v -m model_gate
      - name: Upload trained model artifact
        uses: actions/upload-artifact@v4
        with:
          name: trained-model
          path: model.pkl
          retention-days: 7

  build-and-push:
    name: Build Docker & Push to Artifact Registry
    needs: train-and-validate
    runs-on: ubuntu-latest
    permissions:
      contents: read
      id-token: write   # Required for Workload Identity Federation
    steps:
      - uses: actions/checkout@v4
      - name: Download trained model
        uses: actions/download-artifact@v4
        with: { name: trained-model }
      - name: Authenticate to GCP via Workload Identity
        uses: google-github-actions/auth@v2
        with:
          workload_identity_provider: projects/123456/locations/global/workloadIdentityPools/github/providers/github
          service_account: github-actions@my-gcp-project.iam.gserviceaccount.com
      - name: Configure Docker for Artifact Registry
        run: gcloud auth configure-docker \${{ env.REGISTRY }} --quiet
      - name: Build and push image (git SHA + latest tags)
        run: |
          SHORT_SHA=$(echo $GITHUB_SHA | cut -c1-8)
          docker build -t $IMAGE:$SHORT_SHA -t $IMAGE:latest .
          docker push $IMAGE:$SHORT_SHA
          docker push $IMAGE:latest
          echo "IMAGE_TAG=$SHORT_SHA" >> $GITHUB_ENV

  deploy:
    name: Deploy to Cloud Run
    needs: build-and-push
    runs-on: ubuntu-latest
    permissions:
      contents: read
      id-token: write
    environment: production
    steps:
      - name: Authenticate to GCP
        uses: google-github-actions/auth@v2
        with:
          workload_identity_provider: projects/123456/locations/global/workloadIdentityPools/github/providers/github
          service_account: github-actions@my-gcp-project.iam.gserviceaccount.com
      - name: Deploy to Cloud Run
        run: |
          SHORT_SHA=$(echo $GITHUB_SHA | cut -c1-8)
          gcloud run deploy inference-api \
            --image \${{ env.IMAGE }}:$SHORT_SHA \
            --region \${{ env.REGION }} \
            --platform managed \
            --allow-unauthenticated \
            --memory 1Gi \
            --cpu 1 \
            --concurrency 80 \
            --revision-suffix rev-$SHORT_SHA \
            --traffic=latest=100
      - name: Print deployed URL
        run: gcloud run services describe inference-api --region=\${{ env.REGION }} --format="value(status.url)"</code></pre>

<h3>Multi-Stage Dockerfile for FastAPI ML Service</h3>
<p>A two-stage build keeps the final image small (no compiler toolchain, no build dependencies). The builder stage installs heavy ML libraries; the runtime stage copies only the installed packages and application code.</p>

<pre><code class="language-dockerfile"># ── Stage 1: Build ──────────────────────────────────────────────
FROM python:3.11-slim AS builder
WORKDIR /app

# Install build tools (needed for scipy/numpy native extensions)
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc g++ && rm -rf /var/lib/apt/lists/*

# Install uv for fast dependency resolution
RUN pip install uv

# Install Python dependencies into a prefix directory
COPY requirements.txt .
RUN uv pip install --system --prefix=/install -r requirements.txt

# ── Stage 2: Runtime ────────────────────────────────────────────
FROM python:3.11-slim AS runtime
WORKDIR /app

# Copy installed packages from builder
COPY --from=builder /install /usr/local

# Copy application source and trained model
COPY app/ ./app/
COPY model.pkl .

# Non-root user for security
RUN useradd -m -u 1000 appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 8080
# Cloud Run passes PORT env var; uvicorn respects it
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080", "--workers", "1"]</code></pre>

<h3>Model Validation Gate Implementation</h3>
<p>The gate is a pytest file marked with a custom marker (<code>model_gate</code>). If accuracy or P95 latency thresholds are not met, the pytest run exits with a non-zero code and the GitHub Actions step fails, blocking the build-and-push job from running.</p>

<pre><code class="language-python"># tests/test_model.py
import time, pickle, pytest
import numpy as np
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

ACCURACY_THRESHOLD = 0.85
LATENCY_P95_MS = 100.0

@pytest.fixture(scope="module")
def model():
    with open("model.pkl", "rb") as f:
        return pickle.load(f)

@pytest.fixture(scope="module")
def test_data():
    X, y = load_iris(return_X_y=True)
    _, X_test, _, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    return X_test, y_test

@pytest.mark.model_gate
def test_model_accuracy(model, test_data):
    X_test, y_test = test_data
    preds = model.predict(X_test)
    acc = accuracy_score(y_test, preds)
    assert acc >= ACCURACY_THRESHOLD, (
        f"Model accuracy {acc:.3f} is below threshold {ACCURACY_THRESHOLD}. "
        "Blocking deployment."
    )

@pytest.mark.model_gate
def test_inference_latency(model, test_data):
    X_test, _ = test_data
    latencies = []
    for sample in X_test:
        t0 = time.perf_counter()
        model.predict([sample])
        latencies.append((time.perf_counter() - t0) * 1000)
    p95 = float(np.percentile(latencies, 95))
    assert p95 <= LATENCY_P95_MS, (
        f"P95 inference latency {p95:.1f}ms exceeds {LATENCY_P95_MS}ms threshold."
    )</code></pre>

<h3>GCP Artifact Registry: Tagging Strategy</h3>
<p>Use a dual-tag strategy: <code>git-SHA</code> for immutable traceability and <code>latest</code> for convenience. For production releases, add a semver tag derived from a Git tag event:</p>
<pre><code class="language-bash"># In a release-triggered workflow:
# on: push: tags: ['v*.*.*']
VERSION=\${GITHUB_REF#refs/tags/}   # e.g. v1.3.0
docker tag $IMAGE:$SHORT_SHA $IMAGE:$VERSION
docker push $IMAGE:$VERSION</code></pre>

<h3>Cloud Run Rollback Strategy</h3>
<p>Because each deployment uses <code>--revision-suffix rev-&lt;SHA&gt;</code>, every deployed version gets a named revision. Rolling back is a single command that shifts 100% of traffic to a known-good revision — no rebuild needed:</p>
<pre><code class="language-bash"># List revisions with their traffic allocation
gcloud run revisions list --service=inference-api --region=us-central1

# Roll back: send all traffic to the previous revision
gcloud run services update-traffic inference-api \
  --region=us-central1 \
  --to-revisions=rev-a1b2c3d4=100

# Or split traffic for canary testing (10% new, 90% stable)
gcloud run services update-traffic inference-api \
  --region=us-central1 \
  --to-revisions=rev-new=10,rev-stable=90</code></pre>`,

  project: {
    icon: "🔄",
    num: 19,
    title: "Full CI/CD Pipeline for ML — GitHub Actions + Docker + Cloud",
    requirements: [
      "FastAPI ML inference service backed by a trained scikit-learn model (e.g., RandomForestClassifier on Iris)",
      "GitHub Actions pipeline with at least 5 distinct jobs: lint, test, train-and-validate, build-and-push, deploy",
      "Model accuracy gate: pytest test that fails CI if accuracy on held-out test set < 85%",
      "Multi-stage Dockerfile separating build and runtime layers; final image < 300MB",
      "Successful push of tagged Docker image to GCP Artifact Registry using Workload Identity Federation",
      "Deployment to Cloud Run with --traffic=latest=100 and named revision suffixes for rollback"
    ],
    deliverables: [
      ".github/workflows/ml-pipeline.yml — complete 5-job pipeline YAML",
      "Dockerfile — multi-stage build for FastAPI ML service",
      "tests/test_model.py — accuracy gate and latency gate with pytest markers",
      "scripts/train.py — training script that serialises model to model.pkl",
      "app/main.py — FastAPI service with /predict and /health endpoints",
      "Deployed Cloud Run URL returning predictions via HTTP POST"
    ],
    steps: [
      "Initialise the repository: create app/main.py (FastAPI), scripts/train.py (sklearn), requirements.txt",
      "Write tests/test_model.py with @pytest.mark.model_gate for accuracy (≥85%) and latency (P95 ≤ 100ms)",
      "Build and test the multi-stage Dockerfile locally: docker build -t ml-api . && docker run -p 8080:8080 ml-api",
      "Create .github/workflows/ml-pipeline.yml with the lint → test → train-and-validate jobs",
      "Configure GCP: create Artifact Registry repository, set up Workload Identity Federation for GitHub Actions",
      "Add build-and-push job using google-github-actions/auth and gcloud auth configure-docker",
      "Add deploy job using gcloud run deploy with --revision-suffix and --traffic=latest=100, then print the service URL"
    ]
  },

  exercises: [
    {
      title: "Add pytest-benchmark Latency Gate",
      description: "Install pytest-benchmark and add a benchmark test that measures inference latency for 100 samples. Configure pytest-benchmark to fail if the mean latency exceeds 100ms. Add this step to the train-and-validate job in the workflow.",
      hint: "Use @pytest.mark.benchmark and the --benchmark-max-time flag. In the workflow, run: pytest tests/test_benchmarks.py --benchmark-json=benchmark.json && python scripts/check_benchmark.py benchmark.json"
    },
    {
      title: "Matrix Testing Across Python Versions",
      description: "Modify the 'test' job to use a matrix strategy that runs the test suite on both Python 3.10 and Python 3.11. Ensure the requirements.txt is compatible with both versions and that both matrix legs must pass before the train-and-validate job runs.",
      hint: "Use strategy: matrix: python-version: ['3.10', '3.11'] and reference the matrix variable in actions/setup-python. The needs: [test] dependency automatically waits for all matrix legs."
    },
    {
      title: "Slack Notification on Deployment Success/Failure",
      description: "Add a final 'notify' job that always runs (if: always()) and sends a Slack message via the Slack GitHub Actions integration. The message should include the deployment status (success/failure), the commit SHA, the Cloud Run URL, and a link to the GitHub Actions run.",
      hint: "Use slackapi/slack-github-action@v1 with a SLACK_BOT_TOKEN secret. Use needs.deploy.result to determine success or failure. Use ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }} for the run link."
    }
  ],

  resources: [
    { title: "GitHub Actions for ML — Official Docs", url: "https://docs.github.com/en/actions/use-cases-and-examples/publishing-packages/publishing-docker-images", type: "official" },
    { title: "GCP Artifact Registry Documentation", url: "https://cloud.google.com/artifact-registry/docs/docker/pushing-and-pulling", type: "official" },
    { title: "Cloud Run — Deploy from Container Image", url: "https://cloud.google.com/run/docs/deploying", type: "official" },
    { title: "Docker Multi-Stage Builds", url: "https://docs.docker.com/build/building/multi-stage/", type: "official" },
    { title: "Workload Identity Federation for GitHub Actions", url: "https://cloud.google.com/blog/products/identity-security/enabling-keyless-authentication-from-github-actions", type: "article" },
    { title: "pytest-benchmark Documentation", url: "https://pytest-benchmark.readthedocs.io/en/latest/", type: "tool" },
    { title: "Google GitHub Actions Auth", url: "https://github.com/google-github-actions/auth", type: "tool" },
    { title: "Continuous Delivery for Machine Learning (CD4ML)", url: "https://martinfowler.com/articles/cd4ml.html", type: "article" },
    { title: "GitHub Actions — Workflow Syntax Reference", url: "https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions", type: "official" },
    { title: "CML (Continuous Machine Learning) — GitHub Repository", url: "https://github.com/iterative/cml", type: "tool" }
  ],

  quiz: [
    {
      question: "In a GitHub Actions ML pipeline, what is the correct order of jobs when each depends on the previous?",
      options: [
        "build → lint → test → model-validate → deploy",
        "lint → test → train-and-validate → build-and-push → deploy",
        "test → lint → build → deploy → model-validate",
        "model-validate → test → lint → build → deploy"
      ],
      answer: 1,
      explanation: "The correct order is lint (static checks first, cheapest to fail) → test (unit/integration tests) → train-and-validate (train model and run accuracy gate) → build-and-push (only build if model passes) → deploy (only deploy if image is pushed). This ensures the most expensive steps only run if cheaper gates pass."
    },
    {
      question: "What is the primary benefit of a multi-stage Docker build for an ML service?",
      options: [
        "It allows running multiple ML models simultaneously in the same container",
        "It enables GPU passthrough from the host to the container",
        "It separates build-time dependencies (compilers, headers) from the runtime image, dramatically reducing the final image size",
        "It automatically parallelises the training process across CPU cores"
      ],
      answer: 2,
      explanation: "Multi-stage builds solve the classic problem of needing gcc/g++ and other build tools to compile Python extensions like numpy/scipy, but not wanting them in the production image. The builder stage installs everything; the runtime stage copies only the compiled packages. A typical ML image shrinks from ~2GB to ~400MB."
    },
    {
      question: "Why does the deploy job use --revision-suffix=rev-$SHORT_SHA when deploying to Cloud Run?",
      options: [
        "It is required by Cloud Run and the deployment fails without it",
        "It creates a named, immutable revision that can be targeted for traffic splitting or instant rollback without rebuilding the image",
        "It reduces the cold start time by caching the revision configuration",
        "It prevents multiple deployments from happening in parallel"
      ],
      answer: 1,
      explanation: "Named revisions enable zero-downtime rollback: gcloud run services update-traffic --to-revisions=rev-previous=100. Without named revisions, you can only roll back by redeploying an older image. Named revisions also enable canary deployments (split traffic 10/90 between new and old revision)."
    },
    {
      question: "A model accuracy gate test fails in CI with: 'Model accuracy 0.812 is below threshold 0.850'. What is the correct response?",
      options: [
        "Lower the threshold to 0.80 so the pipeline passes",
        "Skip the model validation job in the workflow using if: false",
        "Investigate training data quality, feature engineering, or hyperparameters — the gate is working as designed by blocking a degraded model",
        "Add --ignore=tests/test_model.py to the pytest command"
      ],
      answer: 2,
      explanation: "The accuracy gate is working correctly — it caught a model regression before it reached production. The right response is to investigate why accuracy dropped: Did training data change? Did a feature engineering bug get introduced? Was a hyperparameter accidentally changed? Never lower the threshold or skip the gate just to make the pipeline pass."
    }
  ]
};
