// ═══════════════════════════════════════════════════════════════
// DAY 36 — PROJECT 15: Deploying Dockerized AI Services on GCP (Cloud Run & GKE)
// Phase 3, Week 8 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 36, phase: 3, week: 8,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 15: Deploying Dockerized AI Services on GCP (Cloud Run & GKE)",
  shortTitle: "Docker + GCP Deploy",
  description: "Containerise a FastAPI inference service with Docker, push to Artifact Registry, and deploy to both Cloud Run (serverless) and Google Kubernetes Engine (GKE Autopilot), configuring auto-scaling, health checks, and CI/CD with Cloud Build.",
  topics: ["docker", "cloud-run", "gke", "artifact-registry", "cloud-build", "fastapi", "kubernetes"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["cloud", "python"],

  objectives: [
    "Build a multi-stage Docker image for a FastAPI ML inference service",
    "Push the image to Google Artifact Registry using gcloud and Docker credential helper",
    "Deploy to Cloud Run with auto-scaling from 0 to 10 instances and HTTPS endpoint",
    "Deploy to GKE Autopilot with a Kubernetes Deployment and HorizontalPodAutoscaler",
    "Configure liveness and readiness probes for zero-downtime rolling updates",
    "Automate build-push-deploy with a Cloud Build trigger on git push"
  ],

  theory: `<h3>Project Architecture</h3>
<pre><code class="language-bash">GitHub repo (push)
    |
[Cloud Build Trigger]
    |
[Docker Build] → [Artifact Registry]
    |                      |
[Cloud Run]         [GKE Autopilot]
(serverless)        (Kubernetes)
    |                      |
HTTPS endpoint     LoadBalancer Service
(auto-scale 0→N)   (HPA: 1→10 pods)</code></pre>

<h3>1. FastAPI Inference Service</h3>
<pre><code class="language-python"># app/main.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib, numpy as np, os, time

app = FastAPI(title="Churn Prediction API", version="1.0.0")

MODEL_PATH = os.getenv("MODEL_PATH", "model/churn_model.joblib")
model = joblib.load(MODEL_PATH)

class PredictRequest(BaseModel):
    tenure_months: float
    monthly_charges: float
    total_charges: float
    num_support_tickets: int

class PredictResponse(BaseModel):
    prediction: str
    probability: float
    latency_ms: float

@app.get("/healthz")
def health(): return {"status": "ok"}

@app.get("/readyz")
def ready(): return {"status": "ready", "model": MODEL_PATH}

@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    t0 = time.perf_counter()
    X = np.array([[req.tenure_months, req.monthly_charges,
                   req.total_charges, req.num_support_tickets]])
    prob = float(model.predict_proba(X)[0][1])
    label = "churned" if prob > 0.5 else "retained"
    return PredictResponse(
        prediction=label,
        probability=round(prob, 4),
        latency_ms=round((time.perf_counter() - t0) * 1000, 2),
    )</code></pre>

<h3>2. Multi-Stage Dockerfile</h3>
<pre><code class="language-dockerfile"># ── Stage 1: Builder ──────────────────────────────────────────────
FROM python:3.12-slim AS builder
WORKDIR /app

# Install deps into a virtual env for isolation
COPY requirements.txt .
RUN python -m venv /opt/venv &&     /opt/venv/bin/pip install --no-cache-dir -r requirements.txt

# ── Stage 2: Runtime ──────────────────────────────────────────────
FROM python:3.12-slim AS runtime
WORKDIR /app

COPY --from=builder /opt/venv /opt/venv
COPY app/ ./app/
COPY model/ ./model/

ENV PATH="/opt/venv/bin:$PATH"     PYTHONDONTWRITEBYTECODE=1     PYTHONUNBUFFERED=1     PORT=8080

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s     CMD curl -f http://localhost:8080/healthz || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080", "--workers", "2"]</code></pre>

<h3>3. Build & Push to Artifact Registry</h3>
<pre><code class="language-bash">PROJECT=my-gcp-project
REGION=us-central1
REPO=ml-images
IMAGE=$REGION-docker.pkg.dev/$PROJECT/$REPO/churn-api

# Create repository (once)
gcloud artifacts repositories create $REPO     --repository-format=docker     --location=$REGION

# Authenticate Docker to Artifact Registry
gcloud auth configure-docker $REGION-docker.pkg.dev

# Build (multi-platform for Cloud Run compatibility)
docker build --platform linux/amd64 -t $IMAGE:v1 .

# Push
docker push $IMAGE:v1

# Tag as latest
docker tag $IMAGE:v1 $IMAGE:latest
docker push $IMAGE:latest</code></pre>

<h3>4a. Deploy to Cloud Run (Serverless)</h3>
<pre><code class="language-bash">gcloud run deploy churn-api     --image $IMAGE:v1     --platform managed     --region $REGION     --allow-unauthenticated     --min-instances 0     --max-instances 10     --memory 512Mi     --cpu 1     --concurrency 80     --port 8080     --set-env-vars MODEL_PATH=/app/model/churn_model.joblib

# Test the live endpoint
URL=$(gcloud run services describe churn-api --region $REGION --format='value(status.url)')
curl -X POST "$URL/predict"   -H "Content-Type: application/json"   -d '{"tenure_months":24,"monthly_charges":85.5,"total_charges":2052.0,"num_support_tickets":3}'</code></pre>

<h3>4b. Deploy to GKE Autopilot</h3>
<pre><code class="language-yaml"># k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: churn-api
spec:
  replicas: 2
  selector:
    matchLabels: { app: churn-api }
  template:
    metadata:
      labels: { app: churn-api }
    spec:
      containers:
      - name: churn-api
        image: us-central1-docker.pkg.dev/my-project/ml-images/churn-api:v1
        ports:
        - containerPort: 8080
        env:
        - name: MODEL_PATH
          value: /app/model/churn_model.joblib
        resources:
          requests: { memory: "256Mi", cpu: "250m" }
          limits:   { memory: "512Mi", cpu: "500m" }
        livenessProbe:
          httpGet: { path: /healthz, port: 8080 }
          initialDelaySeconds: 10
          periodSeconds: 15
        readinessProbe:
          httpGet: { path: /readyz, port: 8080 }
          initialDelaySeconds: 5
          periodSeconds: 10
---
apiVersion: v1
kind: Service
metadata:
  name: churn-api-svc
spec:
  type: LoadBalancer
  selector: { app: churn-api }
  ports:
  - port: 80
    targetPort: 8080
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: churn-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: churn-api
  minReplicas: 1
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target: { type: Utilization, averageUtilization: 70 }</code></pre>

<h3>5. Cloud Build CI/CD</h3>
<pre><code class="language-yaml"># cloudbuild.yaml
steps:
- name: 'gcr.io/cloud-builders/docker'
  args: ['build', '--platform', 'linux/amd64', '-t', '$_IMAGE:$COMMIT_SHA', '.']

- name: 'gcr.io/cloud-builders/docker'
  args: ['push', '$_IMAGE:$COMMIT_SHA']

- name: 'gcr.io/google.com/cloudsdktool/cloud-sdk'
  args:
  - gcloud
  - run
  - deploy
  - churn-api
  - --image=$_IMAGE:$COMMIT_SHA
  - --region=us-central1
  - --platform=managed

substitutions:
  _IMAGE: us-central1-docker.pkg.dev/$PROJECT_ID/ml-images/churn-api

options:
  logging: CLOUD_LOGGING_ONLY</code></pre>

<div class="info-box tip">💡 <strong>Cloud Run vs GKE:</strong> Use Cloud Run for APIs with bursty traffic and cold-start tolerance — it scales to zero and costs nothing when idle. Use GKE when you need persistent connections (gRPC streaming), custom networking, GPU workloads, or stateful services. GKE Autopilot removes node management overhead while keeping full Kubernetes flexibility.</div>`,

  project: {
    icon: "\ud83d\udc33",
    num: 15,
    title: "Dockerized AI Service on GCP: Cloud Run + GKE",
    requirements: ["FastAPI app with /predict, /healthz, and /readyz endpoints",
        "Multi-stage Dockerfile producing an image under 500MB",
        "Image pushed to Artifact Registry",
        "Deployed to Cloud Run with auto-scaling configured",
        "Kubernetes manifests (Deployment + Service + HPA) for GKE"],
    deliverables: ["Live Cloud Run URL returning predictions via curl",
        "docker images output showing final image < 500MB",
        "cloudbuild.yaml that builds, pushes, and deploys on git push",
        "GKE deployment YAML with liveness/readiness probes",
        "Screenshot of Cloud Run metrics showing request count and latency"],
    steps: ["Write FastAPI app with predict, healthz, readyz endpoints",
        "Train and save a sklearn model to model/churn_model.joblib",
        "Write multi-stage Dockerfile with builder and runtime stages",
        "Build locally: docker build --platform linux/amd64 -t churn-api:v1 .",
        "Test locally: docker run -p 8080:8080 churn-api:v1",
        "Create Artifact Registry repo and push image",
        "Deploy to Cloud Run and test with curl",
        "Write Kubernetes manifests (deployment.yaml, hpa.yaml)",
        "Create GKE Autopilot cluster and apply manifests",
        "Write cloudbuild.yaml and connect to GitHub repo trigger"]
  },

  resources: [
    { title: "Cloud Run Documentation", url: "https://cloud.google.com/run/docs", type: "official" },
    { title: "GKE Autopilot Overview", url: "https://cloud.google.com/kubernetes-engine/docs/concepts/autopilot-overview", type: "official" },
    { title: "Artifact Registry Docker Quickstart", url: "https://cloud.google.com/artifact-registry/docs/docker/quickstart", type: "official" },
    { title: "Cloud Build Documentation", url: "https://cloud.google.com/build/docs", type: "official" },
    { title: "FastAPI Production Deployment", url: "https://fastapi.tiangolo.com/deployment/docker/", type: "official" },
    { title: "Kubernetes HPA Documentation", url: "https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/", type: "official" },
    { title: "Docker Multi-Stage Builds", url: "https://docs.docker.com/build/building/multi-stage/", type: "official" },
    { title: "GCP Free Tier & Always Free Products", url: "https://cloud.google.com/free", type: "official" },
    { title: "Google Cloud Skills Boost — Cloud Run Labs", url: "https://www.cloudskillsboost.google/catalog?keywords=cloud%20run", type: "official" },
    { title: "12-Factor App Methodology", url: "https://12factor.net/", type: "article" }
  ],

  exercises: [
    { title: "Add request logging middleware", description: "Add a FastAPI middleware that logs each request with: method, path, status code, and latency_ms to stdout as JSON. Rebuild the Docker image and verify logs appear in Cloud Run's Logs Explorer.", hint: "Use `app.middleware('http')` with an async function. Capture time before and after `await call_next(request)`. Use `json.dumps()` to emit structured log lines." },
    { title: "Zero-downtime rolling update", description: "Update the API to return model version in the response (add a `model_version: str` field). Tag the new image as :v2, push it, and redeploy to Cloud Run with `--no-traffic` first. Then shift traffic 10%\u219250%\u2192100% using `gcloud run services update-traffic`. Verify both versions respond correctly during the transition.", hint: "Use `gcloud run services update-traffic churn-api --to-revisions=v1=50,v2=50`. Check `gcloud run revisions list` to see active revisions." }
  ],

  quiz: [
    { question: "Why use a multi-stage Docker build for ML services?", options: ["It makes images faster to run", "It separates build tools from the runtime image, dramatically reducing image size \u2014 the runtime stage only contains the virtual env and app code, not compilers or pip caches", "It enables GPU support", "It is required for Cloud Run"], answer: 1, explanation: "A typical single-stage Python image with build tools can be 1-2GB. A multi-stage build copies only the installed packages and app code into the final slim image, reducing it to 200-400MB. Smaller images mean faster cold starts, cheaper storage, and reduced attack surface." },
    { question: "What is the purpose of readiness vs liveness probes in Kubernetes?", options: ["They are identical", "Liveness probe restarts a container that is stuck/crashed. Readiness probe removes a pod from the load balancer if it is not ready to serve traffic \u2014 preventing request failures during startup or under heavy load.", "Readiness probe restarts pods", "Liveness probe removes pods from rotation"], answer: 1, explanation: "Liveness probes detect deadlocks and crashes (container is replaced). Readiness probes detect temporary unavailability (pod is taken out of the load balancer rotation until ready). During a rolling deployment, new pods must pass readiness before old pods are terminated." }
  ]
};
