export default {
  day: 51, date: "2026-08-17", phase: 3, week: 11, weekday: "Monday",
  type: "project", title: "PROJECT 21: Distributed AI System with Ray",
  shortTitle: "Distributed AI (Ray)", difficulty: "expert",
  estimatedTime: "6 hours", techPills: ["python", "ai"],
  topics: ["ray", "distributed", "ray-train", "ray-serve", "ray-tune", "actor-model", "scaling"],
  description: "Build a production-scale distributed AI system using Ray — from distributed training to hyperparameter tuning to model serving.",

  objectives: [
    "Understand Ray's actor model and distributed task execution",
    "Run distributed data preprocessing with Ray Dataset",
    "Perform distributed training with Ray Train",
    "Run hyperparameter search at scale with Ray Tune",
    "Serve models with Ray Serve (auto-scaling HTTP)",
    "Monitor distributed workloads with Ray Dashboard"
  ],

  theory: `
<h3>Ray: The Distributed AI Framework</h3>
<pre><code class="language-bash">pip install ray[default] ray[train] ray[tune] ray[serve] torch torchvision
</code></pre>

<pre><code class="language-python">import ray
import torch
import torch.nn as nn
from ray import train, tune
from ray.train.torch import TorchTrainer
from ray.train import ScalingConfig, RunConfig
from ray.tune.schedulers import ASHAScheduler
from ray.serve import deployment, ingress
import numpy as np

# Initialize Ray (single machine or cluster)
ray.init(num_cpus=4, num_gpus=0)  # Adjust for your hardware

# ── Remote Functions ───────────────────────────────────────────
@ray.remote
def process_batch(data_chunk: list) -> list:
    """Runs in a separate process — true parallelism."""
    return [x ** 2 for x in data_chunk]

# Parallel processing
data = list(range(1000))
chunks = [data[i:i+100] for i in range(0, 1000, 100)]
futures = [process_batch.remote(chunk) for chunk in chunks]
results = ray.get(futures)  # Wait for all
flat_results = [x for chunk in results for x in chunk]
print(f"Processed {len(flat_results)} items")

# ── Actors (stateful parallel workers) ─────────────────────────
@ray.remote
class ModelActor:
    def __init__(self, model_path: str):
        import torch
        self.model = torch.load(model_path, weights_only=True)
        self.model.eval()
        self.predictions_made = 0

    def predict(self, x: list) -> list:
        with torch.no_grad():
            tensor = torch.FloatTensor(x)
            output = self.model(tensor)
            self.predictions_made += len(x)
            return output.tolist()

    def stats(self) -> dict:
        return {"predictions": self.predictions_made}

# Create actor pool for parallel inference
actors = [ModelActor.remote("model.pth") for _ in range(4)]
</code></pre>

<pre><code class="language-python"># ── Distributed Training with Ray Train ───────────────────────
def train_func(config: dict):
    """Runs on each worker in the distributed cluster."""
    model = nn.Sequential(
        nn.Linear(config["input_size"], config["hidden"]),
        nn.ReLU(),
        nn.Linear(config["hidden"], config["output_size"])
    )
    model = train.torch.prepare_model(model)  # Wraps with DDP automatically!

    optimizer = torch.optim.Adam(model.parameters(), lr=config["lr"])
    criterion = nn.CrossEntropyLoss()

    # Data: Ray Train auto-shards across workers
    train_data = train.get_dataset_shard("train")
    for epoch in range(config["epochs"]):
        for batch in train_data.iter_torch_batches(batch_size=64):
            x, y = batch["x"], batch["y"]
            optimizer.zero_grad()
            loss = criterion(model(x), y)
            loss.backward()
            optimizer.step()

        train.report({"loss": loss.item(), "epoch": epoch})

trainer = TorchTrainer(
    train_loop_per_worker=train_func,
    train_loop_config={"input_size": 784, "hidden": 256, "output_size": 10, "lr": 1e-3, "epochs": 10},
    scaling_config=ScalingConfig(num_workers=2, use_gpu=False),
)
result = trainer.fit()

# ── Hyperparameter Tuning with Ray Tune ───────────────────────
def train_with_hp(config: dict):
    """Objective function for Tune."""
    # Quick training for HP search
    model = nn.Linear(10, 2)
    opt = torch.optim.Adam(model.parameters(), lr=config["lr"])
    X = torch.randn(100, 10); y = torch.randint(0, 2, (100,))
    for _ in range(50):
        loss = nn.CrossEntropyLoss()(model(X), y)
        opt.zero_grad(); loss.backward(); opt.step()
    tune.report({"val_loss": loss.item()})

analysis = tune.run(
    train_with_hp,
    config={
        "lr": tune.loguniform(1e-5, 1e-1),
        "hidden": tune.choice([64, 128, 256, 512]),
        "dropout": tune.uniform(0.0, 0.5),
    },
    num_samples=50,
    scheduler=ASHAScheduler(max_t=100, grace_period=10, reduction_factor=3),
    metric="val_loss", mode="min",
)
print(f"Best HP: {analysis.best_config}")
</code></pre>

<pre><code class="language-python"># ── Ray Serve: Auto-scaling HTTP Inference ─────────────────────
from ray import serve
from fastapi import FastAPI
import torch

app_fastapi = FastAPI()

@serve.deployment(
    num_replicas=2,            # Start with 2 replicas
    ray_actor_options={"num_cpus": 1},
    autoscaling_config={
        "min_replicas": 1,
        "max_replicas": 10,
        "target_ongoing_requests": 5,
    },
)
@serve.ingress(app_fastapi)
class MLInference:
    def __init__(self):
        self.model = torch.nn.Linear(10, 2)
        self.model.eval()

    @app_fastapi.post("/predict")
    def predict(self, data: list[list[float]]) -> dict:
        with torch.no_grad():
            x = torch.FloatTensor(data)
            logits = self.model(x)
            return {"predictions": logits.argmax(1).tolist()}

# Deploy
serve.start()
MLInference.deploy()
print("Serving at http://localhost:8000")
</code></pre>
  `,

  project: {
    icon: "🌐",
    num: 21,
    title: "Distributed AI System with Ray",
    requirements: [
      "Ray actor pool for parallel batch inference",
      "Ray Train: distributed training on 2+ workers",
      "Ray Tune: hyperparameter search over 30+ trials",
      "Ray Serve: HTTP endpoint with auto-scaling config",
      "Ray Dashboard: monitor cluster utilization"
    ],
    deliverables: [
      "Working distributed training that uses 2+ CPU workers",
      "Tune experiment: best hyperparameters for your model",
      "Serving endpoint: curl demo showing predictions",
      "Dashboard screenshot showing worker utilization",
      "Benchmark: distributed vs single-process training speedup"
    ],
    steps: [
      "pip install ray[default,train,tune,serve]",
      "Start Ray: ray.init() and open Dashboard at localhost:8265",
      "Implement 4-actor inference pool with @ray.remote class",
      "Run distributed training with TorchTrainer (2 workers)",
      "Run tune.run() with ASHA scheduler (30 trials)",
      "Deploy model with Ray Serve autoscaling",
      "Benchmark: time 1000 predictions with/without actor pool",
      "Document: what was the speedup? Where was the bottleneck?"
    ]
  },

  resources: [
    { title: "Ray Documentation", url: "https://docs.ray.io/", type: "official" },
    { title: "Ray Train Docs", url: "https://docs.ray.io/en/latest/train/train.html", type: "official" },
    { title: "Ray Tune Guide", url: "https://docs.ray.io/en/latest/tune/index.html", type: "official" },
    { title: "Ray Serve Guide", url: "https://docs.ray.io/en/latest/serve/index.html", type: "official" },
    { title: "ASHA Scheduler Paper", url: "https://arxiv.org/abs/1810.05934", type: "article" }
  ],

  exercises: [
    {
      title: "Multi-Model A/B Serving",
      description: "Deploy two model versions (v1, v2) with Ray Serve. Route 20% of traffic to v2. Collect latency and accuracy metrics for each version. Implement gradual rollout: increase v2 traffic by 10% every hour if metrics are better.",
      hint: "Use serve.Deployment with traffic_policy. router = serve.Router(); router.set_traffic({'v1': 0.8, 'v2': 0.2})"
    },
    {
      title: "Fault-Tolerant Pipeline",
      description: "Build a Ray data pipeline: read 100K text samples → preprocess in parallel → embed with sentence-transformers → store in FAISS. Make it fault-tolerant: if any worker fails, the pipeline automatically retries that batch.",
      hint: "@ray.remote(max_retries=3, retry_exceptions=[Exception]). Ray automatically restarts failed tasks."
    }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Ray Workflow for complex DAG tasks
import ray
from ray import workflow

@workflow.step
def fetch_data(url: str) -> list:
    """Step 1: Fetch raw data"""
    import requests
    return requests.get(url).json()[:100]

@workflow.step
def preprocess(data: list) -> list:
    """Step 2: Clean data"""
    return [{"text": str(d).lower().strip()} for d in data]

@workflow.step
def embed(texts: list) -> list:
    """Step 3: Generate embeddings"""
    from sentence_transformers import SentenceTransformer
    model = SentenceTransformer("all-MiniLM-L6-v2")
    return model.encode([t["text"] for t in texts]).tolist()

@workflow.step
def store(embeddings: list) -> str:
    """Step 4: Store in vector DB"""
    return f"Stored {len(embeddings)} embeddings"

# Build workflow DAG
def build_pipeline(url: str) -> workflow.DAGNode:
    data = fetch_data.step(url)
    processed = preprocess.step(data)
    embeddings = embed.step(processed)
    result = store.step(embeddings)
    return result

# Run with fault tolerance and persistence
output = workflow.run(build_pipeline("https://api.example.com/data"), workflow_id="embedding-pipeline-v1")
# If any step fails, workflow resumes from last successful step!
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Ray Workflow:</strong>
  <ol>
    <li>workflow.run() persists step outputs — what happens if step 3 (embed) fails mid-execution?</li>
    <li>Each @workflow.step runs in a separate process. What data serialization happens between steps?</li>
    <li>SentenceTransformer model is loaded inside embed() — why not load it once? (Think: Ray's execution model)</li>
    <li>workflow_id="embedding-pipeline-v1" — what allows you to run this same pipeline idempotently?</li>
  </ol>
</div>
  `,

  quiz: [{
    question: "How does Ray's actor model differ from Python multiprocessing Pool?",
    options: [
      "Ray actors are faster but less reliable than multiprocessing",
      "Ray actors are stateful long-lived processes that communicate via remote method calls and maintain state across calls. multiprocessing.Pool workers are stateless task executors that die after each task. Ray actors can run on remote machines in a cluster; Pool is single-machine only.",
      "Ray actors only work with GPU computation",
      "Ray actors use threads, Pool uses processes"
    ],
    answer: 1,
    explanation: "Pool.map() sends tasks to workers, gets results, and that's it — no persistent state. Ray actors live for the lifetime of the application, accumulating state. A ModelActor can load a model once and serve thousands of requests, saving reload overhead. Multiple actor instances create a pool. Ray cluster can span hundreds of machines; Pool is limited to one machine's CPUs."
  }]
};
