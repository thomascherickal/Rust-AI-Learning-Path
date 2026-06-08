export default {
  day: 55, date: "2026-08-21", phase: 3, week: 11, weekday: "Friday",
  type: "lesson", title: "PyTorch 2.0: torch.compile, CUDA Graphs & Triton",
  shortTitle: "PyTorch 2.0 Advanced", difficulty: "expert",
  estimatedTime: "4 hours", techPills: ["pytorch", "python"],
  topics: ["torch-compile", "cuda-graphs", "triton", "dynamo", "aot-autograd", "performance"],
  description: "Unlock PyTorch 2.0's revolutionary compiler stack for maximum training and inference performance — from torch.compile to custom Triton kernels.",

  objectives: [
    "Understand the PyTorch 2.0 compiler stack: Dynamo, AOT Autograd, Inductor",
    "Apply torch.compile to training and inference loops for 2–4x speedups",
    "Use CUDA Graphs to eliminate CPU overhead in inference",
    "Write a simple custom Triton kernel and call it from PyTorch",
    "Profile compiled models with torch.profiler to find remaining bottlenecks",
    "Know when torch.compile helps, when it hurts, and how to debug graph breaks"
  ],

  theory: `
<h3>The PyTorch 2.0 Compiler Stack</h3>
<pre><code class="language-text">Python model
     │
     ▼  TorchDynamo (captures bytecode → FX graph)
FX Graph
     │
     ▼  AOTAutograd (differentiation on the graph)
Joint Forward+Backward Graph
     │
     ▼  Inductor (generates optimized CPU/CUDA/Triton code)
Compiled Kernel
</code></pre>

<h3>torch.compile: The One-Line Speedup</h3>
<pre><code class="language-python">import torch
import torch.nn as nn
import time

class TransformerBlock(nn.Module):
    def __init__(self, d_model=512, nhead=8, ffn_dim=2048):
        super().__init__()
        self.attn = nn.MultiheadAttention(d_model, nhead, batch_first=True)
        self.ff   = nn.Sequential(
            nn.Linear(d_model, ffn_dim), nn.GELU(),
            nn.Linear(ffn_dim, d_model),
        )
        self.norm1 = nn.LayerNorm(d_model)
        self.norm2 = nn.LayerNorm(d_model)

    def forward(self, x):
        attn_out, _ = self.attn(x, x, x)
        x = self.norm1(x + attn_out)
        x = self.norm2(x + self.ff(x))
        return x

device = "cuda" if torch.cuda.is_available() else "cpu"
model  = TransformerBlock().to(device)
x      = torch.randn(32, 128, 512, device=device)

# Eager (baseline)
def benchmark(fn, x, n=100):
    # Warmup
    for _ in range(10): fn(x)
    torch.cuda.synchronize()
    t0 = time.perf_counter()
    for _ in range(n): fn(x)
    torch.cuda.synchronize()
    return (time.perf_counter() - t0) / n * 1000  # ms

eager_ms = benchmark(model, x)

# ── torch.compile: choose backend ─────────────────────────────
compiled_model = torch.compile(
    model,
    backend="inductor",          # default; also "eager", "aot_eager"
    mode="reduce-overhead",      # "default" | "reduce-overhead" | "max-autotune"
    fullgraph=False,             # True = fail on graph breaks (strict mode)
    dynamic=False,               # True = support variable input shapes
)
compiled_ms = benchmark(compiled_model, x)

print(f"Eager:    {eager_ms:.2f} ms")
print(f"Compiled: {compiled_ms:.2f} ms  ({eager_ms/compiled_ms:.1f}x faster)")
</code></pre>

<h3>Understanding Graph Breaks</h3>
<pre><code class="language-python">import torch._dynamo as dynamo

# Graph break: Dynamo can't trace this
def bad_forward(x):
    if x.sum() > 0:    # Data-dependent control flow → BREAK
        return x * 2
    return x

# Fix 1: use torch.where (stays in graph)
def good_forward(x):
    return torch.where(x.sum() > 0, x * 2, x)

# Fix 2: torch.cond (for complex branching in compile)
from torch._higher_order_ops import cond

# Inspect what breaks your model
torch._dynamo.reset()
explanation = dynamo.explain(model)(x)
print(explanation)  # Shows graph breaks and why

# Strict mode: error on any break
try:
    strict_model = torch.compile(model, fullgraph=True)
    strict_model(x)
except torch._dynamo.exc.Unsupported as e:
    print(f"Graph break: {e}")
</code></pre>

<h3>CUDA Graphs: Eliminate CPU Overhead</h3>
<pre><code class="language-python">import torch

# Standard inference: CPU re-launches kernels every call (high overhead)
# CUDA Graph: record GPU operations once, replay the graph cheaply

def build_cuda_graph(model, static_input):
    """Build a CUDA graph for fixed-shape inference."""
    model.eval()
    static_output = torch.empty_like(model(static_input))

    # Warmup (fills caches, allocates memory)
    s = torch.cuda.Stream()
    s.wait_stream(torch.cuda.current_stream())
    with torch.cuda.stream(s):
        for _ in range(3):
            _ = model(static_input)
    torch.cuda.current_stream().wait_stream(s)

    # Capture the graph
    g = torch.cuda.CUDAGraph()
    with torch.cuda.graph(g):
        static_output = model(static_input)

    return g, static_input, static_output

device = "cuda"
model  = TransformerBlock().to(device).eval()
static_in = torch.randn(32, 128, 512, device=device)

graph, static_in, static_out = build_cuda_graph(model, static_in)

# Replay: just copy new data into static_in, replay is nearly free
def graph_inference(new_data: torch.Tensor) -> torch.Tensor:
    static_in.copy_(new_data)
    graph.replay()
    return static_out.clone()

# Benchmark
eager_ms   = benchmark(lambda x: model(x), static_in)
graph_ms   = benchmark(lambda x: graph_inference(x), static_in)
print(f"CUDA Graph speedup: {eager_ms/graph_ms:.1f}x")
# Often 4-10x on small models where kernel launch overhead dominates
</code></pre>

<h3>Writing a Triton Kernel</h3>
<pre><code class="language-python">import triton
import triton.language as tl
import torch

# ── Simple element-wise kernel: x * scale + bias ───────────────
@triton.jit
def scale_bias_kernel(
    x_ptr, out_ptr, scale, bias,
    n_elements,
    BLOCK_SIZE: tl.constexpr,
):
    pid = tl.program_id(axis=0)
    block_start = pid * BLOCK_SIZE
    offsets = block_start + tl.arange(0, BLOCK_SIZE)
    mask = offsets < n_elements          # Boundary guard

    x = tl.load(x_ptr + offsets, mask=mask)
    out = x * scale + bias
    tl.store(out_ptr + offsets, out, mask=mask)

def scale_bias(x: torch.Tensor, scale: float, bias: float) -> torch.Tensor:
    assert x.is_cuda and x.is_contiguous()
    out = torch.empty_like(x)
    n = x.numel()
    grid = lambda meta: (triton.cdiv(n, meta['BLOCK_SIZE']),)
    scale_bias_kernel[grid](x, out, scale, bias, n, BLOCK_SIZE=1024)
    return out

# Test and benchmark
x = torch.randn(1 << 22, device="cuda")   # 4M elements
out_triton = scale_bias(x, 2.0, 1.0)
out_torch  = x * 2.0 + 1.0
assert torch.allclose(out_triton, out_torch), "Kernel result mismatch!"

# Autotune: Triton finds the best block size automatically
@triton.autotune(
    configs=[
        triton.Config({'BLOCK_SIZE': 256}),
        triton.Config({'BLOCK_SIZE': 512}),
        triton.Config({'BLOCK_SIZE': 1024}),
        triton.Config({'BLOCK_SIZE': 2048}),
    ],
    key=['n_elements'],
)
@triton.jit
def scale_bias_tuned(x_ptr, out_ptr, scale, bias, n_elements, BLOCK_SIZE: tl.constexpr):
    pid = tl.program_id(axis=0)
    offsets = pid * BLOCK_SIZE + tl.arange(0, BLOCK_SIZE)
    mask = offsets < n_elements
    x = tl.load(x_ptr + offsets, mask=mask)
    tl.store(out_ptr + offsets, x * scale + bias, mask=mask)
</code></pre>

<h3>Profiling Compiled Models</h3>
<pre><code class="language-python">from torch.profiler import profile, record_function, ProfilerActivity

with profile(
    activities=[ProfilerActivity.CPU, ProfilerActivity.CUDA],
    record_shapes=True,
    profile_memory=True,
    with_stack=True,
) as prof:
    with record_function("model_inference"):
        for _ in range(20):
            compiled_model(x)

print(prof.key_averages().table(sort_by="cuda_time_total", row_limit=15))
prof.export_chrome_trace("trace.json")  # Open in chrome://tracing
</code></pre>
  `,

  exercises: [
    {
      title: "Compile a Full Training Loop",
      description: "Take a ResNet18 training loop for CIFAR-10. Apply torch.compile to the model and also try compiling the loss function. Measure: (1) time per epoch with eager, (2) with compiled model only, (3) with compiled model + compiled loss. Profile with torch.profiler and identify which operations are still bottlenecks after compilation.",
      hint: "compiled_loss = torch.compile(nn.CrossEntropyLoss()). Use mode='reduce-overhead' for training. First epoch is slow (compilation); measure epoch 2+. Use dynamic=True if batch sizes vary."
    },
    {
      title: "Write a Fused GELU Kernel in Triton",
      description: "PyTorch's GELU is: 0.5 * x * (1 + tanh(sqrt(2/π) * (x + 0.044715 * x³))). Write this as a single Triton kernel (no separate operations). Benchmark against torch.nn.functional.gelu for 1M, 10M, 100M element tensors. Add @triton.autotune with block sizes [256, 512, 1024, 2048].",
      hint: "Use tl.math.tanh and tl.math.sqrt in the kernel body. Load x once, compute in registers, store once. The fused kernel avoids 2 extra memory round-trips vs. PyTorch's eager implementation."
    }
  ],

  resources: [
    { title: "torch.compile Documentation", url: "https://pytorch.org/docs/stable/generated/torch.compile.html", type: "official" },
    { title: "Triton Language Tutorial", url: "https://triton-lang.org/main/getting-started/tutorials/", type: "official" },
    { title: "CUDA Graphs in PyTorch", url: "https://pytorch.org/docs/stable/notes/cuda.html#cuda-graphs", type: "official" },
    { title: "PyTorch 2.0 Blog Post", url: "https://pytorch.org/get-started/pytorch-2.0/", type: "article" },
    { title: "TorchDynamo Explanation", url: "https://pytorch.org/docs/stable/torch.compiler_deepdive.html", type: "official" },
    { title: "GPU Mode Triton Lectures", url: "https://github.com/gpu-mode/lectures", type: "article" }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Compiled training step with gradient scaling
import torch
from torch.cuda.amp import GradScaler

scaler = GradScaler()

@torch.compile(mode="reduce-overhead")
def compiled_forward(model, x, y, criterion):
    with torch.autocast(device_type="cuda", dtype=torch.float16):
        logits = model(x)
        loss   = criterion(logits, y)
    return loss, logits

def training_step(model, x, y, optimizer, criterion):
    optimizer.zero_grad(set_to_none=True)
    loss, logits = compiled_forward(model, x, y, criterion)
    scaler.scale(loss).backward()
    scaler.unscale_(optimizer)
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    scaler.step(optimizer)
    scaler.update()
    return loss.item()
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Compiled Training Step:</strong>
  <ol>
    <li>@torch.compile is applied to compiled_forward but backward() is called outside — does compilation cover the backward pass? How would you include it?</li>
    <li>GradScaler.scale(loss).backward() — why is loss scaled before backward? What numerical issue does this prevent with float16?</li>
    <li>zero_grad(set_to_none=True) vs zero_grad() — what's the memory difference? Why does this matter for compiled training?</li>
    <li>clip_grad_norm_ must be called after unscale_ — why? What happens if you clip before unscaling?</li>
  </ol>
</div>
  `,

  quiz: [{
    question: "What does TorchDynamo do in the PyTorch 2.0 compiler stack, and what is a 'graph break'?",
    options: [
      "Dynamo is a just-in-time compiler that converts Python to C++. A graph break is when the model crashes.",
      "TorchDynamo intercepts Python bytecode execution and traces tensor operations into an FX graph for optimization. A graph break occurs when Dynamo encounters Python code it cannot trace (data-dependent control flow, print statements, unsupported Python features) — it falls back to eager execution at that point, potentially losing optimization opportunities across the break.",
      "Dynamo is a memory optimizer that reduces VRAM usage. Graph breaks increase memory usage.",
      "Dynamo is only used for inference, not training."
    ],
    answer: 1,
    explanation: "TorchDynamo works at the Python bytecode level — it monkey-patches Python's frame evaluation to intercept tensor operations and build an FX computation graph without requiring model code changes. Graph breaks happen when it hits something it can't symbolically trace: if x.sum() > 0 branches on a tensor value (data-dependent), print() has side effects, or external library calls are opaque. Each graph break splits the model into sub-graphs compiled separately, with eager Python running the transitions between them. Use torch.compile(fullgraph=True) to surface all breaks as errors during development."
  }]
};
