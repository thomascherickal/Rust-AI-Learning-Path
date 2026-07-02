// ═══════════════════════════════════════════════════════════════
// DAY 22 — PyTorch Lightning & MLflow: Structured Training & Experiment Tracking
// Phase 2, Week 5 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 22, phase: 2, week: 5,
  weekday: "Monday",
  type: "lesson",
  title: "PyTorch Lightning & MLflow: Structured Training & Experiment Tracking",
  shortTitle: "Lightning & MLflow",
  description: "Eliminate training loop boilerplate with PyTorch Lightning's LightningModule, and track every experiment metric, artifact, and hyperparameter with MLflow.",
  topics: ["pytorch-lightning", "mlflow", "experiment-tracking", "callbacks", "multi-gpu", "logging"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["pytorch", "python"],

  objectives: [
    "Convert a raw PyTorch model to a LightningModule with training/validation steps",
    "Configure LightningModule hooks: configure_optimizers, on_epoch_end, log()",
    "Use Trainer flags for multi-GPU, gradient accumulation, AMP, and early stopping",
    "Track experiments in MLflow: log_params, log_metrics, log_artifacts",
    "Query and compare experiment runs using the MLflow UI and Python API",
    "Package models as MLflow Models for one-command deployment"
  ],

  theory: `<h3>PyTorch Lightning — Structure Without Overhead</h3>
<p>Lightning separates the research code (what your model does) from the engineering code (how it trains). The same LightningModule runs on CPU, single GPU, multi-GPU, and TPU with a single flag change.</p>

<h3>LightningModule — Complete Example</h3>
<pre><code class="language-python">import lightning as L
import torch, torch.nn as nn, torch.optim as optim
from torchmetrics.functional import accuracy

class ImageClassifier(L.LightningModule):
    def __init__(self, n_classes: int = 10, lr: float = 1e-3):
        super().__init__()
        self.save_hyperparameters()      # Auto-saves to hparams dict
        self.backbone = nn.Sequential(
            nn.Conv2d(3, 64, 3, padding=1), nn.BatchNorm2d(64), nn.ReLU(),
            nn.AdaptiveAvgPool2d(1), nn.Flatten(),
            nn.Linear(64, n_classes)
        )
        self.loss_fn = nn.CrossEntropyLoss()

    def forward(self, x): return self.backbone(x)

    def training_step(self, batch, batch_idx):
        x, y = batch
        logits = self(x)
        loss = self.loss_fn(logits, y)
        acc  = accuracy(logits, y, task="multiclass", num_classes=self.hparams.n_classes)
        self.log_dict({"train/loss": loss, "train/acc": acc}, prog_bar=True)
        return loss

    def validation_step(self, batch, batch_idx):
        x, y = batch
        logits = self(x)
        loss = self.loss_fn(logits, y)
        acc  = accuracy(logits, y, task="multiclass", num_classes=self.hparams.n_classes)
        self.log_dict({"val/loss": loss, "val/acc": acc}, prog_bar=True)

    def configure_optimizers(self):
        opt = optim.AdamW(self.parameters(), lr=self.hparams.lr, weight_decay=1e-4)
        sched = optim.lr_scheduler.CosineAnnealingLR(opt, T_max=20)
        return {"optimizer": opt, "lr_scheduler": {"scheduler": sched, "monitor": "val/loss"}}</code></pre>

<h3>Trainer — One-Line Multi-GPU, AMP, and Callbacks</h3>
<pre><code class="language-python">from lightning.pytorch.callbacks import EarlyStopping, ModelCheckpoint, LearningRateMonitor
from lightning.pytorch.loggers import MLFlowLogger

mlf_logger = MLFlowLogger(experiment_name="image_clf", tracking_uri="http://localhost:5000")

trainer = L.Trainer(
    max_epochs=50,
    accelerator="auto",           # auto-detect GPU/CPU/MPS
    devices="auto",               # use all available GPUs
    precision="16-mixed",         # AMP automatically
    accumulate_grad_batches=4,    # gradient accumulation
    gradient_clip_val=1.0,
    callbacks=[
        EarlyStopping(monitor="val/loss", patience=7, mode="min"),
        ModelCheckpoint(monitor="val/acc", mode="max", save_top_k=3,
                        filename="epoch={epoch}-val_acc={val/acc:.4f}"),
        LearningRateMonitor(logging_interval="step"),
    ],
    logger=mlf_logger,
    log_every_n_steps=10,
)
model = ImageClassifier(n_classes=10, lr=1e-3)
trainer.fit(model, train_loader, val_loader)
trainer.test(model, test_loader)</code></pre>

<h3>MLflow — Experiment Tracking</h3>
<pre><code class="language-python">import mlflow, mlflow.pytorch

mlflow.set_tracking_uri("http://localhost:5000")   # Or "sqlite:///mlflow.db"
mlflow.set_experiment("phase2_experiments")

with mlflow.start_run(run_name="resnet18_lr1e3") as run:
    # Log hyperparameters
    mlflow.log_params({"lr": 1e-3, "batch_size": 64, "epochs": 50, "model": "resnet18"})

    for epoch in range(50):
        val_loss, val_acc = train_and_eval(epoch)   # Your training step
        mlflow.log_metrics({"val/loss": val_loss, "val/acc": val_acc}, step=epoch)

    # Log model artefact
    mlflow.pytorch.log_model(model, "model", registered_model_name="ImageClassifier")
    mlflow.log_artifact("run_log.json")       # Any file

# Query runs
client = mlflow.tracking.MlflowClient()
runs = client.search_runs(experiment_ids=["1"], order_by=["metrics.val_acc DESC"])
print(f"Best run: {runs[0].info.run_id}, val_acc={runs[0].data.metrics['val/acc']:.4f}")</code></pre>

<div class="info-box tip">💡 <strong>MLflow vs Weights &amp; Biases:</strong> MLflow is fully open-source and self-hostable (run mlflow ui for a local dashboard). W&amp;B provides richer visualisations and team collaboration but requires an account. Use MLflow for privacy-sensitive or offline projects.</div>`,

  resources: [
    { title: "PyTorch Lightning Documentation", url: "https://lightning.ai/docs/pytorch/stable/", type: "official" },
    { title: "MLflow Documentation", url: "https://mlflow.org/docs/latest/index.html", type: "official" },
    { title: "TorchMetrics Documentation", url: "https://torchmetrics.readthedocs.io/", type: "official" },
    { title: "Lightning Trainer API Reference", url: "https://lightning.ai/docs/pytorch/stable/common/trainer.html", type: "official" },
    { title: "MLflow Quickstart Tutorial", url: "https://mlflow.org/docs/latest/quickstart.html", type: "tutorial" },
    { title: "Lightning Callbacks Documentation", url: "https://lightning.ai/docs/pytorch/stable/extensions/callbacks.html", type: "official" },
    { title: "Lightning EarlyStopping API", url: "https://lightning.ai/docs/pytorch/stable/common/early_stopping.html", type: "official" },
    { title: "Lightning Multi-GPU Training Docs", url: "https://lightning.ai/docs/pytorch/stable/accelerators/gpu_intermediate.html", type: "official" },
    { title: "MLflow GitHub Repository", url: "https://github.com/mlflow/mlflow", type: "github" },
    { title: "MLflow Tracking Documentation", url: "https://mlflow.org/docs/latest/tracking.html", type: "official" }
  ],

  exercises: [
    { title: "Convert a raw PyTorch model to Lightning", description: "Take your Day 16 MLPClassifier. Wrap it in a LightningModule with training_step, validation_step, and configure_optimizers. Add EarlyStopping(patience=5) and ModelCheckpoint. Run on MNIST for 10 epochs.", hint: "self.save_hyperparameters() stores __init__ args automatically. Use torchvision.datasets.MNIST for data." },
    { title: "MLflow experiment comparison", description: "Run three experiments with lr in [1e-4, 1e-3, 1e-2] on the same model and dataset. Use mlflow.log_params and mlflow.log_metrics. Retrieve the best run using MlflowClient.search_runs and print its hyperparameters.", hint: "Start mlflow ui --port 5000 in a separate terminal to view the dashboard." }
  ],

  quiz: [
    { question: "What does `self.save_hyperparameters()` do in LightningModule?", options: ["It saves model weights to disk", "It automatically stores all __init__ arguments in self.hparams and includes them in saved checkpoints for reproducibility", "It logs metrics to MLflow", "It sets the random seed"], answer: 1, explanation: "save_hyperparameters() captures all __init__ kwargs into self.hparams. These are saved in checkpoint files so any run can be reproduced exactly by loading the checkpoint." },
    { question: "What is the key advantage of using MLflow over print() for experiment tracking?", options: ["MLflow is faster", "MLflow persists all metrics, parameters, and artifacts in a queryable database, enabling comparison across hundreds of runs and reproducible experiment management", "MLflow trains models automatically", "MLflow reduces training time"], answer: 1, explanation: "Printing metrics is lost when the terminal closes. MLflow stores everything in a structured database, provides a web UI, enables programmatic run comparison, and supports model versioning." }
  ]
};
