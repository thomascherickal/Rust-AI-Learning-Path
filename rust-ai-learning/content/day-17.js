export default {
  day: 17,
  date: "2026-06-30",
  phase: 1,
  week: 4,
  weekday: "Tuesday",
  type: "lesson",
  title: "TensorFlow Custom Training Loops & GradientTape",
  shortTitle: "TF Custom Training",
  description: "Take full control of the training process with GradientTape and custom loops — essential for research code and novel architectures.",
  topics: ["gradient-tape", "custom-training", "optimizers", "grad-clipping", "mixed-precision", "tf-function"],
  estimatedTime: "3 hours",
  difficulty: "intermediate",
  techPills: ["tf", "python"],

  objectives: [
    "Use tf.GradientTape to compute gradients manually",
    "Build subclassed Keras models with custom forward passes",
    "Write a complete training loop from scratch without model.fit()",
    "Implement gradient clipping to prevent exploding gradients",
    "Use @tf.function to compile training steps into TensorFlow graphs",
    "Track metrics manually and log to TensorBoard"
  ],

  theory: `
<h3>GradientTape — The Foundation of Custom Training</h3>
<p>tf.GradientTape records every operation performed inside its context. When you call tape.gradient(), it uses these recordings to compute derivatives via automatic differentiation (autograd).</p>

<pre><code class="language-python">import tensorflow as tf
import numpy as np

# ─── BASIC GRADIENT COMPUTATION ───────────────────────────────
# y = x^2 -> dy/dx = 2x
x = tf.Variable(3.0)
with tf.GradientTape() as tape:
    y = x ** 2
grad = tape.gradient(y, x)
print(f"y=x^2 at x=3: gradient = {grad.numpy()}")  # 6.0

# Multiple variables — compute all gradients at once
W = tf.Variable(tf.random.normal([4, 2]))
b = tf.Variable(tf.zeros([2]))
x_input = tf.constant([[1., 2., 3., 4.]])
y_true = tf.constant([[1., 0.]])

with tf.GradientTape() as tape:
    logits = x_input @ W + b
    loss = tf.reduce_mean(tf.keras.losses.binary_crossentropy(y_true, tf.sigmoid(logits)))

grads = tape.gradient(loss, [W, b])
print(f"grad W shape: {grads[0].shape}, grad b shape: {grads[1].shape}")
</code></pre>

<h3>Subclassed Model — Maximum Flexibility</h3>
<pre><code class="language-python">class ResidualBlock(tf.keras.layers.Layer):
    def __init__(self, units: int, dropout: float = 0.1, **kwargs):
        super().__init__(**kwargs)
        self.dense1 = tf.keras.layers.Dense(units, use_bias=False)
        self.dense2 = tf.keras.layers.Dense(units, use_bias=False)
        self.bn1 = tf.keras.layers.BatchNormalization()
        self.bn2 = tf.keras.layers.BatchNormalization()
        self.drop = tf.keras.layers.Dropout(dropout)

    def call(self, x: tf.Tensor, training: bool = False) -> tf.Tensor:
        residual = x  # Skip connection
        x = self.bn1(self.dense1(x), training=training)
        x = tf.nn.gelu(x)   # GELU — smoother than ReLU, used in transformers
        x = self.drop(x, training=training)
        x = self.bn2(self.dense2(x), training=training)
        return tf.nn.gelu(x + residual)  # Add skip connection

class MLP(tf.keras.Model):
    def __init__(self, hidden: int, num_classes: int, depth: int = 3):
        super().__init__()
        self.embed = tf.keras.layers.Dense(hidden)
        self.blocks = [ResidualBlock(hidden) for _ in range(depth)]
        self.head = tf.keras.layers.Dense(num_classes)

    def call(self, x: tf.Tensor, training: bool = False) -> tf.Tensor:
        x = tf.nn.gelu(self.embed(x))
        for block in self.blocks:
            x = block(x, training=training)
        return self.head(x)  # Logits (no activation — use from_logits=True in loss)
</code></pre>

<h3>Complete Custom Training Loop</h3>
<pre><code class="language-python">import tensorflow as tf
import time

# Setup
model = MLP(hidden=256, num_classes=10, depth=4)
optimizer = tf.keras.optimizers.AdamW(learning_rate=1e-3, weight_decay=1e-4)
loss_fn = tf.keras.losses.SparseCategoricalCrossentropy(from_logits=True)

# Metrics
train_loss = tf.keras.metrics.Mean(name="train_loss")
train_acc  = tf.keras.metrics.SparseCategoricalAccuracy(name="train_acc")
val_loss   = tf.keras.metrics.Mean(name="val_loss")
val_acc    = tf.keras.metrics.SparseCategoricalAccuracy(name="val_acc")

# @tf.function compiles to a TF graph — typically 3-10x faster!
@tf.function
def train_step(x_batch: tf.Tensor, y_batch: tf.Tensor) -> tf.Tensor:
    with tf.GradientTape() as tape:
        logits = model(x_batch, training=True)
        loss = loss_fn(y_batch, logits)
        loss += sum(model.losses)  # Add L2 regularization losses

    grads = tape.gradient(loss, model.trainable_variables)

    # Gradient clipping — essential for stability!
    grads, global_norm = tf.clip_by_global_norm(grads, clip_norm=1.0)

    optimizer.apply_gradients(zip(grads, model.trainable_variables))
    train_loss.update_state(loss)
    train_acc.update_state(y_batch, logits)
    return loss

@tf.function
def val_step(x_batch: tf.Tensor, y_batch: tf.Tensor):
    logits = model(x_batch, training=False)
    loss = loss_fn(y_batch, logits)
    val_loss.update_state(loss)
    val_acc.update_state(y_batch, logits)

# Load data
(x_tr, y_tr), (x_te, y_te) = tf.keras.datasets.mnist.load_data()
x_tr = x_tr.reshape(-1, 784).astype("float32") / 255.0
x_te = x_te.reshape(-1, 784).astype("float32") / 255.0

EPOCHS, BATCH = 15, 256
train_ds = tf.data.Dataset.from_tensor_slices((x_tr, y_tr)).shuffle(60000).batch(BATCH).prefetch(tf.data.AUTOTUNE)
val_ds   = tf.data.Dataset.from_tensor_slices((x_te, y_te)).batch(BATCH).prefetch(tf.data.AUTOTUNE)

# Training loop
best_val_acc = 0.0
for epoch in range(1, EPOCHS + 1):
    t = time.time()
    train_loss.reset_state(); train_acc.reset_state()
    val_loss.reset_state(); val_acc.reset_state()

    for x_b, y_b in train_ds:
        train_step(x_b, y_b)

    for x_b, y_b in val_ds:
        val_step(x_b, y_b)

    if val_acc.result() > best_val_acc:
        best_val_acc = val_acc.result()
        model.save_weights("best_weights.weights.h5")

    print(f"Epoch {epoch:02d} [{time.time()-t:.1f}s] "
          f"loss={train_loss.result():.4f} acc={train_acc.result():.4f} "
          f"val_loss={val_loss.result():.4f} val_acc={val_acc.result():.4f}")

print(f"\\nBest val accuracy: {best_val_acc:.4f}")
</code></pre>
  `,

  resources: [
    { title: "TF GradientTape Guide", url: "https://www.tensorflow.org/guide/advanced_autodiff", type: "official" },
    { title: "Custom Training Walkthrough", url: "https://www.tensorflow.org/guide/keras/writing_a_training_loop_from_scratch", type: "official" },
    { title: "tf.function Guide", url: "https://www.tensorflow.org/guide/function", type: "official" },
    { title: "Gradient Clipping in TF", url: "https://www.tensorflow.org/api_docs/python/tf/clip_by_global_norm", type: "official" },
    { title: "Understanding GELU Activation", url: "https://arxiv.org/abs/1606.08415", type: "article" }
  ],

  exercises: [
    {
      title: "Implement Learning Rate Warmup",
      description: "Add a linear warmup schedule to the custom training loop: for the first 5 epochs, linearly increase lr from 1e-6 to 1e-3. After that, use cosine annealing. Implement as a LearningRateSchedule subclass.",
      hint: "Subclass tf.keras.optimizers.schedules.LearningRateSchedule and implement __call__(step). Pass it to Adam's learning_rate argument."
    },
    {
      title: "Mixed Precision Training",
      description: "Enable TF mixed precision (float16 compute, float32 weights). Add tf.keras.mixed_precision.set_global_policy('mixed_float16') and wrap the optimizer with LossScaleOptimizer. Benchmark: how much faster is mixed precision?",
      hint: "from tensorflow.keras.mixed_precision import LossScaleOptimizer, set_global_policy. Note: output layer must be cast to float32."
    }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Gradient accumulation for large batch simulation
@tf.function
def accumulate_gradients(x_batch, y_batch, accum_steps=4):
    """Simulate large batch by accumulating gradients over multiple micro-batches."""
    accumulated_grads = [tf.zeros_like(v) for v in model.trainable_variables]
    total_loss = 0.0
    chunk_size = tf.shape(x_batch)[0] // accum_steps

    for i in range(accum_steps):
        x_chunk = x_batch[i*chunk_size:(i+1)*chunk_size]
        y_chunk = y_batch[i*chunk_size:(i+1)*chunk_size]
        with tf.GradientTape() as tape:
            logits = model(x_chunk, training=True)
            loss = loss_fn(y_chunk, logits) / tf.cast(accum_steps, tf.float32)
        grads = tape.gradient(loss, model.trainable_variables)
        accumulated_grads = [ag + g for ag, g in zip(accumulated_grads, grads)]
        total_loss += loss

    optimizer.apply_gradients(zip(accumulated_grads, model.trainable_variables))
    return total_loss
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Gradient Accumulation:</strong>
  <ol>
    <li>Why divide loss by accum_steps? What goes wrong mathematically if you don't?</li>
    <li>This uses @tf.function but has Python-range loops inside. Will this work? What are the tracing implications?</li>
    <li>Where is gradient clipping missing? How would you add it here?</li>
    <li>When is gradient accumulation useful? (Think: GPU memory, large batch sizes)</li>
  </ol>
</div>
  `,

  quiz: [
    {
      question: "What does @tf.function do to a Python function?",
      options: [
        "It runs the function on the GPU automatically",
        "It traces the function once and compiles it into an optimized TensorFlow computation graph, making subsequent calls much faster",
        "It adds gradient computation to the function",
        "It makes the function thread-safe"
      ],
      answer: 1,
      explanation: "@tf.function uses 'tracing' — it runs the function once with symbolic tensors to record operations into a graph, then compiles that graph with XLA. Subsequent calls use the compiled graph directly. Speedups are typically 3-10x for training steps. Python-level side effects (print, list.append) only run during the tracing, not every call!"
    }
  ]
};
