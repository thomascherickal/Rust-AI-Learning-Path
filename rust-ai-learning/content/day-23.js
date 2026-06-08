export default {
  day: 23,
  date: "2026-07-08",
  phase: 2,
  week: 5,
  weekday: "Wednesday",
  type: "lesson",
  title: "PyTorch Training Loop Mastery & Metrics",
  shortTitle: "PyTorch Training",
  description: "Write bulletproof training loops with proper validation, torchmetrics, learning rate scheduling, and early stopping.",
  topics: ["training-loop", "validation", "torchmetrics", "lr-scheduling", "early-stopping", "gradient-clipping"],
  estimatedTime: "3.5 hours",
  difficulty: "intermediate",
  techPills: ["pytorch", "python"],
  objectives: [
    "Structure training code using a clean Trainer class",
    "Compute metrics with torchmetrics (Accuracy, F1, AUROC, etc.)",
    "Implement multiple LR schedulers: Cosine, OneCycle, ReduceLROnPlateau",
    "Add early stopping with configurable patience",
    "Profile and optimize training speed with torch.profiler",
    "Log experiments to Weights & Biases (W&B)"
  ],
  theory: `
<h3>Clean Trainer Architecture</h3>
<pre><code class="language-python">import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchmetrics import MetricCollection, Accuracy, F1Score, AUROC
from dataclasses import dataclass, field
from typing import Optional
import time

@dataclass
class TrainConfig:
    epochs: int = 50
    lr: float = 1e-3
    weight_decay: float = 1e-4
    grad_clip: float = 1.0
    patience: int = 10          # Early stopping
    warmup_epochs: int = 3
    device: str = "cuda" if torch.cuda.is_available() else "cpu"

class Trainer:
    def __init__(self, model: nn.Module, config: TrainConfig, num_classes: int = 10):
        self.model = model.to(config.device)
        self.cfg = config
        self.device = config.device

        self.optimizer = torch.optim.AdamW(
            model.parameters(), lr=config.lr, weight_decay=config.weight_decay
        )
        self.criterion = nn.CrossEntropyLoss(label_smoothing=0.1)

        # Metrics — computed on device, automatically reset
        task = "multiclass"
        self.train_metrics = MetricCollection({
            "acc": Accuracy(task=task, num_classes=num_classes),
            "f1": F1Score(task=task, num_classes=num_classes, average="macro"),
        }).to(config.device)
        self.val_metrics = self.train_metrics.clone(prefix="val_").to(config.device)

        self.best_val_acc = 0.0
        self.patience_counter = 0
        self.history = []

    def _scheduler(self, train_loader):
        return torch.optim.lr_scheduler.OneCycleLR(
            self.optimizer,
            max_lr=self.cfg.lr,
            epochs=self.cfg.epochs,
            steps_per_epoch=len(train_loader),
            pct_start=self.cfg.warmup_epochs / self.cfg.epochs,
            anneal_strategy="cos",
        )

    def train_epoch(self, loader: DataLoader, scheduler) -> dict:
        self.model.train()
        self.train_metrics.reset()
        total_loss = 0.0

        for x, y in loader:
            x, y = x.to(self.device, non_blocking=True), y.to(self.device, non_blocking=True)
            self.optimizer.zero_grad(set_to_none=True)  # Faster than zero_grad()
            logits = self.model(x)
            loss = self.criterion(logits, y)
            loss.backward()
            nn.utils.clip_grad_norm_(self.model.parameters(), self.cfg.grad_clip)
            self.optimizer.step()
            scheduler.step()
            total_loss += loss.item()
            self.train_metrics.update(logits, y)

        metrics = self.train_metrics.compute()
        metrics["loss"] = total_loss / len(loader)
        metrics["lr"] = scheduler.get_last_lr()[0]
        return {k: float(v) for k, v in metrics.items()}

    @torch.no_grad()
    def val_epoch(self, loader: DataLoader) -> dict:
        self.model.eval()
        self.val_metrics.reset()
        total_loss = 0.0

        for x, y in loader:
            x, y = x.to(self.device, non_blocking=True), y.to(self.device, non_blocking=True)
            logits = self.model(x)
            total_loss += self.criterion(logits, y).item()
            self.val_metrics.update(logits, y)

        metrics = self.val_metrics.compute()
        metrics["val_loss"] = total_loss / len(loader)
        return {k: float(v) for k, v in metrics.items()}

    def fit(self, train_loader: DataLoader, val_loader: DataLoader) -> list[dict]:
        scheduler = self._scheduler(train_loader)

        for epoch in range(1, self.cfg.epochs + 1):
            t = time.time()
            train_m = self.train_epoch(train_loader, scheduler)
            val_m   = self.val_epoch(val_loader)
            elapsed = time.time() - t

            row = {"epoch": epoch, **train_m, **val_m, "time": elapsed}
            self.history.append(row)

            val_acc = val_m.get("val_acc", 0.0)
            print(f"Ep {epoch:02d} | loss={train_m['loss']:.4f} | acc={train_m['acc']:.4f} "
                  f"| val_acc={val_acc:.4f} | lr={train_m['lr']:.2e} | {elapsed:.1f}s")

            # Checkpoint best model
            if val_acc > self.best_val_acc:
                self.best_val_acc = val_acc
                self.patience_counter = 0
                torch.save({"epoch": epoch, "state_dict": self.model.state_dict()}, "best.pth")
            else:
                self.patience_counter += 1
                if self.patience_counter >= self.cfg.patience:
                    print(f"Early stopping at epoch {epoch} (patience={self.cfg.patience})")
                    break

        return self.history
</code></pre>

<h3>LR Schedulers Compared</h3>
<pre><code class="language-python">import torch
import matplotlib.pyplot as plt

steps = 100
model_params = [torch.nn.Parameter(torch.zeros(1))]

schedules = {
    "StepLR":        torch.optim.lr_scheduler.StepLR(
                         torch.optim.SGD(model_params, lr=0.1), step_size=30, gamma=0.1),
    "CosineAnnealing": torch.optim.lr_scheduler.CosineAnnealingLR(
                         torch.optim.SGD(model_params, lr=0.1), T_max=steps),
    "OneCycleLR":    torch.optim.lr_scheduler.OneCycleLR(
                         torch.optim.SGD(model_params, lr=0.01), max_lr=0.1,
                         total_steps=steps, pct_start=0.3),
    "ReduceLROnPlateau": None,  # Triggered by val loss, not step-based
}

for name, sched in list(schedules.items())[:3]:
    lrs = []
    for _ in range(steps):
        lrs.append(sched.optimizer.param_groups[0]["lr"])
        sched.step()
    plt.plot(lrs, label=name)

plt.xlabel("Step"); plt.ylabel("LR"); plt.title("LR Schedules")
plt.legend(); plt.savefig("lr_schedules.png", dpi=150)
</code></pre>
  `,
  resources: [
    { title: "torchmetrics Documentation", url: "https://torchmetrics.readthedocs.io/", type: "official" },
    { title: "PyTorch LR Schedulers", url: "https://pytorch.org/docs/stable/optim.html#how-to-adjust-learning-rate", type: "official" },
    { title: "OneCycleLR Paper (Smith 2019)", url: "https://arxiv.org/abs/1803.09820", type: "article" },
    { title: "Weights & Biases Tutorial", url: "https://docs.wandb.ai/quickstart/", type: "official" },
    { title: "Label Smoothing Explained", url: "https://arxiv.org/abs/1512.00567", type: "article" }
  ],
  exercises: [
    {
      title: "Add W&B Logging",
      description: "Instrument the Trainer class with Weights & Biases. Log: all metrics per epoch, learning rate curve, best validation accuracy. Tag runs with hyperparameters. Compare 3 runs with different dropout values in a W&B sweep.",
      hint: "import wandb; wandb.init(project='mnist', config=dataclasses.asdict(cfg)). Call wandb.log(row) inside fit()."
    },
    {
      title: "Implement Gradient Accumulation",
      description: "Modify train_epoch to support accumulating gradients across N mini-batches before stepping. Useful for simulating larger batch sizes on limited GPU memory. Verify that loss.backward() is called every step but optimizer.step() only every N steps.",
      hint: "Track batch_idx. Only call optimizer.step() and scheduler.step() when batch_idx % accumulation_steps == 0."
    }
  ],
  aiCode: `
<pre><code class="language-python"># AI-generated: Exponential Moving Average (EMA) of model weights
# Used in: diffusion models, BYOL, modern training recipes

class EMA:
    def __init__(self, model: torch.nn.Module, decay: float = 0.9999):
        self.model = model
        self.decay = decay
        self.shadow = {k: v.clone().float() for k, v in model.state_dict().items()}

    def update(self):
        with torch.no_grad():
            for k, v in self.model.state_dict().items():
                self.shadow[k].mul_(self.decay).add_(v.float(), alpha=1 - self.decay)

    def apply_shadow(self):
        self.backup = {k: v.clone() for k, v in self.model.state_dict().items()}
        self.model.load_state_dict({k: v for k, v in self.shadow.items()})

    def restore(self):
        self.model.load_state_dict(self.backup)
        del self.backup

# Usage: call ema.update() after every optimizer.step()
# For validation: ema.apply_shadow() -> evaluate -> ema.restore()
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — EMA:</strong>
  <ol>
    <li>Why is decay=0.9999 better than 0.999 or 0.99? What does higher decay mean for the EMA model?</li>
    <li>The shadow dict stores .float() copies — why? What happens on mixed precision (float16) training?</li>
    <li>Why do EMA models typically have BETTER validation accuracy than the live model?</li>
    <li>When would you NOT want to EMA certain parameters? (Hint: BatchNorm running statistics)</li>
  </ol>
</div>
  `,
  quiz: [
    {
      question: "Why does zero_grad(set_to_none=True) perform better than zero_grad()?",
      options: [
        "It uses GPU memory instead of CPU memory for gradients",
        "Setting grad to None skips the memory write of zeroing — PyTorch knows None means no gradient and skips the zero-fill on the next backward pass",
        "It prevents gradient accumulation bugs",
        "It's equivalent — no performance difference"
      ],
      answer: 1,
      explanation: "zero_grad() writes zeros to every gradient tensor (memory bandwidth bound). zero_grad(set_to_none=True) sets .grad = None instead. PyTorch checks for None before allocating gradient memory in backward, saving a full zero-fill. On large models, this can save 5-10% training time."
    }
  ]
};
