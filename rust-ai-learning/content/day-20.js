export default {
  day: 20,
  date: "2026-07-03",
  phase: 1,
  week: 4,
  weekday: "Friday",
  type: "lesson",
  title: "AI Code Reading Lab 1: Dissect a Transformer Architecture",
  shortTitle: "AI Code Reading Lab 1",
  description: "Learn to systematically read, understand, and critique AI-generated neural network code — a career-defining skill for AI engineers.",
  topics: ["transformers", "attention-mechanism", "ai-code-reading", "code-analysis", "architecture-understanding"],
  estimatedTime: "3.5 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Apply the 5-step AI code reading framework to real transformer code",
    "Trace tensor shapes through multi-head attention step by step",
    "Explain why specific design choices were made (scale, masking, projections)",
    "Identify 3 common bugs in AI-generated transformer code",
    "Visualize attention weights as heatmaps",
    "Modify the implementation to add relative position encoding"
  ],

  theory: `
<h3>Why AI Code Reading is a Core Engineering Skill</h3>
<p>AI assistants generate millions of lines of code daily. The engineers who thrive are those who can <strong>deeply understand</strong> this code — not just run it, but verify, debug, and improve it.</p>

<div class="info-box important">
  <strong>The 5-Step AI Code Reading Framework:</strong>
  <ol>
    <li><strong>Architecture Map:</strong> Sketch the high-level structure. What are the main components?</li>
    <li><strong>Shape Tracing:</strong> Write the tensor shape at each operation. Never skip this.</li>
    <li><strong>Hyperparameter Analysis:</strong> What happens when you double/halve each key parameter?</li>
    <li><strong>Training Assumptions:</strong> What loss? What optimizer? What regularization? Why?</li>
    <li><strong>Failure Mode Hunt:</strong> What input would break this? What edge cases are unhandled?</li>
  </ol>
</div>

<h3>Fully Annotated Multi-Head Attention</h3>
<pre><code class="language-python">import torch
import torch.nn as nn
import torch.nn.functional as F
import math

class MultiHeadAttention(nn.Module):
    """
    Implementation of "Attention Is All You Need" (Vaswani et al., 2017)

    Key intuition: Instead of one big attention, run H smaller attentions
    in parallel (each "head"), then concatenate. Each head can attend to
    different aspects of the sequence.

    Shape annotations (trace every line!):
      B = batch size
      T = sequence length (number of tokens)
      D = d_model (embedding dimension, e.g., 512)
      H = number of heads (e.g., 8)
      d_k = D // H = dimension per head (e.g., 64)
    """

    def __init__(self, d_model: int, num_heads: int, dropout: float = 0.1):
        super().__init__()
        assert d_model % num_heads == 0, f"d_model ({d_model}) must be divisible by num_heads ({num_heads})"

        self.d_model = d_model     # Total dimension
        self.H = num_heads         # Number of parallel attention heads
        self.d_k = d_model // num_heads  # Per-head dimension

        # WHY no bias? Saves parameters, common in transformers (GPT-3 uses no bias in attention)
        self.W_q = nn.Linear(d_model, d_model, bias=False)  # Projects all heads at once!
        self.W_k = nn.Linear(d_model, d_model, bias=False)
        self.W_v = nn.Linear(d_model, d_model, bias=False)
        self.W_o = nn.Linear(d_model, d_model, bias=False)  # Output projection

        self.dropout = nn.Dropout(dropout)

        # WHY divide by sqrt(d_k)?
        # dot(Q, K) variance grows with d_k. Without scaling, softmax saturates
        # to ~one-hot, giving near-zero gradients. scale = 1/sqrt(d_k) fixes this.
        self.scale = math.sqrt(self.d_k)

    def _split_heads(self, x: torch.Tensor) -> torch.Tensor:
        """
        Reshape to expose the head dimension.
        [B, T, D] -> [B, H, T, d_k]

        Example: d_model=512, H=8 -> d_k=64
        [2, 10, 512] -> [2, 10, 8, 64] -> [2, 8, 10, 64]
        """
        B, T, D = x.shape
        # Reshape: split D into (H, d_k)
        x = x.view(B, T, self.H, self.d_k)  # [B, T, H, d_k]
        # Transpose: put H before T for parallel matrix mult
        return x.transpose(1, 2).contiguous()  # [B, H, T, d_k]
        # WHY contiguous()? transpose() returns non-contiguous memory.
        # view() requires contiguous memory. Always call after transpose.

    def forward(
        self,
        query: torch.Tensor,  # [B, T_q, D]
        key:   torch.Tensor,  # [B, T_k, D]
        value: torch.Tensor,  # [B, T_v, D]  (T_k == T_v always)
        mask:  torch.Tensor | None = None,  # [B, 1, T_q, T_k] or [B, H, T_q, T_k]
    ) -> tuple[torch.Tensor, torch.Tensor]:

        B = query.size(0)

        # Linear projections — same matrix multiplied across all heads
        Q = self._split_heads(self.W_q(query))  # [B, H, T_q, d_k]
        K = self._split_heads(self.W_k(key))    # [B, H, T_k, d_k]
        V = self._split_heads(self.W_v(value))  # [B, H, T_v, d_k]

        # Scaled dot-product attention
        # Q @ K.T gives "how much each query attends to each key"
        scores = torch.matmul(Q, K.transpose(-2, -1)) / self.scale
        # scores: [B, H, T_q, T_k]

        # Masking — set unwanted positions to -inf BEFORE softmax
        # WHY -inf? softmax(-inf) = 0, so masked positions get 0 weight
        # Used for: causal masking (decoder), padding masking, cross-attention masking
        if mask is not None:
            scores = scores.masked_fill(mask == 0, float('-inf'))

        # Softmax over last dim: each query's weights sum to 1
        attn_weights = F.softmax(scores, dim=-1)  # [B, H, T_q, T_k]

        # Drop some attention connections during training (regularization)
        attn_weights = self.dropout(attn_weights)

        # Apply attention weights to values
        # [B, H, T_q, T_k] @ [B, H, T_v, d_k] -> [B, H, T_q, d_k]
        context = torch.matmul(attn_weights, V)

        # Merge heads back together
        # [B, H, T_q, d_k] -> [B, T_q, H*d_k] = [B, T_q, D]
        context = context.transpose(1, 2).contiguous()
        context = context.view(B, -1, self.d_model)

        # Final output projection
        output = self.W_o(context)  # [B, T_q, D]

        # Return attention weights for visualization/analysis
        return output, attn_weights

# ─── TEST WITH EXPLICIT SHAPES ─────────────────────────────────
B, T, D, H = 2, 10, 512, 8
mha = MultiHeadAttention(d_model=D, num_heads=H)

query = torch.randn(B, T, D)
key   = torch.randn(B, T, D)
value = torch.randn(B, T, D)

# Causal mask (decoder self-attention): can only attend to past tokens
causal_mask = torch.tril(torch.ones(T, T)).unsqueeze(0).unsqueeze(0)  # [1, 1, T, T]

output, weights = mha(query, key, value, mask=causal_mask)
print(f"Input:  {query.shape}")         # [2, 10, 512]
print(f"Output: {output.shape}")        # [2, 10, 512] - same shape!
print(f"Attn weights: {weights.shape}") # [2, 8, 10, 10] - all H heads

# ─── VISUALIZE ATTENTION ────────────────────────────────────────
import matplotlib.pyplot as plt

fig, axes = plt.subplots(2, 4, figsize=(16, 8))
for head_idx, ax in enumerate(axes.flat):
    # weights[0, head_idx]: [T_q, T_k] for first batch item
    heatmap = weights[0, head_idx].detach().numpy()
    im = ax.imshow(heatmap, cmap='viridis', vmin=0, vmax=1)
    ax.set_title(f'Head {head_idx + 1}')
    ax.set_xlabel('Key position')
    ax.set_ylabel('Query position')
plt.colorbar(im, ax=axes.ravel().tolist())
plt.suptitle('Multi-Head Attention Weights (all 8 heads)', y=1.02)
plt.tight_layout()
plt.savefig('attention_weights.png', dpi=150, bbox_inches='tight')
plt.show()
print("Saved attention_weights.png")
</code></pre>

<h3>Common Bugs in AI-Generated Transformer Code</h3>
<div class="info-box warning">
  <strong>The 5 Most Common AI Transformer Code Bugs:</strong>
  <ol>
    <li><strong>Missing contiguous():</strong> After transpose(), calling view() crashes. Fix: always .contiguous() before .view().</li>
    <li><strong>Wrong mask direction:</strong> <code>mask == 0</code> vs <code>mask == 1</code> — check which positions should be -inf.</li>
    <li><strong>Forgetting to divide by sqrt(d_k):</strong> Attention saturates, gradients vanish.</li>
    <li><strong>Training=True during inference:</strong> BatchNorm/Dropout behave differently — always set model.eval() for inference.</li>
    <li><strong>Attention on padding tokens:</strong> Without a padding mask, the model attends to meaningless [PAD] tokens.</li>
  </ol>
</div>
  `,

  resources: [
    { title: "Attention Is All You Need (Original Paper)", url: "https://arxiv.org/abs/1706.03762", type: "article" },
    { title: "The Illustrated Transformer (Jay Alammar)", url: "http://jalammar.github.io/illustrated-transformer/", type: "article" },
    { title: "Andrej Karpathy — nanoGPT (minimal transformer)", url: "https://github.com/karpathy/nanoGPT", type: "tool" },
    { title: "Annotated Transformer (Harvard NLP)", url: "https://nlp.seas.harvard.edu/annotated-transformer/", type: "article" },
    { title: "PyTorch MultiheadAttention Source", url: "https://github.com/pytorch/pytorch/blob/main/torch/nn/modules/activation.py", type: "official" },
    { title: "Transformers Explained Visually", url: "https://www.youtube.com/watch?v=4Bdc55j80l8", type: "video" }
  ],

  aiCode: `
<p>Here's an AI-generated positional encoding implementation. It contains one subtle bug:</p>
<pre><code class="language-python">import torch
import math

class PositionalEncoding(torch.nn.Module):
    def __init__(self, d_model: int, max_len: int = 5000, dropout: float = 0.1):
        super().__init__()
        self.dropout = torch.nn.Dropout(dropout)

        pe = torch.zeros(max_len, d_model)  # [max_len, d_model]
        position = torch.arange(0, max_len).unsqueeze(1).float()  # [max_len, 1]

        # Divide term: 1 / (10000^(2i/d_model))
        div_term = torch.exp(
            torch.arange(0, d_model, 2).float() *
            (-math.log(10000.0) / d_model)  # BUG ALERT: what's wrong here?
        )

        pe[:, 0::2] = torch.sin(position * div_term)  # Even indices
        pe[:, 1::2] = torch.cos(position * div_term)  # Odd indices

        pe = pe.unsqueeze(0)  # [1, max_len, d_model]
        self.register_buffer('pe', pe)  # Not a parameter, but saved with model!

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: [B, T, D]
        x = x + self.pe[:, :x.size(1), :]  # Add position info
        return self.dropout(x)
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Find the Bug:</strong>
  <ol>
    <li>The formula is supposed to be: PE(pos, 2i) = sin(pos / 10000^(2i/d_model)). Is the AI's implementation mathematically equivalent? Show the algebra.</li>
    <li>What is register_buffer() vs nn.Parameter()? Why use it for positional encodings?</li>
    <li>If d_model is odd, what happens to pe[:, 1::2] = torch.cos(...)? Why? How would you fix it?</li>
    <li>This is sinusoidal (absolute) positional encoding. Name 2 modern alternatives and their advantages.</li>
  </ol>
</div>
  `,

  exercises: [
    {
      title: "Trace All Shapes",
      description: "On paper (or in a notebook), trace the exact tensor shape after every line in the MultiHeadAttention.forward() method for these parameters: B=4, T=20, D=256, H=4. Write each shape as a comment. This builds essential neural network intuition.",
      hint: "Start with query=[4,20,256]. After W_q: [4,20,256]. After _split_heads: [4,4,20,64]. After scores = Q @ K.T: what shape?"
    },
    {
      title: "Add Relative Position Encoding",
      description: "Modify MultiHeadAttention to support relative position bias (used in T5, DeBERTa). Add a learned bias matrix [2*max_len-1, H] to the attention scores. The bias at position (i,j) is bias[i-j+max_len-1, h].",
      hint: "Add self.rel_bias = nn.Parameter(torch.zeros(2*max_len-1, num_heads)). Then compute the offset indices and gather from rel_bias before adding to scores."
    }
  ],

  quiz: [
    {
      question: "Why is multi-head attention more powerful than single-head attention with the same d_model?",
      options: [
        "Multiple heads mean more parameters and thus higher capacity",
        "Each head can attend to different positions and different representation subspaces simultaneously — one head might learn syntax, another semantics",
        "It's equivalent to running the same attention multiple times for ensemble averaging",
        "Multiple heads enable parallelism across GPU cores"
      ],
      answer: 1,
      explanation: "The key insight from the original paper: different heads learn to attend to different aspects of the input. In practice, heads often specialize: some track syntactic relationships, some track semantic similarity, some track position. Single-head attention is a special case — all queries compete for the same representational space."
    },
    {
      question: "What is the time and memory complexity of self-attention with sequence length T?",
      options: [
        "O(T) time, O(T) memory — linear in sequence length",
        "O(T log T) time, O(T) memory — like FFT",
        "O(T²) time AND memory — quadratic! The scores matrix is T×T",
        "O(T³) time — the matrix multiplication of Q, K, and V"
      ],
      answer: 2,
      explanation: "The scores matrix [B, H, T_q, T_k] is T×T in size. For T=16384 (long document), this is 268M elements per head — often too large for GPU memory. This is why Efficient Transformers (Longformer, BigBird, Flash Attention) exist: they reduce O(T²) to O(T) using sparse or local attention patterns."
    }
  ]
};
