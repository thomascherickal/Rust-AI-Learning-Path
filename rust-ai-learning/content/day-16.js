// ═══════════════════════════════════════════════════════════════
// DAY 16 — PyTorch Foundations: Tensors, Autograd & Neural Networks
// Phase 2, Week 4 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 16, phase: 2, week: 4,
  weekday: "Friday",
  type: "lesson",
  title: "PyTorch Foundations: Tensors, Autograd & Neural Networks",
  shortTitle: "PyTorch Foundations",
  description: "Master PyTorch tensors, automatic differentiation, nn.Module, and build your first neural classifier with AdamW optimization.",
  topics: ["pytorch", "tensors", "autograd", "nn-module", "loss-functions", "optimizers"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["pytorch", "python"],

  objectives: [
    "Create, reshape, and perform operations on PyTorch tensors on CPU and GPU",
    "Explain the dynamic computation graph and how autograd tracks gradients",
    "Build multi-layer classifiers using nn.Sequential and nn.Module subclassing",
    "Configure AdamW optimizer with weight decay and learning rate scheduling",
    "Apply gradient clipping and inspect gradient norms during training",
    "Save and load model state_dicts for checkpointing"
  ],

  theory: `<h3>Why PyTorch Dominates AI Engineering</h3>
<p>PyTorch's define-by-run (eager) computation graph lets you write pure Python — breakpoints, print statements, and debuggers all work normally. It powers GPT-4, LLaMA, Gemini research, and 70%+ of ML papers.</p>

<h3>Tensors — The Core Abstraction</h3>
<pre><code class="language-python">import torch

# Creation
t = torch.tensor([[1.0, 2.0],[3.0, 4.0]])
z = torch.zeros(3, 4)
r = torch.randn(2, 3)        # Normal distribution

# Shape manipulation
print(t.shape)               # torch.Size([2, 2])
t2 = t.view(4, 1)            # Reshape (shares memory)
t3 = t.unsqueeze(0)          # Add dim → [1, 2, 2]
t4 = t.squeeze(0)            # Remove size-1 dim

# GPU acceleration
device = "cuda" if torch.cuda.is_available() else "cpu"
t = t.to(device)
a = torch.randn(1024, 1024, device=device)
b = torch.randn(1024, 1024, device=device)
c = a @ b                    # Matrix multiply on GPU</code></pre>

<h3>Autograd — Automatic Differentiation</h3>
<pre><code class="language-python">import torch

x = torch.tensor(2.0, requires_grad=True)
y = x**2 + 3*x + 1          # y = x^2 + 3x + 1
y.backward()
print(x.grad)                # tensor(7.) — dy/dx = 2x+3 at x=2

# Multi-variable
x = torch.randn(4, requires_grad=True)
loss = (x**2).sum()
loss.backward()
print(x.grad)                # 2*x elementwise

# Disable tracking for inference
with torch.no_grad():
    out = x * 2              # No grad overhead</code></pre>

<h3>nn.Module — Building Neural Networks</h3>
<pre><code class="language-python">import torch.nn as nn
import torch.optim as optim

class MLPClassifier(nn.Module):
    def __init__(self, in_dim: int, hidden: int, n_classes: int):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_dim, hidden),
            nn.BatchNorm1d(hidden),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(hidden, hidden // 2),
            nn.ReLU(),
            nn.Linear(hidden // 2, n_classes)
        )
    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.net(x)

model = MLPClassifier(784, 256, 10).to(device)
print(f"Params: {sum(p.numel() for p in model.parameters()):,}")

# Training step
criterion = nn.CrossEntropyLoss()
optimizer = optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-4)

model.train()
optimizer.zero_grad(set_to_none=True)    # More efficient than zero_grad()
logits = model(torch.randn(32, 784, device=device))
labels = torch.randint(0, 10, (32,), device=device)
loss = criterion(logits, labels)
loss.backward()
torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
optimizer.step()
print(f"Loss: {loss.item():.4f}")

# Save / load checkpoint
torch.save({"epoch": 1, "model": model.state_dict(), "opt": optimizer.state_dict()}, "ckpt.pt")
ckpt = torch.load("ckpt.pt", map_location=device)
model.load_state_dict(ckpt["model"])</code></pre>

<div class="info-box tip">💡 <strong>set_to_none=True</strong> in zero_grad() sets gradients to None instead of zero — it's more memory-efficient since no gradient tensor is allocated for parameters that didn't participate in the forward pass.</div>`,

  resources: [
    { title: "PyTorch Docs \u2014 torch.Tensor", url: "https://pytorch.org/docs/stable/tensors.html", type: "official" },
    { title: "PyTorch Autograd Tutorial", url: "https://pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html", type: "official" },
    { title: "PyTorch nn.Module Docs", url: "https://pytorch.org/docs/stable/generated/torch.nn.Module.html", type: "official" },
    { title: "AdamW Paper (Loshchilov & Hutter)", url: "https://arxiv.org/abs/1711.05101", type: "paper" },
    { title: "PyTorch Performance Tuning Guide", url: "https://pytorch.org/tutorials/recipes/recipes/tuning_guide.html", type: "official" },
    { title: "PyTorch Deep Learning: A 60 Minute Blitz", url: "https://pytorch.org/tutorials/beginner/deep_learning_60min_blitz.html", type: "official" },
    { title: "PyTorch nn.Sequential Docs", url: "https://pytorch.org/docs/stable/generated/torch.nn.Sequential.html", type: "official" },
    { title: "PyTorch torch.optim Docs", url: "https://pytorch.org/docs/stable/optim.html", type: "official" },
    { title: "PyTorch Saving & Loading Models Tutorial", url: "https://pytorch.org/tutorials/beginner/saving_loading_models.html", type: "official" },
    { title: "PyTorch clip_grad_norm_ Docs", url: "https://pytorch.org/docs/stable/generated/torch.nn.utils.clip_grad_norm_.html", type: "official" }
  ],

  exercises: [
    { title: "Build a Binary Classifier", description: "Build an MLPClassifier(2, 64, 2) for XOR classification. Generate 1000 XOR samples (two concentric rings), train for 50 epochs, and print train accuracy.", hint: "Use sklearn.datasets.make_circles(n_samples=1000, noise=0.1) for data. Accuracy = (preds == labels).float().mean()" },
    { title: "Gradient Flow Inspection", description: "After a backward() pass, print the gradient norm of each named parameter using model.named_parameters(). Identify which layers have the largest gradients.", hint: "Use p.grad.norm().item() for each parameter p if p.grad is not None." }
  ],

  quiz: [
    { question: "What does `optimizer.zero_grad(set_to_none=True)` do differently from the default?", options: ["It skips the zero_grad step entirely", "It sets gradient tensors to None instead of zero, saving memory allocation", "It applies L2 regularisation", "It resets the learning rate"], answer: 1, explanation: "Setting gradients to None means no tensor memory is allocated for parameters with no gradient. This is more memory-efficient than filling gradient tensors with zeros." },
    { question: "Why is gradient clipping (`clip_grad_norm_`) important during training?", options: ["It speeds up convergence", "It prevents exploding gradients that destabilise training, especially in RNNs and deep transformers", "It reduces the loss automatically", "It replaces the need for batch normalisation"], answer: 1, explanation: "Exploding gradients cause parameter updates to become enormous, crashing training. Clipping caps the global gradient norm so updates remain stable without changing the gradient direction." }
  ]
};
