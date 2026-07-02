// ═══════════════════════════════════════════════════════════════
// DAY 81 — Lesson: AI/ML Interview Preparation — Systems Design
// Phase 8, Week 17 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 81, phase: 8, week: 17,
  weekday: "Monday",
  type: "lesson",
  title: "AI/ML Interview Preparation: Systems Design & ML Fundamentals",
  shortTitle: "Interview: Systems Design",
  description: "Prepare for senior AI/ML engineering interviews: practice ML systems design frameworks, work through 10 canonical design questions, master the STAR method for ML experience interviews.",
  topics: ["ml-systems-design", "interview-prep", "llm-design-questions", "ml-coding", "star-method", "behavioral-interview"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["python", "ai"],

  objectives: [
    "Apply a structured ML systems design framework (problem scoping → data → model → serving → monitoring) to any open-ended design question within 45 minutes",
    "Design a production LLM-powered recommendation system: walk through ML pipeline, data flywheel, cold start, and A/B testing strategy",
    "Practice 5 canonical ML interview coding problems: implement k-means, a neural network forward pass, attention mechanism, beam search, and BFS/DFS for a tree-structured knowledge graph",
    "Formulate compelling STAR (Situation, Task, Action, Result) stories for: debugging a complex ML bug, improving model performance, handling a production incident, and influencing a technical decision",
    "Prepare for ML-specific behavioral questions: ethical AI considerations, trade-off decisions, cross-functional collaboration on ML projects",
    "Build a 30/60/90 day plan for an AI engineering role and practice communicating your transition from Rust/backend to AI engineering"
  ],

  theory: `<h3>1. ML Systems Design Framework</h3>
<p>In ML design interviews, you have 45-60 minutes to design a complete ML system. Follow this framework in order — interviewers follow along and expect all sections to be covered.</p>

<div class="info-box note">
<strong>The 6-Section ML Design Framework:</strong><br>
<strong>1. Problem Scoping (5 min)</strong>: Clarify the problem, define the ML objective (maximise metric X), identify constraints (latency, scale, budget)<br>
<strong>2. Data (10 min)</strong>: Training data sources, labelling strategy, data pipeline, class balance, freshness requirements<br>
<strong>3. Feature Engineering (5 min)</strong>: Features, encoding, normalisation, feature store<br>
<strong>4. Modelling (10 min)</strong>: Model choice and why, training infrastructure, offline evaluation<br>
<strong>5. Serving (10 min)</strong>: Inference architecture, latency budget, scaling, caching<br>
<strong>6. Monitoring (5 min)</strong>: Metrics, drift detection, retraining triggers
</div>

<h3>2. Worked Design: Real-Time LLM Content Moderation System</h3>
<p><em>Design a content moderation system for a social platform with 100M posts/day, 500ms SLA, 99.5% accuracy requirement.</em></p>

<p><strong>1. Problem Scoping:</strong></p>
<ul>
  <li>Goal: classify posts as safe/unsafe and subcategories (hate speech, spam, CSAM, misinformation)</li>
  <li>Scale: 100M posts/day = ~1,200 posts/second peak. P99 latency &lt; 500ms</li>
  <li>Constraints: false positive rate &lt; 0.5% (user experience), recall &gt; 99% for CSAM (legal)</li>
</ul>

<p><strong>2. Data:</strong></p>
<ul>
  <li>Historical moderation decisions (labelled by human moderators) — weak supervision for bootstrapping</li>
  <li>Active learning: sample borderline cases (model confidence 0.4-0.6) for human review</li>
  <li>Synthetic data: GPT-4 generates adversarial examples to stress-test edge cases</li>
</ul>

<p><strong>3. Modelling (multi-stage pipeline):</strong></p>
<ul>
  <li>Stage 1: Fast heuristic classifier (regex + keyword) — catches 80% of obvious violations in &lt;5ms</li>
  <li>Stage 2: Fine-tuned DeBERTa-v3-base (110M params) — handles nuanced cases in &lt;50ms</li>
  <li>Stage 3: GPT-4o review for flagged edge cases that need reasoning — async, human in loop</li>
  <li>Cascading reduces average compute cost by ~10x vs running Stage 3 on all posts</li>
</ul>

<p><strong>4. Serving:</strong></p>
<ul>
  <li>Stage 1: Deployed as a Rust service (zero GC latency) — can handle 50K req/s per instance</li>
  <li>Stage 2: ONNX Runtime with TensorRT, batch size 32, P99 latency 45ms</li>
  <li>Horizontal scaling: Kubernetes HPA triggers at 70% GPU utilisation</li>
  <li>Semantic cache: cache results for identical posts (hashtags, reposts) — reduces load by 20%</li>
</ul>

<p><strong>5. Monitoring:</strong></p>
<ul>
  <li>Online metrics: precision/recall per category, daily, with alerts if recall drops &gt;0.2%</li>
  <li>Distribution shift: monitor embedding distribution of flagged vs safe posts weekly</li>
  <li>Retraining trigger: weekly automated retraining if distribution shift &gt; 0.05 (Jensen-Shannon divergence)</li>
</ul>

<h3>3. ML Coding Interview: Implement Scaled Dot-Product Attention</h3>
<pre><code class="language-python">import numpy as np

def scaled_dot_product_attention(
    Q: np.ndarray,   # Query: (batch, seq_len, d_k)
    K: np.ndarray,   # Key:   (batch, seq_len, d_k)
    V: np.ndarray,   # Value: (batch, seq_len, d_v)
    mask: np.ndarray | None = None,
) -> tuple[np.ndarray, np.ndarray]:
    """
    Scaled dot-product attention as in 'Attention Is All You Need'.
    Returns: (output, attention_weights)
    """
    d_k = Q.shape[-1]
    
    # Score = Q @ K^T / sqrt(d_k)
    # Dividing by sqrt(d_k) prevents dot products from growing large → vanishing softmax gradients
    scores = Q @ K.transpose(0, 2, 1) / np.sqrt(d_k)   # (batch, seq_q, seq_k)
    
    # Mask padding tokens or future tokens (causal mask)
    if mask is not None:
        scores = np.where(mask == 0, -1e9, scores)   # Set masked positions to -inf before softmax
    
    # Softmax: convert scores to attention weights (sum to 1 along key dimension)
    weights = softmax(scores, axis=-1)   # (batch, seq_q, seq_k)
    
    # Weighted sum of values
    output = weights @ V   # (batch, seq_q, d_v)
    
    return output, weights

def softmax(x: np.ndarray, axis: int = -1) -> np.ndarray:
    """Numerically stable softmax."""
    x_max = np.max(x, axis=axis, keepdims=True)
    e_x   = np.exp(x - x_max)   # Subtract max for numerical stability
    return e_x / e_x.sum(axis=axis, keepdims=True)

# Multi-head attention
def multi_head_attention(Q, K, V, W_q, W_k, W_v, W_o, num_heads: int):
    """
    Projects Q, K, V into num_heads sub-spaces, applies attention, concatenates.
    """
    batch, seq, d_model = Q.shape
    d_k = d_model // num_heads
    
    # Project to num_heads sub-spaces: (batch, seq, num_heads, d_k)
    Q_proj = (Q @ W_q).reshape(batch, seq, num_heads, d_k).transpose(0, 2, 1, 3)  # (batch, h, seq, d_k)
    K_proj = (K @ W_k).reshape(batch, seq, num_heads, d_k).transpose(0, 2, 1, 3)
    V_proj = (V @ W_v).reshape(batch, seq, num_heads, d_k).transpose(0, 2, 1, 3)
    
    # Apply attention per head
    heads = []
    for h in range(num_heads):
        head_out, _ = scaled_dot_product_attention(Q_proj[:, h], K_proj[:, h], V_proj[:, h])
        heads.append(head_out)
    
    # Concatenate and project
    concat = np.concatenate(heads, axis=-1)   # (batch, seq, d_model)
    return concat @ W_o

# Test
batch, seq, d_model, n_heads = 2, 10, 64, 8
Q = K = V = np.random.randn(batch, seq, d_model)
W_q, W_k, W_v, W_o = [np.random.randn(d_model, d_model) for _ in range(4)]
output = multi_head_attention(Q, K, V, W_q, W_k, W_v, W_o, n_heads)
print(f"Output shape: {output.shape}")   # (2, 10, 64)</code></pre>

<h3>4. STAR Stories for AI Engineering Interviews</h3>
<p><strong>Template: "Tell me about a time you improved model performance."</strong></p>

<div class="info-box note">
<strong>Situation:</strong> "At [company], our RAG-based customer support chatbot had a 68% answer quality score (GPT-4 judge) and a 12% escalation rate to human agents."
<br><strong>Task:</strong> "I was tasked with improving quality to 80%+ without increasing infrastructure cost."
<br><strong>Action:</strong> "I ran a systematic error analysis: categorised 200 failed cases. Found 40% were retrieval failures (relevant docs not returned), 35% were faithfulness failures (LLM hallucinated beyond context), 25% were query understanding failures. I implemented: (1) hybrid BM25+vector retrieval → fixed retrieval failures, (2) context-aware prompting with explicit citation instructions → reduced hallucination, (3) query rewriting using a smaller LLM → fixed understanding failures."
<br><strong>Result:</strong> "Quality improved from 68% to 83% over 4 weeks. Escalation rate dropped from 12% to 7%. Annual savings: $240K in agent time. These changes are now the standard RAG template at the company."
</div>`,

  exercises: [
    {
      title: "Solve 5 ML Interview Coding Problems",
      description: "Implement each from scratch (no ML libraries — NumPy only): (1) K-means clustering with convergence check and k++ initialisation, (2) 2-layer neural network with forward pass, backpropagation, and gradient descent — test on XOR problem, (3) beam search for text generation: given a logit matrix (seq_len × vocab_size), find the top-k most likely sequences using a priority queue, (4) BLEU score computation from scratch: compute 1-gram through 4-gram precision with brevity penalty, (5) Attention mechanism with causal mask for autoregressive generation. For each: write clean, documented code with test cases, and prepare a 3-minute verbal explanation suitable for an interview. Time yourself — each should take under 20 minutes.",
      hint: "K-means: initialise centroids with k++ (weighted random selection); convergence check: previous_centroids == current_centroids. Backprop for 2-layer net: dL/dW2 = h1.T @ dL_dh2; dL/dW1 = x.T @ (dL_dh2 @ W2.T * relu_deriv(h1)). Beam search: use heapq.nlargest. BLEU n-gram precision: count n-gram matches / total n-grams in hypothesis. Causal mask: np.tril(np.ones(seq_len)) → zero upper triangle."
    },
    {
      title: "Practice 3 ML Systems Design Questions",
      description: "Using the 6-section framework, write out complete answers to these design questions (30-40 minutes each): (1) 'Design a personalized news feed ranking system for a platform with 50M users', (2) 'Design a real-time fraud detection system for a payment processor handling 10K transactions/second with <100ms SLA', (3) 'Design an LLM-powered code review assistant for GitHub that comments on pull requests'. For each: explicitly state your assumptions, identify the hardest engineering challenge, and explain 3 design decisions you made and why. Have a friend or colleague review your answers for completeness and clarity.",
      hint: "News feed: the key ML challenge is the cold-start problem for new users and new items. Explain two-tower model for retrieval + LTR (LambdaRank) for ranking. Fraud detection: imbalanced data (0.1% fraud rate) — use SMOTE + focal loss. Real-time inference needs a feature store for sub-10ms feature lookup. Code review: you must decide between fine-tuned model vs RAG over codebase. Discuss tradeoffs: fine-tuned model knows patterns but may hallucinate; RAG-based knows actual codebase but retrieval latency adds up for large PRs."
    }
  ],

  resources: [
    { title: "Chip Huyen's ML Interview Book (free PDF)", url: "https://huyenchip.com/ml-interviews-book/", type: "book" },
    { title: "LeetCode ML Interview Questions", url: "https://leetcode.com/tag/array/", type: "tool" },
    { title: "ML Interview Resources — Eugene Yan", url: "https://eugeneyan.com/writing/ml-interviews/", type: "article" },
    { title: "Chip Huyen — Designing Machine Learning Systems (free chapter excerpts)", url: "https://huyenchip.com/machine-learning-systems-design/toc.html", type: "article" },
    { title: "Attention Is All You Need — Original Transformer Paper", url: "https://arxiv.org/abs/1706.03762", type: "article" },
    { title: "STAR Method — Interview Answer Framework (Indeed Guide)", url: "https://www.indeed.com/career-advice/interviewing/how-to-use-the-star-interview-response-technique", type: "article" },
    { title: "Google — Rules of Machine Learning (Best Practices)", url: "https://developers.google.com/machine-learning/guides/rules-of-ml", type: "official" },
    { title: "MLOps Community — Free Resources & Talks", url: "https://mlops.community/", type: "article" },
    { title: "BM25 Algorithm Explained — Wikipedia", url: "https://en.wikipedia.org/wiki/Okapi_BM25", type: "article" },
    { title: "NeetCode — System Design Playlist", url: "https://www.youtube.com/@NeetCode", type: "video" }
  ],

  quiz: [
    {
      question: "In a content moderation system design, you need to achieve 99.5% recall for CSAM (child sexual abuse material) while keeping false positive rate below 0.5%. These objectives are in tension. What architectural pattern resolves this tension?",
      options: [
        "Train a single classifier with a loss function that weights recall 100x higher than precision",
        "Use a cascading multi-stage pipeline: a high-recall (low threshold) classifier catches all possible violations including false positives, then a high-precision classifier filters the flagged items — combining high recall from stage 1 with high precision from stage 2",
        "Use a different model for each content category and ensemble their predictions",
        "Apply oversampling of CSAM examples in training to force the model to prioritise recall"
      ],
      answer: 1,
      explanation: "The cascade pattern resolves the recall-precision tension elegantly. Stage 1: set a very low decision threshold (e.g., 0.1 instead of 0.5) → catches 99.9%+ of violations but also flags many safe posts (high false positive rate). Stage 2: a more precise, potentially slower classifier (or human review) processes only the stage-1 flagged items, filtering out false positives. The key insight: stage 2 only processes ~5-10% of total volume (items flagged by stage 1), so it can afford to be much more computationally expensive. This is how Gmail's spam filter works: a fast classifier flags potential spam, and a slower, more precise neural network makes the final decision. For CSAM specifically, stage 2 might include perceptual hashing against a known CSAM database (PhotoDNA) for zero false negatives on known material."
    }
  ]
};
