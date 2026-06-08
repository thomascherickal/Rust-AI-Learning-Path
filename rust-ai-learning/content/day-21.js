export default {
  day: 21,
  date: "2026-07-06",
  phase: 2,
  week: 5,
  weekday: "Monday",
  type: "project",
  title: "PROJECT 9: PyTorch Fundamentals — Tensors, Autograd & nn.Module",
  shortTitle: "PyTorch Basics",
  description: "Master PyTorch from the ground up: tensors, automatic differentiation, nn.Module, and your first training loop.",
  topics: ["pytorch", "tensors", "autograd", "nn-module", "optim", "backward", "gradient"],
  estimatedTime: "4 hours",
  difficulty: "beginner",
  techPills: ["pytorch", "python"],

  objectives: [
    "Create, manipulate, and operate on PyTorch tensors — including GPU transfers",
    "Understand autograd: how .backward() computes gradients automatically",
    "Build neural networks using nn.Module and nn.Sequential",
    "Write a complete training loop from scratch using torch.optim",
    "Evaluate model performance and save/load checkpoints",
    "Understand the PyTorch vs TensorFlow design philosophy"
  ],

  theory: `
<h3>PyTorch vs TensorFlow: Philosophy</h3>
<p>PyTorch uses <strong>dynamic computation graphs</strong> (define-by-run). Every forward pass builds the graph fresh — making debugging with standard Python tools natural. TensorFlow 2.x bridged this gap with eager mode, but PyTorch's design is more Pythonic throughout.</p>

<pre><code class="language-python">import torch
import torch.nn as nn
import torch.optim as optim
import numpy as np

# ─── DEVICE SETUP ─────────────────────────────────────────────
device = torch.device("cuda" if torch.cuda.is_available() else
                      "mps"  if torch.backends.mps.is_available() else "cpu")
print(f"Using: {device}")

# ─── TENSORS ──────────────────────────────────────────────────
# Creation
scalar = torch.tensor(3.14)
vector = torch.tensor([1., 2., 3.])
matrix = torch.randn(3, 4)           # Random normal
zeros  = torch.zeros(2, 3)
ones   = torch.ones(2, 3, dtype=torch.float32)
arange = torch.arange(0, 10, step=2)  # [0, 2, 4, 6, 8]

# Properties
print(f"Shape: {matrix.shape}")      # torch.Size([3, 4])
print(f"dtype: {matrix.dtype}")      # torch.float32
print(f"device: {matrix.device}")    # cpu

# Operations — NumPy-like
a = torch.randn(3, 4)
b = torch.randn(4, 5)
c = a @ b                 # Matrix multiply [3,5]
d = a + a                 # Element-wise
e = torch.sum(a, dim=1)   # Sum along dim [3]

# GPU transfer
if device.type == "cuda":
    a_gpu = a.to(device)
    # Or: a_gpu = a.cuda()

# NumPy interop (CPU tensors only)
arr = np.array([1., 2., 3.])
t = torch.from_numpy(arr)      # Shares memory!
back = t.numpy()               # Back to numpy
</code></pre>

<h3>Autograd — Automatic Differentiation</h3>
<pre><code class="language-python"># requires_grad=True tells PyTorch to track operations on this tensor
x = torch.tensor(3.0, requires_grad=True)
y = x ** 2 + 2 * x + 1  # y = (x+1)^2

y.backward()  # Compute dy/dx
print(x.grad)  # dy/dx = 2x + 2 = 8.0

# Multi-variable gradients
x = torch.tensor([1., 2., 3.], requires_grad=True)
loss = (x ** 2).sum()  # loss = 1 + 4 + 9 = 14
loss.backward()
print(x.grad)  # dloss/dx = 2x = [2., 4., 6.]

# Stop gradient tracking for inference
with torch.no_grad():
    pred = model(x_test)  # No grad computation — faster!

# Or use tensor.detach() to get a non-grad copy
y_detached = y.detach()
</code></pre>

<h3>nn.Module — Building Blocks of Every PyTorch Model</h3>
<pre><code class="language-python">import torch.nn as nn
import torch.nn.functional as F

# Simple MLP
class MLP(nn.Module):
    def __init__(self, in_features: int, hidden: int, out_features: int, dropout: float = 0.1):
        super().__init__()
        # All nn.* objects registered here become "parameters"
        self.net = nn.Sequential(
            nn.Linear(in_features, hidden),
            nn.BatchNorm1d(hidden),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(hidden, hidden // 2),
            nn.BatchNorm1d(hidden // 2),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(hidden // 2, out_features),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.net(x)  # nn.Sequential calls each module in order

model = MLP(784, 512, 10, dropout=0.2).to(device)
print(f"Parameters: {sum(p.numel() for p in model.parameters()):,}")

# model.train() — enables Dropout + BatchNorm training behavior
# model.eval()  — disables Dropout, uses running BN stats (always set for inference!)
</code></pre>

<h3>Complete PyTorch Training Loop</h3>
<pre><code class="language-python">import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset
from torchvision import datasets, transforms

# ── Data ──────────────────────────────────────────────────────
transform = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize((0.1307,), (0.3081,)),  # MNIST mean/std
])

train_data = datasets.MNIST("data/", train=True,  download=True, transform=transform)
test_data  = datasets.MNIST("data/", train=False, download=True, transform=transform)

# Flatten 28x28 -> 784 for MLP
class FlattenDataset(torch.utils.data.Dataset):
    def __init__(self, dataset): self.d = dataset
    def __len__(self): return len(self.d)
    def __getitem__(self, i):
        x, y = self.d[i]
        return x.view(-1), y  # [1, 28, 28] -> [784]

train_loader = DataLoader(FlattenDataset(train_data), batch_size=256, shuffle=True,
                          num_workers=2, pin_memory=True)
test_loader  = DataLoader(FlattenDataset(test_data),  batch_size=512, shuffle=False,
                          num_workers=2)

# ── Model, Loss, Optimizer ─────────────────────────────────────
model = MLP(784, 512, 10).to(device)
criterion = nn.CrossEntropyLoss()
optimizer = optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-4)
scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=20)

# ── Training ──────────────────────────────────────────────────
def train_epoch(model, loader, criterion, optimizer):
    model.train()
    total_loss, correct, total = 0.0, 0, 0
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        optimizer.zero_grad()           # Clear old gradients!
        logits = model(x)               # Forward pass
        loss = criterion(logits, y)     # Compute loss
        loss.backward()                 # Backprop: compute gradients
        nn.utils.clip_grad_norm_(model.parameters(), 1.0)  # Clip gradients
        optimizer.step()                # Update weights
        total_loss += loss.item() * x.size(0)
        correct    += (logits.argmax(1) == y).sum().item()
        total      += x.size(0)
    return total_loss / total, correct / total

@torch.no_grad()
def evaluate(model, loader):
    model.eval()
    correct, total = 0, 0
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        correct += (model(x).argmax(1) == y).sum().item()
        total += x.size(0)
    return correct / total

# ── Run ───────────────────────────────────────────────────────
best_acc, best_epoch = 0.0, 0
for epoch in range(1, 21):
    train_loss, train_acc = train_epoch(model, train_loader, criterion, optimizer)
    test_acc = evaluate(model, test_loader)
    scheduler.step()

    if test_acc > best_acc:
        best_acc = test_acc
        torch.save({"epoch": epoch, "state_dict": model.state_dict(),
                    "optimizer": optimizer.state_dict(), "acc": test_acc},
                   "best_mnist.pth")
    print(f"Epoch {epoch:02d} | loss={train_loss:.4f} | train_acc={train_acc:.4f} | test_acc={test_acc:.4f}")

print(f"\\nBest test accuracy: {best_acc:.4f}")  # Target: >98%

# Load checkpoint
ckpt = torch.load("best_mnist.pth", map_location=device)
model.load_state_dict(ckpt["state_dict"])
print(f"Loaded from epoch {ckpt['epoch']} with acc={ckpt['acc']:.4f}")
</code></pre>
  `,

  project: {
    icon: "🔥",
    num: 9,
    title: "PyTorch Fundamentals — MNIST Classifier",
    requirements: [
      "MLP with nn.Sequential: Linear → BatchNorm → GELU → Dropout × 2 layers",
      "Full training loop with AdamW + CosineAnnealingLR",
      "Gradient clipping (nn.utils.clip_grad_norm_)",
      "Train/val/test split with DataLoader (num_workers > 0)",
      "Final test accuracy > 98% on MNIST"
    ],
    deliverables: [
      "Working Python script producing >98% test accuracy",
      "Checkpoint saved as best_mnist.pth",
      "Training curve plot (loss + accuracy)",
      "Comparison table: GELU vs ReLU, AdamW vs Adam"
    ],
    steps: [
      "pip install torch torchvision matplotlib",
      "Load MNIST with torchvision.datasets.MNIST",
      "Build MLP with nn.Sequential — match the architecture above",
      "Write train_epoch() and evaluate() functions",
      "Train for 20 epochs with AdamW + cosine LR",
      "Save best checkpoint with torch.save()",
      "Plot training history with matplotlib",
      "Verify >98% test accuracy"
    ]
  },

  resources: [
    { title: "PyTorch Official Tutorials", url: "https://pytorch.org/tutorials/", type: "official" },
    { title: "PyTorch Documentation", url: "https://pytorch.org/docs/stable/", type: "official" },
    { title: "PyTorch Autograd Tutorial", url: "https://pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html", type: "official" },
    { title: "Karpathy — Micrograd (understand autograd)", url: "https://github.com/karpathy/micrograd", type: "tool" },
    { title: "PyTorch nn.Module Deep Dive", url: "https://pytorch.org/docs/stable/generated/torch.nn.Module.html", type: "official" },
    { title: "Deep Learning with PyTorch (Book)", url: "https://pytorch.org/assets/deep-learning/Deep-Learning-with-PyTorch.pdf", type: "book" }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Custom nn.Module with residual connections and weight init
import torch, torch.nn as nn

class ResidualMLP(nn.Module):
    def __init__(self, dims: list[int], dropout: float = 0.1):
        super().__init__()
        self.layers = nn.ModuleList()  # Must use ModuleList, not list!
        for i in range(len(dims) - 1):
            self.layers.append(nn.Sequential(
                nn.Linear(dims[i], dims[i+1]),
                nn.LayerNorm(dims[i+1]),
                nn.GELU(),
                nn.Dropout(dropout),
            ))
        # Skip connection projections (if dims change)
        self.skips = nn.ModuleList([
            nn.Linear(dims[i], dims[i+1]) if dims[i] != dims[i+1] else nn.Identity()
            for i in range(len(dims) - 1)
        ])
        self._init_weights()

    def _init_weights(self):
        for m in self.modules():
            if isinstance(m, nn.Linear):
                nn.init.kaiming_normal_(m.weight, mode='fan_out', nonlinearity='relu')
                if m.bias is not None:
                    nn.init.zeros_(m.bias)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        for layer, skip in zip(self.layers, self.skips):
            x = layer(x) + skip(x)  # Residual: output + input
        return x
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis:</strong>
  <ol>
    <li>Why must ModuleList be used instead of a plain Python list? What does PyTorch track differently?</li>
    <li>nn.Identity() — what does it do? Why is it the right choice here vs None?</li>
    <li>The Kaiming initialization is for ReLU — but we're using GELU. Does this matter? What's the alternative?</li>
    <li>This ResidualMLP can have any depth via the dims list. What dims=[784, 512, 512, 256, 10] creates?</li>
  </ol>
</div>
  `,

  exercises: [
    {
      title: "Implement Learning Rate Finder",
      description: "Implement the LR Range Test (Leslie Smith, 2015): train for 100 iterations while exponentially increasing LR from 1e-7 to 10. Plot loss vs LR. The optimal LR is just before the loss diverges. (This is how fast.ai's lr_find works.)",
      hint: "Use optimizer.param_groups[0]['lr'] = new_lr to change LR each step. Log with a list. Plot with matplotlib."
    },
    {
      title: "Profile with torch.profiler",
      description: "Add torch.profiler.profile() context manager to your training loop. Record 5 training steps and print the top 10 operations by CUDA time. Identify the bottleneck.",
      hint: "from torch.profiler import profile, record_function, ProfilerActivity. Use on_trace_ready=torch.profiler.tensorboard_trace_handler('./profiler_logs')."
    }
  ],

  quiz: [
    {
      question: "Why must you call optimizer.zero_grad() before loss.backward() in each training step?",
      options: [
        "It's a convention — PyTorch doesn't actually require it",
        "PyTorch accumulates (adds) gradients by default — without zeroing, gradients from previous batches are included in the current update",
        "It prevents memory leaks from the computation graph",
        "zero_grad() also resets the model weights"
      ],
      answer: 1,
      explanation: "PyTorch accumulates gradients into .grad tensors (adds them). This is intentional — it allows gradient accumulation for large batch simulation. But for standard training, you want fresh gradients each step. Call zero_grad() first, then backward(), then step(). Forgetting zero_grad() is one of the most common PyTorch bugs!"
    },
    {
      question: "What is the purpose of model.eval() before inference?",
      options: [
        "It switches the model to GPU mode for faster inference",
        "It disables Dropout (no random neuron dropping) and makes BatchNorm use accumulated running statistics instead of batch statistics",
        "It makes the model read-only, preventing accidental weight updates",
        "It reduces memory usage by freeing the computation graph"
      ],
      answer: 1,
      explanation: "model.eval() sets a flag that changes behavior of specific layers: Dropout becomes a pass-through (no random dropping), and BatchNorm uses its running mean/variance (accumulated during training) instead of the current batch stats. Forgetting model.eval() is a classic bug — your model appears to perform worse than it really is."
    }
  ]
};
