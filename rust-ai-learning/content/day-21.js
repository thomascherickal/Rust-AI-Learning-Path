// ═══════════════════════════════════════════════════════════════
// DAY 21 — PyTorch Training Loops, Optimizers, Schedulers & Checkpointing
// Phase 2, Week 5 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 21, phase: 2, week: 5,
  weekday: "Friday",
  type: "lesson",
  title: "PyTorch Training Loops, Optimizers, Schedulers & Checkpointing",
  shortTitle: "Training Loops & Optimizers",
  description: "Write production-grade PyTorch training loops with learning rate scheduling, gradient accumulation, mixed precision, experiment metrics, and robust checkpoint recovery.",
  topics: ["training-loop", "lr-scheduler", "mixed-precision", "gradient-accumulation", "early-stopping", "checkpointing"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["pytorch", "python"],

  objectives: [
    "Write a complete train/eval loop with per-epoch metrics tracking",
    "Apply learning rate schedulers: CosineAnnealingLR, OneCycleLR, ReduceLROnPlateau",
    "Implement gradient accumulation to simulate large batch sizes on limited GPU memory",
    "Use torch.cuda.amp for automatic mixed precision (AMP) FP16 training",
    "Implement early stopping and best-model checkpointing logic",
    "Log metrics with tqdm progress bars and structured JSON run logs"
  ],

  theory: `<h3>Production Training Loop Pattern</h3>
<pre><code class="language-python">import torch, math, json
from torch.cuda.amp import GradScaler, autocast
from torch.optim.lr_scheduler import OneCycleLR
from tqdm import tqdm

def train_epoch(model, loader, optimizer, scheduler, scaler, device):
    model.train()
    total_loss, correct, total = 0.0, 0, 0
    for batch in tqdm(loader, desc="Train", leave=False):
        x, y = batch[0].to(device), batch[1].to(device)
        with autocast(device_type="cuda"):         # FP16 forward pass
            logits = model(x)
            loss   = criterion(logits, y)
        scaler.scale(loss).backward()
        scaler.unscale_(optimizer)
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        scaler.step(optimizer)
        scaler.update()
        optimizer.zero_grad(set_to_none=True)
        scheduler.step()                           # OneCycleLR steps per batch
        total_loss += loss.item() * y.size(0)
        correct    += (logits.argmax(1) == y).sum().item()
        total      += y.size(0)
    return total_loss / total, correct / total</code></pre>

<h3>Gradient Accumulation — Large Effective Batch Sizes</h3>
<pre><code class="language-python">ACCUM_STEPS = 4     # Simulate batch_size * 4 without extra GPU memory

model.train()
optimizer.zero_grad(set_to_none=True)
for step, (x, y) in enumerate(loader):
    x, y = x.to(device), y.to(device)
    with autocast(device_type="cuda"):
        loss = criterion(model(x), y) / ACCUM_STEPS   # Scale loss
    scaler.scale(loss).backward()

    if (step + 1) % ACCUM_STEPS == 0:
        scaler.unscale_(optimizer)
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        scaler.step(optimizer)
        scaler.update()
        optimizer.zero_grad(set_to_none=True)</code></pre>

<h3>Learning Rate Schedulers</h3>
<pre><code class="language-python">from torch.optim.lr_scheduler import CosineAnnealingLR, ReduceLROnPlateau, OneCycleLR

# OneCycleLR — best for single-run training (fast convergence)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-4)
scheduler = OneCycleLR(optimizer, max_lr=1e-3,
                       steps_per_epoch=len(train_loader), epochs=20,
                       pct_start=0.1, anneal_strategy="cos")

# CosineAnnealingLR — smooth decay without plateau detection
scheduler = CosineAnnealingLR(optimizer, T_max=20, eta_min=1e-6)

# ReduceLROnPlateau — adaptive (good for val_loss plateau)
scheduler = ReduceLROnPlateau(optimizer, mode="min", factor=0.5, patience=3)
# Call after each epoch: scheduler.step(val_loss)</code></pre>

<h3>Early Stopping & Best Model Checkpointing</h3>
<pre><code class="language-python">class EarlyStopper:
    def __init__(self, patience=5, min_delta=1e-4):
        self.patience = patience; self.min_delta = min_delta
        self.counter = 0; self.best_loss = float("inf")

    def should_stop(self, val_loss: float) -> bool:
        if val_loss < self.best_loss - self.min_delta:
            self.best_loss = val_loss; self.counter = 0
        else:
            self.counter += 1
        return self.counter >= self.patience

stopper = EarlyStopper(patience=7)
best_acc = 0.0
history = []

for epoch in range(100):
    tr_loss, tr_acc = train_epoch(model, train_loader, optimizer, scheduler, scaler, device)
    val_loss, val_acc = eval_epoch(model, val_loader, device)
    scheduler.step(val_loss)  # ReduceLROnPlateau

    history.append({"epoch": epoch, "tr_loss": tr_loss, "val_loss": val_loss,
                     "tr_acc": tr_acc, "val_acc": val_acc, "lr": optimizer.param_groups[0]["lr"]})

    if val_acc > best_acc:
        best_acc = val_acc
        torch.save({"epoch": epoch, "model": model.state_dict(),
                    "opt": optimizer.state_dict(), "val_acc": val_acc}, "best_ckpt.pt")

    if stopper.should_stop(val_loss):
        print(f"Early stop at epoch {epoch}. Best val_acc: {best_acc:.4f}")
        break

json.dump(history, open("run_log.json", "w"), indent=2)</code></pre>

<div class="info-box tip">💡 <strong>AMP Memory Savings:</strong> Automatic Mixed Precision (AMP) stores activations in FP16 (half the memory) while keeping a master copy of weights in FP32. On modern GPUs with Tensor Cores, this doubles throughput and halves VRAM usage with zero accuracy loss.</div>`,

  resources: [
    { title: "PyTorch AMP \u2014 Automatic Mixed Precision", url: "https://pytorch.org/docs/stable/amp.html", type: "official" },
    { title: "PyTorch Optim Documentation", url: "https://pytorch.org/docs/stable/optim.html", type: "official" },
    { title: "OneCycleLR Paper (Smith & Topin)", url: "https://arxiv.org/abs/1708.07120", type: "paper" },
    { title: "Gradient Accumulation Explained", url: "https://huggingface.co/docs/accelerate/usage_guides/gradient_accumulation", type: "article" },
    { title: "tqdm Documentation", url: "https://tqdm.github.io/", type: "tool" },
    { title: "PyTorch AMP Recipe Tutorial", url: "https://pytorch.org/tutorials/recipes/recipes/amp_recipe.html", type: "tutorial" },
    { title: "PyTorch Gradient Clipping Docs", url: "https://pytorch.org/docs/stable/generated/torch.nn.utils.clip_grad_norm_.html", type: "official" },
    { title: "CosineAnnealingLR Documentation", url: "https://pytorch.org/docs/stable/generated/torch.optim.lr_scheduler.CosineAnnealingLR.html", type: "official" },
    { title: "ReduceLROnPlateau Documentation", url: "https://pytorch.org/docs/stable/generated/torch.optim.lr_scheduler.ReduceLROnPlateau.html", type: "official" },
    { title: "Saving and Loading Models Tutorial", url: "https://pytorch.org/tutorials/beginner/saving_loading_models.html", type: "tutorial" }
  ],

  exercises: [
    { title: "Full training run with AMP", description: "Train a ResNet-18 (torchvision.models.resnet18) on CIFAR-10 for 10 epochs using AMP, OneCycleLR, gradient clipping, and early stopping. Log val_acc per epoch and save the best checkpoint.", hint: "Use torchvision.datasets.CIFAR10 with standard augmentation. target num_classes=10 (modify fc layer)." },
    { title: "Benchmark AMP speedup", description: "Train the same model for 3 epochs with and without AMP. Record time per epoch and peak GPU memory (torch.cuda.max_memory_allocated()). Print the speedup ratio.", hint: "Reset memory stats before each run with torch.cuda.reset_peak_memory_stats()." }
  ],

  quiz: [
    { question: "What does `autocast(device_type='cuda')` do during training?", options: ["It moves the model to CUDA", "It automatically casts eligible operations to FP16 precision, reducing memory and increasing compute throughput on Tensor Core GPUs", "It disables gradient tracking", "It enables multi-GPU parallelism"], answer: 1, explanation: "autocast identifies operations that can safely run in FP16 (matmuls, convolutions) and casts their inputs automatically. Loss scaling via GradScaler compensates for FP16's reduced dynamic range." },
    { question: "Why does gradient accumulation enable larger effective batch sizes?", options: ["It copies gradients across GPUs", "It accumulates gradients over multiple mini-batches before applying optimizer.step(), so the weight update reflects a sum of gradients equivalent to a larger batch", "It increases GPU memory", "It averages weights across layers"], answer: 1, explanation: "By accumulating gradients over N steps and dividing loss by N, we simulate training with N*batch_size samples without storing all of them in GPU memory simultaneously." }
  ]
};
