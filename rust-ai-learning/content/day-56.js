export default {
  day: 56, date: "2026-08-24", phase: 3, week: 12, weekday: "Monday",
  type: "project", title: "PROJECT 23: Custom CUDA Kernel with Triton",
  shortTitle: "CUDA Kernel", difficulty: "expert",
  estimatedTime: "6 hours", techPills: ["pytorch", "python"],
  topics: ["triton", "cuda-kernel", "gpu-programming", "parallelism", "tiling", "benchmarking"],
  description: "Write a custom GPU kernel in Triton that outperforms the PyTorch built-in on a specific operation — a tiled matrix multiplication with configurable block sizes and autotuning.",

  objectives: [
    "Understand GPU memory hierarchy: global, shared (SRAM), registers",
    "Implement tiled matrix multiplication in Triton from scratch",
    "Apply Triton's autotuning to find optimal block sizes automatically",
    "Benchmark your kernel against PyTorch's torch.mm and cuBLAS",
    "Fuse an activation function into the GEMM kernel",
    "Profile GPU utilization and compute roofline analysis"
  ],

  theory: `
<h3>GPU Memory Hierarchy: Why Tiling Matters</h3>
<pre><code class="language-text">GPU Memory Bandwidth Hierarchy (A100):
  Registers:    ~19 TB/s  (per SM, ~256 KB)
  L1/Shared:   ~19 TB/s  (192 KB per SM)
  L2 Cache:     ~4 TB/s  (40 MB)
  HBM (Global): ~2 TB/s  (80 GB)

Key insight: GEMM (A×B=C) naively reads A and B from HBM for every output element.
Tiling loads blocks into fast shared memory and reuses them — trading memory bandwidth for compute.
</code></pre>

<h3>Tiled GEMM in Triton</h3>
<pre><code class="language-python">import torch
import triton
import triton.language as tl

# ── Autotuned tiled matrix multiplication ─────────────────────
@triton.autotune(
    configs=[
        triton.Config({'BLOCK_M': 128, 'BLOCK_N': 256, 'BLOCK_K': 64,  'GROUP_M': 8}, num_stages=3, num_warps=8),
        triton.Config({'BLOCK_M': 64,  'BLOCK_N': 256, 'BLOCK_K': 32,  'GROUP_M': 8}, num_stages=4, num_warps=4),
        triton.Config({'BLOCK_M': 128, 'BLOCK_N': 128, 'BLOCK_K': 32,  'GROUP_M': 8}, num_stages=4, num_warps=4),
        triton.Config({'BLOCK_M': 128, 'BLOCK_N': 64,  'BLOCK_K': 32,  'GROUP_M': 8}, num_stages=4, num_warps=4),
        triton.Config({'BLOCK_M': 64,  'BLOCK_N': 128, 'BLOCK_K': 64,  'GROUP_M': 8}, num_stages=4, num_warps=4),
        triton.Config({'BLOCK_M': 32,  'BLOCK_N': 128, 'BLOCK_K': 128, 'GROUP_M': 8}, num_stages=2, num_warps=4),
    ],
    key=['M', 'N', 'K'],    # Retune when matrix shape changes
)
@triton.jit
def matmul_kernel(
    a_ptr, b_ptr, c_ptr,
    M, N, K,
    stride_am, stride_ak,
    stride_bk, stride_bn,
    stride_cm, stride_cn,
    BLOCK_M: tl.constexpr, BLOCK_N: tl.constexpr, BLOCK_K: tl.constexpr,
    GROUP_M: tl.constexpr,
):
    # ── Program ID → tile coordinates (swizzled for cache efficiency) ──
    pid = tl.program_id(axis=0)
    num_pid_m = tl.cdiv(M, BLOCK_M)
    num_pid_n = tl.cdiv(N, BLOCK_N)
    num_pid_in_group = GROUP_M * num_pid_n
    group_id = pid // num_pid_in_group
    first_pid_m = group_id * GROUP_M
    group_size_m = min(num_pid_m - first_pid_m, GROUP_M)
    pid_m = first_pid_m + (pid % group_size_m)
    pid_n = (pid % num_pid_in_group) // group_size_m

    # ── Pointer arithmetic for this tile ───────────────────────
    offs_am = (pid_m * BLOCK_M + tl.arange(0, BLOCK_M)) % M
    offs_bn = (pid_n * BLOCK_N + tl.arange(0, BLOCK_N)) % N
    offs_k  = tl.arange(0, BLOCK_K)

    a_ptrs = a_ptr + (offs_am[:, None] * stride_am + offs_k[None, :] * stride_ak)
    b_ptrs = b_ptr + (offs_k[:, None] * stride_bk + offs_bn[None, :] * stride_bn)

    # ── Main tiled loop ────────────────────────────────────────
    acc = tl.zeros((BLOCK_M, BLOCK_N), dtype=tl.float32)
    for k in range(0, tl.cdiv(K, BLOCK_K)):
        # Load tiles from HBM → registers (Triton uses shared mem internally)
        a = tl.load(a_ptrs, mask=offs_k[None, :] < K - k * BLOCK_K, other=0.0)
        b = tl.load(b_ptrs, mask=offs_k[:, None] < K - k * BLOCK_K, other=0.0)
        acc = tl.dot(a, b, acc)          # tl.dot is optimized to use tensor cores

        a_ptrs += BLOCK_K * stride_ak
        b_ptrs += BLOCK_K * stride_bk

    # ── Store result tile ──────────────────────────────────────
    c = acc.to(tl.float16)
    offs_cm = pid_m * BLOCK_M + tl.arange(0, BLOCK_M)
    offs_cn = pid_n * BLOCK_N + tl.arange(0, BLOCK_N)
    c_ptrs = c_ptr + stride_cm * offs_cm[:, None] + stride_cn * offs_cn[None, :]
    c_mask = (offs_cm[:, None] < M) & (offs_cn[None, :] < N)
    tl.store(c_ptrs, c, mask=c_mask)


def triton_matmul(a: torch.Tensor, b: torch.Tensor) -> torch.Tensor:
    assert a.is_cuda and b.is_cuda
    assert a.shape[1] == b.shape[0], "Incompatible shapes"
    M, K = a.shape
    K, N = b.shape
    c = torch.empty((M, N), device=a.device, dtype=torch.float16)
    grid = lambda meta: (triton.cdiv(M, meta['BLOCK_M']) * triton.cdiv(N, meta['BLOCK_N']),)
    matmul_kernel[grid](
        a, b, c,
        M, N, K,
        a.stride(0), a.stride(1),
        b.stride(0), b.stride(1),
        c.stride(0), c.stride(1),
    )
    return c
</code></pre>

<h3>Fused GEMM + Activation Kernel</h3>
<pre><code class="language-python">@triton.jit
def matmul_gelu_kernel(
    a_ptr, b_ptr, c_ptr,
    M, N, K,
    stride_am, stride_ak, stride_bk, stride_bn, stride_cm, stride_cn,
    BLOCK_M: tl.constexpr, BLOCK_N: tl.constexpr, BLOCK_K: tl.constexpr,
    GROUP_M: tl.constexpr,
):
    # ... (same as matmul_kernel, but after storing c) ...
    # Fuse GELU: compute in-register, no second pass over memory!
    c_gelu = acc * 0.5 * (1.0 + tl.math.tanh(
        0.7978845608028654 * (acc + 0.044715 * acc * acc * acc)
    ))
    # store c_gelu instead of acc
    # This saves one global memory read+write pass compared to:
    # c = matmul(a, b)
    # c = gelu(c)   ← forces reload of c from HBM
</code></pre>

<h3>Benchmarking Framework</h3>
<pre><code class="language-python">import torch
import triton

def benchmark_matmul(M, N, K, dtype=torch.float16, n_iters=100):
    a = torch.randn((M, K), device="cuda", dtype=dtype)
    b = torch.randn((K, N), device="cuda", dtype=dtype)

    # Warmup
    for _ in range(10):
        _ = triton_matmul(a, b)
        _ = torch.mm(a, b)
    torch.cuda.synchronize()

    # Triton
    t0 = triton.testing.do_bench(lambda: triton_matmul(a, b))
    # PyTorch (cuBLAS)
    t1 = triton.testing.do_bench(lambda: torch.mm(a, b))

    tflops_triton = 2 * M * N * K * 1e-12 / (t0 * 1e-3)
    tflops_cublas = 2 * M * N * K * 1e-12 / (t1 * 1e-3)

    print(f"M={M}, N={N}, K={K}")
    print(f"  Triton:  {t0:.3f} ms  {tflops_triton:.1f} TFLOPS")
    print(f"  cuBLAS:  {t1:.3f} ms  {tflops_cublas:.1f} TFLOPS")
    print(f"  Speedup: {t1/t0:.2f}x")

for size in [512, 1024, 2048, 4096]:
    benchmark_matmul(size, size, size)
</code></pre>
  `,

  project: {
    icon: "⚡",
    num: 23,
    title: "Custom CUDA Kernel with Triton",
    requirements: [
      "Tiled matmul kernel in Triton with all necessary pointer arithmetic",
      "@triton.autotune with at least 4 config variants (BLOCK_M/N/K, num_warps, num_stages)",
      "Correctness check: torch.allclose(triton_result, torch.mm(a, b), atol=1e-2)",
      "Fused GEMM+GELU variant (single kernel, no intermediate memory allocation)",
      "Benchmark table: Triton vs torch.mm for sizes 512, 1024, 2048, 4096",
      "TFLOPS calculation and comparison to GPU peak throughput"
    ],
    deliverables: [
      "matmul_kernel.py: full Triton kernel with autotuning",
      "matmul_gelu_kernel.py: fused activation variant",
      "benchmark.py: automated benchmark runner with output table",
      "Benchmark results table (copy-paste terminal output)",
      "Roofline analysis: where is your kernel bottlenecked — compute or memory?",
      "Short writeup (5 bullets): what you changed, what improved performance most"
    ],
    steps: [
      "pip install triton torch -- verify GPU is visible: python -c 'import torch; print(torch.cuda.get_device_name())'",
      "Start with the Triton GEMM tutorial and understand pid → tile mapping",
      "Implement basic non-autotuned kernel first, verify correctness with allclose",
      "Add autotuning configs: start with 4 configs, verify fastest is within 10% of cuBLAS",
      "Implement fused GEMM+GELU: apply activation inside kernel before tl.store",
      "Add benchmark harness using triton.testing.do_bench",
      "Run benchmarks: tabulate Triton vs cuBLAS for 4 matrix sizes",
      "Profile with Nsight Compute (if available) or triton.testing.perf_report",
      "Document: at which size does your kernel approach cuBLAS performance?"
    ]
  },

  resources: [
    { title: "Triton GEMM Tutorial", url: "https://triton-lang.org/main/getting-started/tutorials/03-matrix-multiplication.html", type: "official" },
    { title: "Triton Language Documentation", url: "https://triton-lang.org/", type: "official" },
    { title: "GPU Mode Triton Lectures", url: "https://github.com/gpu-mode/lectures", type: "article" },
    { title: "CUDA Programming Guide — Memory Hierarchy", url: "https://docs.nvidia.com/cuda/cuda-c-programming-guide/index.html#memory-hierarchy", type: "official" },
    { title: "Roofline Model Explained", url: "https://crd.lbl.gov/divisions/amcr/computer-science-amcr/par/research/roofline/", type: "article" }
  ],

  exercises: [
    {
      title: "Softmax Kernel",
      description: "Implement a numerically stable softmax kernel in Triton (online softmax algorithm). It should handle input tensors of shape [B, N] where each row is an independent softmax. Compare against torch.softmax for B=1024, N in [128, 1024, 8192]. The online softmax computes max and sum in a single pass over each row.",
      hint: "tl.max(x, axis=0) gives the max of a loaded block. Use two-pass: first pass finds row max, second normalizes. Or one-pass online algorithm with running max update."
    },
    {
      title: "Flash Attention (Simplified)",
      description: "Implement a simplified single-head Flash Attention kernel: out = softmax(QK^T/sqrt(d)) * V. Use tiling to keep the Q, K, V tiles in fast SRAM. Only implement the forward pass. Test with seq_len=512, d_head=64. Verify against torch.nn.functional.scaled_dot_product_attention.",
      hint: "Load Q tile once. Loop over K,V tiles. Maintain running (max, sum_exp, output) per Q row — this is the 'online softmax' trick that enables O(1) memory in Flash Attention."
    }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Vectorized reduction kernel in Triton
@triton.jit
def reduce_sum_kernel(
    x_ptr, out_ptr,
    n_elements,
    BLOCK_SIZE: tl.constexpr,
):
    pid = tl.program_id(axis=0)
    block_start = pid * BLOCK_SIZE
    offsets = block_start + tl.arange(0, BLOCK_SIZE)
    mask = offsets < n_elements
    x = tl.load(x_ptr + offsets, mask=mask, other=0.0)
    partial_sum = tl.sum(x, axis=0)
    tl.atomic_add(out_ptr, partial_sum)   # Race condition risk?

def triton_sum(x: torch.Tensor) -> float:
    out = torch.zeros(1, device=x.device, dtype=x.dtype)
    grid = (triton.cdiv(x.numel(), 1024),)
    reduce_sum_kernel[grid](x, out, x.numel(), BLOCK_SIZE=1024)
    return out.item()
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Reduction Kernel:</strong>
  <ol>
    <li>tl.atomic_add is used to accumulate partial sums — why is it needed here? What would happen without it?</li>
    <li>All partial sums hit out_ptr with atomic_add — this serializes final accumulation. For 1M elements with BLOCK_SIZE=1024, how many atomic operations occur? Is there a better pattern?</li>
    <li>The BLOCK_SIZE is hardcoded at 1024 in the grid but also passed as a constexpr — what happens if these differ?</li>
    <li>For large inputs (100M+ elements), what's the memory access pattern, and is this kernel compute-bound or memory-bandwidth-bound?</li>
  </ol>
</div>
  `,

  quiz: [{
    question: "What is 'tiling' in GPU programming, and why does it dramatically improve matrix multiplication performance?",
    options: [
      "Tiling splits the GPU into separate tiles that work independently — it improves parallelism",
      "Tiling divides the output matrix into sub-blocks (tiles) that fit in fast SRAM. Instead of loading each element of A and B from slow global memory (HBM) for every output, a tile of A and B is loaded once into shared memory and reused for all output elements in that tile. For a BLOCK_M×BLOCK_N×BLOCK_K tile, this reduces global memory reads by a factor of BLOCK_K (for A) and BLOCK_M (for B), turning a memory-bound problem into a compute-bound one.",
      "Tiling is a CSS technique applied to GPU shaders — it has no relation to matrix operations",
      "Tiling means running multiple CUDA blocks in the same tile of VRAM to reduce allocation overhead"
    ],
    answer: 1,
    explanation: "Naive GEMM is memory-bandwidth-bound: for C[i,j] = Σ A[i,k]*B[k,j], every output requires K loads from A's row i and K loads from B's column j — all from slow HBM. Tiling changes the access pattern: load a BLOCK_M×BLOCK_K tile of A and BLOCK_K×BLOCK_N tile of B into shared memory (SRAM, ~19TB/s) once, then compute BLOCK_M×BLOCK_N dot products from registers. The same A and B data is reused BLOCK_N and BLOCK_M times respectively, achieving arithmetic intensity of O(BLOCK_K) operations per byte instead of O(1). This is why BLOCK_K matters most for performance — larger BLOCK_K = better reuse."
  }]
};
