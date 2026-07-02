// ═══════════════════════════════════════════════════════════════
// DAY 20 — TensorFlow & Keras: Model API, Callbacks & Production Deployment
// Phase 2, Week 4 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 20, phase: 2, week: 4,
  weekday: "Thursday",
  type: "lesson",
  title: "TensorFlow & Keras: Model API, Callbacks & Production Deployment",
  shortTitle: "TensorFlow & Keras",
  description: "Master TensorFlow 2.x and Keras \u2014 the Functional API, custom training loops, callbacks, TF-Serving, and exporting SavedModels for production deployment.",
  topics: ["tensorflow", "keras", "functional-api", "custom-training", "saved-model", "tf-serving"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["tensorflow", "python"],

  objectives: [
    "Build models using Keras Functional API for multi-input/multi-output architectures",
    "Write custom training loops using tf.GradientTape for full control",
    "Configure callbacks: EarlyStopping, ModelCheckpoint, ReduceLROnPlateau, TensorBoard",
    "Export models as SavedModel format for TF-Serving deployment",
    "Use tf.data pipeline for high-performance input preprocessing",
    "Compare TensorFlow and PyTorch deployment trade-offs for production systems"
  ],

  theory: `<h3>TensorFlow 2.x — Production-Grade ML</h3>
<p>While PyTorch dominates research, TensorFlow/Keras remains widely deployed in production — especially at Google and in mobile (TFLite) and web (TF.js) contexts. Understanding both frameworks is essential for ML engineering roles.</p>

<h3>Keras Functional API — Multi-Input Architectures</h3>
<pre><code class="language-python">import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers

# Functional API — explicit tensor flow graph
text_input = keras.Input(shape=(128,), name="tokens")
meta_input = keras.Input(shape=(16,),  name="metadata")

# Text branch
x = layers.Embedding(vocab_size, 64)(text_input)
x = layers.GlobalAveragePooling1D()(x)
x = layers.Dense(64, activation="relu")(x)

# Metadata branch
m = layers.Dense(32, activation="relu")(meta_input)

# Merge
combined = layers.concatenate([x, m])
output = layers.Dense(1, activation="sigmoid", name="output")(combined)

model = keras.Model(inputs=[text_input, meta_input], outputs=output)
model.summary()
keras.utils.plot_model(model, show_shapes=True, to_file="model.png")</code></pre>

<h3>Custom Training Loop with tf.GradientTape</h3>
<pre><code class="language-python">import tensorflow as tf

loss_fn  = tf.keras.losses.SparseCategoricalCrossentropy(from_logits=True)
optimizer = tf.keras.optimizers.AdamW(learning_rate=1e-3, weight_decay=1e-4)
train_acc = tf.keras.metrics.SparseCategoricalAccuracy()

@tf.function  # Compile to TF graph for 3-5x speedup
def train_step(x_batch, y_batch):
    with tf.GradientTape() as tape:
        logits = model(x_batch, training=True)
        loss   = loss_fn(y_batch, logits)
        loss   += sum(model.losses)            # Add L2 regularisation losses
    grads = tape.gradient(loss, model.trainable_variables)
    optimizer.apply_gradients(zip(grads, model.trainable_variables))
    train_acc.update_state(y_batch, logits)
    return loss

for epoch in range(10):
    train_acc.reset_state()
    for x_batch, y_batch in train_ds:
        loss = train_step(x_batch, y_batch)
    print(f"Epoch {epoch+1}: loss={loss:.4f} acc={train_acc.result():.4f}")</code></pre>

<h3>Callbacks — Training Lifecycle Hooks</h3>
<pre><code class="language-python">callbacks = [
    keras.callbacks.EarlyStopping(monitor="val_loss", patience=5, restore_best_weights=True),
    keras.callbacks.ModelCheckpoint("best_model.keras", monitor="val_accuracy",
                                    save_best_only=True, mode="max"),
    keras.callbacks.ReduceLROnPlateau(monitor="val_loss", factor=0.5, patience=3, min_lr=1e-6),
    keras.callbacks.TensorBoard(log_dir="./logs", histogram_freq=1, update_freq="epoch"),
]

model.compile(optimizer="adamw", loss="sparse_categorical_crossentropy", metrics=["accuracy"])
history = model.fit(train_ds, validation_data=val_ds, epochs=50, callbacks=callbacks)</code></pre>

<h3>SavedModel Export & TF-Serving</h3>
<pre><code class="language-python"># Export as SavedModel (production format)
model.export("saved_model/1")           # TF-Serving versioning

# Load and inspect signatures
loaded = tf.saved_model.load("saved_model/1")
print(list(loaded.signatures.keys()))   # ['serving_default']
infer = loaded.signatures["serving_default"]
result = infer(tokens=tf.constant([[1,2,3,...]], dtype=tf.int32))

# TFLite conversion (mobile deployment)
converter = tf.lite.TFLiteConverter.from_saved_model("saved_model/1")
converter.optimizations = [tf.lite.Optimize.DEFAULT]  # Dynamic range quantization
tflite_model = converter.convert()
open("model.tflite", "wb").write(tflite_model)</code></pre>

<div class="info-box tip">💡 <strong>@tf.function:</strong> Decorating your train step with @tf.function compiles it into a static TF graph (like TF 1.x graph mode), eliminating Python interpreter overhead. Expect 3–5x speedup on typical training loops.</div>`,

  resources: [
    { title: "Keras Documentation", url: "https://keras.io/", type: "official" },
    { title: "TensorFlow Guide \u2014 Custom Training", url: "https://www.tensorflow.org/guide/advanced_autodiff", type: "official" },
    { title: "TensorFlow \u2014 SavedModel Guide", url: "https://www.tensorflow.org/guide/saved_model", type: "official" },
    { title: "TF-Serving Documentation", url: "https://www.tensorflow.org/tfx/guide/serving", type: "official" },
    { title: "TensorFlow Data Pipeline (tf.data)", url: "https://www.tensorflow.org/guide/data", type: "official" },
    { title: "Keras Functional API Guide", url: "https://keras.io/guides/functional_api/", type: "official" },
    { title: "Keras Callbacks API", url: "https://keras.io/api/callbacks/", type: "official" },
    { title: "Writing a Training Loop From Scratch (Keras Guide)", url: "https://keras.io/guides/writing_a_training_loop_from_scratch/", type: "official" },
    { title: "TensorFlow Lite Guide", url: "https://www.tensorflow.org/lite/guide", type: "official" },
    { title: "TensorFlow.js Guide", url: "https://www.tensorflow.org/js/guide", type: "official" }
  ],

  exercises: [
    { title: "Implement custom callback", description: "Write a custom Keras callback that logs GPU memory usage (via nvidia-smi) at the end of each epoch and prints a warning if memory exceeds 80% utilisation.", hint: "Subclass keras.callbacks.Callback and override on_epoch_end(). Use subprocess.check_output(['nvidia-smi','--query-gpu=memory.used','--format=csv,noheader'])." },
    { title: "TF vs PyTorch comparison", description: "Train the same 3-layer MLP on MNIST in both TensorFlow (Functional API) and PyTorch (nn.Module). Measure: time per epoch, final test accuracy, model file size. Print a comparison table.", hint: "Use tf.keras.datasets.mnist for TF and torchvision.datasets.MNIST for PyTorch. Aim for 97%+ accuracy in both." }
  ],

  quiz: [
    { question: "What does `@tf.function` do to a Python function?", options: ["It makes it run on GPU automatically", "It traces the function once and compiles it to a static TensorFlow graph, eliminating Python overhead on subsequent calls", "It adds automatic differentiation", "It parallelises the function across CPU cores"], answer: 1, explanation: "@tf.function uses AutoGraph to trace Python code into a TF computation graph. The first call is slower (tracing), but all subsequent calls execute the pre-compiled graph \u2014 3-5x faster." },
    { question: "What is the advantage of the Keras Functional API over Sequential?", options: ["Sequential is deprecated", "Functional API supports multi-input, multi-output models, shared layers, and non-linear topologies that Sequential cannot express", "Functional models train faster", "Functional API doesn't require calling model.compile()"], answer: 1, explanation: "Sequential is limited to a linear stack of layers. Functional API uses explicit tensor wiring, enabling complex architectures like ResNet skip connections, multi-modal inputs, and auxiliary outputs." }
  ]
};
