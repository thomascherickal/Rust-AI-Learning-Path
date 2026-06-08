export default {
  day: 16,
  date: "2026-06-29",
  phase: 1,
  week: 4,
  weekday: "Monday",
  type: "project",
  title: "PROJECT 7: TensorFlow Foundations — Your First Neural Network",
  shortTitle: "TensorFlow Basics",
  description: "Get hands-on with TensorFlow 2.x — tensors, eager execution, Keras Sequential API, and your first trained model achieving >97% on MNIST.",
  topics: ["tensorflow", "tensors", "eager-mode", "keras", "sequential-api", "layers", "callbacks"],
  estimatedTime: "4 hours",
  difficulty: "beginner",
  techPills: ["tf", "python"],

  objectives: [
    "Create, manipulate, and operate on TensorFlow tensors",
    "Understand eager execution vs. graph execution (@tf.function)",
    "Build models with the Keras Sequential and Functional APIs",
    "Use callbacks: EarlyStopping, ReduceLROnPlateau, ModelCheckpoint",
    "Evaluate models: confusion matrix, classification report",
    "Save and load models in the modern .keras format"
  ],

  theory: `
<h3>TensorFlow 2.x — Architecture Overview</h3>

<pre><code class="language-python">import tensorflow as tf
import numpy as np

print(f"TF version: {tf.__version__}")
print(f"GPU available: {bool(tf.config.list_physical_devices('GPU'))}")

# ─── TENSORS ──────────────────────────────────────────────────
scalar = tf.constant(3.14)
vector = tf.constant([1., 2., 3.])
matrix = tf.constant([[1., 2.], [3., 4.]])
tensor3 = tf.zeros([2, 3, 4])  # All zeros, shape (2,3,4)

print(f"Shape: {matrix.shape}, dtype: {matrix.dtype}")

# Tensor operations — all differentiable!
a = tf.constant([[1., 2.], [3., 4.]])
b = tf.constant([[5., 6.], [7., 8.]])
print(a @ b)       # Matrix multiplication
print(tf.reduce_sum(a, axis=0))  # Sum along axis

# Variables — trainable parameters
W = tf.Variable(tf.random.glorot_uniform([784, 128]))
b = tf.Variable(tf.zeros([128]))

# Interop with NumPy
arr = np.array([1., 2., 3.])
t = tf.constant(arr)
back_to_numpy = t.numpy()  # In eager mode

# ─── KERAS SEQUENTIAL MODEL ───────────────────────────────────
from tensorflow import keras

def build_model(input_dim=784, num_classes=10) -> keras.Model:
    return keras.Sequential([
        keras.layers.Input(shape=(input_dim,), name="input"),
        keras.layers.Dense(512, name="dense_1"),
        keras.layers.BatchNormalization(name="bn_1"),
        keras.layers.Activation("relu", name="relu_1"),
        keras.layers.Dropout(0.3, name="dropout_1"),
        keras.layers.Dense(256, name="dense_2"),
        keras.layers.BatchNormalization(name="bn_2"),
        keras.layers.Activation("relu", name="relu_2"),
        keras.layers.Dropout(0.2, name="dropout_2"),
        keras.layers.Dense(num_classes, activation="softmax", name="output"),
    ], name="mnist_classifier")

model = build_model()
model.summary()

# ─── COMPILE ──────────────────────────────────────────────────
model.compile(
    optimizer=keras.optimizers.Adam(learning_rate=1e-3),
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"],
)

# ─── DATA ─────────────────────────────────────────────────────
(x_train, y_train), (x_test, y_test) = keras.datasets.mnist.load_data()
x_train = x_train.reshape(-1, 784).astype("float32") / 255.0
x_test  = x_test.reshape(-1, 784).astype("float32") / 255.0

# ─── TRAIN ────────────────────────────────────────────────────
callbacks = [
    keras.callbacks.EarlyStopping(monitor="val_loss", patience=3, restore_best_weights=True),
    keras.callbacks.ReduceLROnPlateau(monitor="val_loss", patience=2, factor=0.5, min_lr=1e-6),
    keras.callbacks.ModelCheckpoint("best_mnist.keras", save_best_only=True, monitor="val_accuracy"),
    keras.callbacks.TensorBoard(log_dir="./logs"),
]

history = model.fit(
    x_train, y_train,
    epochs=20,
    batch_size=256,
    validation_split=0.1,
    callbacks=callbacks,
    verbose=1,
)

# ─── EVALUATE ─────────────────────────────────────────────────
loss, acc = model.evaluate(x_test, y_test, verbose=0)
print(f"\\nTest accuracy: {acc:.4f}")  # Target: > 97%

# Confusion matrix
y_pred = np.argmax(model.predict(x_test), axis=1)
from sklearn.metrics import classification_report
print(classification_report(y_test, y_pred, target_names=[str(i) for i in range(10)]))

# Save model
model.save("mnist_model.keras")
loaded = keras.models.load_model("mnist_model.keras")
</code></pre>

<h3>Visualizing Training History</h3>
<pre><code class="language-python">import matplotlib.pyplot as plt

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 4))

ax1.plot(history.history['accuracy'], label='Train')
ax1.plot(history.history['val_accuracy'], label='Val')
ax1.set_title('Accuracy'); ax1.legend(); ax1.set_xlabel('Epoch')

ax2.plot(history.history['loss'], label='Train')
ax2.plot(history.history['val_loss'], label='Val')
ax2.set_title('Loss'); ax2.legend(); ax2.set_xlabel('Epoch')

plt.tight_layout()
plt.savefig('training_history.png', dpi=150)
plt.show()
</code></pre>
  `,

  project: {
    icon: "🧠",
    num: 7,
    title: "TensorFlow Foundations — MNIST Classifier",
    requirements: [
      "TensorFlow 2.x with Keras Sequential API",
      "Model with BatchNormalization, Dropout, and multiple Dense layers",
      "Callbacks: EarlyStopping, ReduceLROnPlateau, ModelCheckpoint",
      "Final test accuracy > 97% on MNIST",
      "Training history plot saved as PNG"
    ],
    deliverables: [
      "Working Python script that trains and evaluates the model",
      "best_mnist.keras model file saved",
      "training_history.png plot",
      "Classification report (sklearn) printed to console",
      "Brief notes: what hyperparameters gave best results"
    ],
    steps: [
      "Install TensorFlow: uv pip install tensorflow tensorflow-datasets scikit-learn matplotlib",
      "Load and preprocess MNIST (normalize to [0,1], reshape to 784)",
      "Build the Sequential model with the architecture above",
      "Compile with Adam optimizer and sparse_categorical_crossentropy loss",
      "Add all 4 callbacks and train with validation_split=0.1",
      "Evaluate on test set — verify > 97% accuracy",
      "Generate classification report and plot training history",
      "Save model and verify it loads correctly"
    ]
  },

  resources: [
    { title: "TensorFlow 2.x Getting Started", url: "https://www.tensorflow.org/tutorials/quickstart/beginner", type: "official" },
    { title: "Keras Sequential API Guide", url: "https://keras.io/guides/sequential_model/", type: "official" },
    { title: "Keras Callbacks Documentation", url: "https://keras.io/api/callbacks/", type: "official" },
    { title: "TensorBoard Tutorial", url: "https://www.tensorflow.org/tensorboard/get_started", type: "official" },
    { title: "Deep Learning with Python (Book)", url: "https://www.manning.com/books/deep-learning-with-python-second-edition", type: "book" },
    { title: "3Blue1Brown — Neural Networks", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi", type: "video" }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Keras model with custom layer
import tensorflow as tf

class ScaledDotProductAttention(tf.keras.layers.Layer):
    """Mini attention layer for MLP networks."""
    def __init__(self, units, **kwargs):
        super().__init__(**kwargs)
        self.units = units
        self.W_q = tf.keras.layers.Dense(units)
        self.W_k = tf.keras.layers.Dense(units)
        self.W_v = tf.keras.layers.Dense(units)
        self.scale = units ** -0.5

    def call(self, x, training=False):
        q = self.W_q(x)
        k = self.W_k(x)
        v = self.W_v(x)
        scores = tf.matmul(q, k, transpose_b=True) * self.scale
        weights = tf.nn.softmax(scores)
        return tf.matmul(weights, v)

    def get_config(self):  # Required for model saving!
        config = super().get_config()
        config["units"] = self.units
        return config
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis:</strong>
  <ol>
    <li>Why is get_config() required? What happens if you save/load a model without it?</li>
    <li>This applies attention to a flat vector (1D) rather than a sequence. What shape does the output have?</li>
    <li>The scale factor is units**-0.5. Where does this come from? (Hint: "Attention Is All You Need" paper)</li>
    <li>How would you add this layer to the MNIST model above? What shape is the input to this layer?</li>
  </ol>
</div>
  `,

  exercises: [
    {
      title: "Hyperparameter Tuning",
      description: "Train 3 versions of the MNIST model with different hyperparameters: (A) smaller model [256, 128], (B) different optimizer SGD+momentum, (C) different activations (LeakyReLU). Compare test accuracy and training time in a table.",
      hint: "Use keras.optimizers.SGD(lr=0.01, momentum=0.9, nesterov=True). For LeakyReLU: keras.layers.LeakyReLU(alpha=0.2)."
    },
    {
      title: "Visualize Model Predictions",
      description: "After training, find 10 misclassified test examples. Display each with matplotlib: show the image, the true label, and the model's predicted probabilities as a bar chart.",
      hint: "y_pred = model.predict(x_test); misclassified = np.where(np.argmax(y_pred, axis=1) != y_test)[0]"
    }
  ],

  quiz: [
    {
      question: "What does BatchNormalization do during training vs inference?",
      options: [
        "It always normalizes using the current batch statistics",
        "During training: uses batch mean/variance. During inference: uses running statistics from training. This is why training=True matters!",
        "It has no effect during inference — it only helps training speed",
        "It normalizes weights, not activations"
      ],
      answer: 1,
      explanation: "BatchNorm maintains running mean/variance statistics. During training (training=True), it normalizes using the current batch. During inference (training=False), it uses the exponential moving averages accumulated during training. Passing training=False incorrectly causes BN to behave wrongly — a common bug!"
    }
  ]
};
