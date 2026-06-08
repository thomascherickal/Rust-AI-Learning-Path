export default {
  day: 25, date: "2026-07-10", phase: 2, week: 5, weekday: "Friday",
  type: "lesson", title: "PyTorch Lightning: Production Training Framework",
  shortTitle: "Lightning Framework", difficulty: "intermediate",
  estimatedTime: "3 hours", techPills: ["pytorch", "python"],
  topics: ["lightning", "trainer", "lightning-module", "callbacks", "logging", "distributed"],
  description: "Scale your PyTorch experiments with Lightning's clean, reproducible training framework — used by Meta, Salesforce, and leading AI labs.",
  objectives: [
    "Restructure PyTorch code into a LightningModule",
    "Use the Trainer with configurable precision, devices, and strategy",
    "Implement Lightning callbacks: ModelCheckpoint, EarlyStopping, LearningRateMonitor",
    "Log to TensorBoard and W&B automatically",
    "Enable multi-GPU training by changing one line",
    "Use LightningDataModule for clean data separation"
  ],
  theory: `
<h3>From Raw PyTorch to Lightning</h3>
<p>Lightning separates "research code" (model, loss, optimizer) from "engineering code" (training loop, logging, distributed). You write the what; Lightning handles the how.</p>

<pre><code class="language-python">import torch
import torch.nn as nn
import lightning as L
from torchmetrics import Accuracy
from torch.utils.data import DataLoader, random_split
from torchvision import datasets, transforms

# ─── LightningModule: Your Model + Training Logic ──────────────
class MNISTClassifier(L.LightningModule):
    def __init__(self, hidden=512, dropout=0.2, lr=1e-3, weight_decay=1e-4):
        super().__init__()
        self.save_hyperparameters()  # Saves all __init__ args to self.hparams!

        self.net = nn.Sequential(
            nn.Linear(784, hidden), nn.BatchNorm1d(hidden), nn.GELU(), nn.Dropout(dropout),
            nn.Linear(hidden, hidden//2), nn.GELU(),
            nn.Linear(hidden//2, 10),
        )
        self.loss_fn = nn.CrossEntropyLoss()
        self.train_acc = Accuracy(task="multiclass", num_classes=10)
        self.val_acc   = Accuracy(task="multiclass", num_classes=10)

    def forward(self, x): return self.net(x)

    def training_step(self, batch, batch_idx):
        x, y = batch
        logits = self(x.view(x.size(0), -1))  # Flatten
        loss = self.loss_fn(logits, y)
        self.train_acc(logits, y)
        # self.log() handles everything: TensorBoard, W&B, progress bar
        self.log("train/loss", loss, on_step=True, on_epoch=True, prog_bar=True)
        self.log("train/acc", self.train_acc, on_epoch=True, prog_bar=True)
        return loss

    def validation_step(self, batch, batch_idx):
        x, y = batch
        logits = self(x.view(x.size(0), -1))
        loss = self.loss_fn(logits, y)
        self.val_acc(logits, y)
        self.log("val/loss", loss, prog_bar=True)
        self.log("val/acc", self.val_acc, prog_bar=True)

    def configure_optimizers(self):
        opt = torch.optim.AdamW(self.parameters(), lr=self.hparams.lr,
                                weight_decay=self.hparams.weight_decay)
        sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=20)
        return {"optimizer": opt, "lr_scheduler": {"scheduler": sched, "monitor": "val/loss"}}


# ─── LightningDataModule: Clean Data Separation ────────────────
class MNISTDataModule(L.LightningDataModule):
    def __init__(self, batch_size=256, num_workers=4):
        super().__init__()
        self.save_hyperparameters()
        self.transform = transforms.Compose([transforms.ToTensor(), transforms.Normalize((0.1307,), (0.3081,))])

    def setup(self, stage=None):
        full = datasets.MNIST("data/", train=True, download=True, transform=self.transform)
        self.train_ds, self.val_ds = random_split(full, [55000, 5000])
        self.test_ds = datasets.MNIST("data/", train=False, download=True, transform=self.transform)

    def train_dataloader(self): return DataLoader(self.train_ds, batch_size=self.hparams.batch_size, shuffle=True, num_workers=self.hparams.num_workers, pin_memory=True)
    def val_dataloader(self):   return DataLoader(self.val_ds,   batch_size=self.hparams.batch_size, num_workers=self.hparams.num_workers)
    def test_dataloader(self):  return DataLoader(self.test_ds,  batch_size=self.hparams.batch_size, num_workers=self.hparams.num_workers)


# ─── TRAINER ──────────────────────────────────────────────────
model = MNISTClassifier(hidden=512, dropout=0.2, lr=1e-3)
dm    = MNISTDataModule(batch_size=256, num_workers=4)

from lightning.pytorch.callbacks import (
    ModelCheckpoint, EarlyStopping, LearningRateMonitor, RichProgressBar
)
from lightning.pytorch.loggers import TensorBoardLogger

trainer = L.Trainer(
    max_epochs=30,
    accelerator="auto",          # auto-detects GPU/MPS/CPU
    devices="auto",
    precision="16-mixed",        # Automatic mixed precision!
    callbacks=[
        ModelCheckpoint(dirpath="checkpoints/", filename="{epoch:02d}-{val/acc:.4f}",
                        monitor="val/acc", mode="max", save_top_k=3),
        EarlyStopping(monitor="val/acc", patience=5, mode="max"),
        LearningRateMonitor(logging_interval="step"),
        RichProgressBar(),
    ],
    logger=TensorBoardLogger("tb_logs/", name="mnist"),
    log_every_n_steps=10,
    gradient_clip_val=1.0,       # Gradient clipping built-in!
)

trainer.fit(model, dm)
trainer.test(model, dm, ckpt_path="best")

# Scale to multi-GPU with one change:
# L.Trainer(devices=4, strategy="ddp", ...)  # DistributedDataParallel across 4 GPUs!
</code></pre>
  `,
  resources: [
    { title: "Lightning Documentation", url: "https://lightning.ai/docs/pytorch/stable/", type: "official" },
    { title: "Lightning LightningModule Guide", url: "https://lightning.ai/docs/pytorch/stable/common/lightning_module.html", type: "official" },
    { title: "Lightning Callbacks", url: "https://lightning.ai/docs/pytorch/stable/extensions/callbacks.html", type: "official" },
    { title: "Multi-GPU Training Guide", url: "https://lightning.ai/docs/pytorch/stable/accelerators/gpu_intermediate.html", type: "official" }
  ],
  exercises: [
    { title: "Hyperparameter Sweep", description: "Use Lightning's built-in hyperparameter sweep with Optuna. Define search space: hidden=[128,256,512,1024], dropout=[0.1,0.2,0.3,0.4], lr=[1e-4,1e-3,1e-2]. Run 20 trials and report the best configuration found.", hint: "from lightning.pytorch.tuner import Tuner. Or use optuna directly with an objective function that creates a Trainer." },
    { title: "Custom Callback", description: "Write a Lightning Callback that logs a confusion matrix image to TensorBoard after every validation epoch. Use sklearn confusion_matrix and matplotlib to generate the heatmap.", hint: "Override on_validation_epoch_end(trainer, pl_module). Use trainer.logger.experiment.add_image()." }
  ],
  aiCode: `
<pre><code class="language-python"># AI-generated: Stochastic Weight Averaging (SWA) with Lightning
from torch.optim.swa_utils import AveragedModel, SWALR
import lightning as L

class SWACallback(L.Callback):
    def __init__(self, swa_start_epoch=10, swa_lr=0.005):
        self.swa_start = swa_start_epoch
        self.swa_lr = swa_lr

    def on_train_epoch_start(self, trainer, pl_module):
        if trainer.current_epoch == self.swa_start:
            self.swa_model = AveragedModel(pl_module)
            self.swa_sched = SWALR(trainer.optimizers[0], swa_lr=self.swa_lr)

    def on_train_epoch_end(self, trainer, pl_module):
        if trainer.current_epoch >= self.swa_start:
            self.swa_model.update_parameters(pl_module)
            self.swa_sched.step()

    def on_train_end(self, trainer, pl_module):
        # Update BN statistics for SWA model
        from torch.optim.swa_utils import update_bn
        update_bn(trainer.datamodule.train_dataloader(), self.swa_model)
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — SWA:</strong>
  <ol>
    <li>What is Stochastic Weight Averaging? Why does it often improve generalization?</li>
    <li>Why does the SWA model need BN statistics updated (update_bn) separately at the end?</li>
    <li>This callback doesn't replace the main model for validation — how would you evaluate the SWA model?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "What is the main advantage of LightningModule.save_hyperparameters()?",
    options: [
      "It saves model weights automatically",
      "It stores all __init__ arguments in self.hparams and includes them in checkpoints, enabling perfect model reconstruction from a checkpoint file",
      "It uploads hyperparameters to W&B automatically",
      "It validates hyperparameter types at runtime"
    ],
    answer: 1,
    explanation: "save_hyperparameters() captures all constructor arguments into self.hparams. When you load a Lightning checkpoint, it calls MyModule(**checkpoint['hyper_parameters']) to recreate the model with the exact same architecture — without needing to manually track and pass hyperparameters."
  }]
};
