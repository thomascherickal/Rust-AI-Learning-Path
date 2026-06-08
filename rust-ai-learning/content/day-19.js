export default {
  day: 19,
  date: "2026-07-02",
  phase: 1,
  week: 4,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 8: CNN Image Classifier on CIFAR-10",
  shortTitle: "CNN CIFAR-10",
  description: "Train a convolutional neural network on CIFAR-10 achieving >85% test accuracy using modern training techniques.",
  topics: ["cnn", "cifar-10", "convolutions", "batch-norm", "dropout", "data-augmentation", "residual"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["tf", "python"],

  objectives: [
    "Build a deep CNN with residual-style connections and BatchNormalization",
    "Use the tf.data pipeline from Day 18 with proper augmentation",
    "Achieve >85% test accuracy on CIFAR-10",
    "Implement cosine learning rate annealing and SGD with momentum",
    "Profile and optimize training speed",
    "Visualize filters, feature maps, and misclassified examples"
  ],

  theory: `
<h3>CIFAR-10 Architecture Design</h3>
<p>CIFAR-10 has 32x32 RGB images across 10 classes. Modern approaches use: (1) aggressive data augmentation, (2) BatchNorm after every conv, (3) residual connections, (4) SGD + cosine annealing.</p>

<pre><code class="language-python">import tensorflow as tf
from tensorflow import keras
import numpy as np
import math

# ─── DATA ─────────────────────────────────────────────────────
(x_tr, y_tr), (x_te, y_te) = keras.datasets.cifar10.load_data()
y_tr, y_te = y_tr.squeeze(), y_te.squeeze()

CLASSES = ["airplane", "automobile", "bird", "cat", "deer",
           "dog", "frog", "horse", "ship", "truck"]

CIFAR_MEAN = tf.constant([0.4914, 0.4822, 0.4465])
CIFAR_STD  = tf.constant([0.2471, 0.2435, 0.2616])

def normalize(x, y):
    x = tf.cast(x, tf.float32) / 255.0
    x = (x - CIFAR_MEAN) / CIFAR_STD
    return x, y

def augment(x, y):
    x = tf.image.random_flip_left_right(x)
    # Random crop: pad 4 pixels then crop back to 32x32
    x = tf.pad(x, [[4, 4], [4, 4], [0, 0]], mode="REFLECT")
    x = tf.image.random_crop(x, size=[32, 32, 3])
    x = tf.image.random_brightness(x, 0.1)
    x = tf.image.random_contrast(x, 0.9, 1.1)
    return x, y

BATCH = 128
train_ds = (tf.data.Dataset.from_tensor_slices((x_tr, y_tr))
    .shuffle(50000)
    .map(augment, num_parallel_calls=tf.data.AUTOTUNE)
    .map(normalize, num_parallel_calls=tf.data.AUTOTUNE)
    .batch(BATCH, drop_remainder=True)
    .prefetch(tf.data.AUTOTUNE))

val_ds = (tf.data.Dataset.from_tensor_slices((x_te, y_te))
    .map(normalize, num_parallel_calls=tf.data.AUTOTUNE)
    .cache()
    .batch(256)
    .prefetch(tf.data.AUTOTUNE))

# ─── MODEL ────────────────────────────────────────────────────
def conv_bn_relu(x, filters, kernel=3, strides=1, name_prefix=""):
    x = keras.layers.Conv2D(filters, kernel, strides=strides, padding="same",
        use_bias=False, name=f"{name_prefix}_conv")(x)
    x = keras.layers.BatchNormalization(name=f"{name_prefix}_bn")(x)
    return keras.layers.Activation("relu", name=f"{name_prefix}_relu")(x)

def residual_block(x, filters, downsample=False, name="block"):
    strides = 2 if downsample else 1
    residual = x

    x = conv_bn_relu(x, filters, strides=strides, name_prefix=f"{name}_1")
    x = conv_bn_relu(x, filters, name_prefix=f"{name}_2")

    if downsample or residual.shape[-1] != filters:
        residual = keras.layers.Conv2D(filters, 1, strides=strides, padding="same", use_bias=False)(residual)
        residual = keras.layers.BatchNormalization()(residual)

    return keras.layers.Add()([x, residual])

def build_cifar_net(num_classes=10) -> keras.Model:
    inp = keras.Input(shape=(32, 32, 3), name="input")

    # Stem
    x = conv_bn_relu(inp, 64, name_prefix="stem")

    # Stage 1: 64 filters
    x = residual_block(x, 64, name="s1_b1")
    x = residual_block(x, 64, name="s1_b2")

    # Stage 2: 128 filters (downsample)
    x = residual_block(x, 128, downsample=True, name="s2_b1")
    x = residual_block(x, 128, name="s2_b2")
    x = keras.layers.SpatialDropout2D(0.1)(x)

    # Stage 3: 256 filters (downsample)
    x = residual_block(x, 256, downsample=True, name="s3_b1")
    x = residual_block(x, 256, name="s3_b2")
    x = keras.layers.SpatialDropout2D(0.1)(x)

    # Head
    x = keras.layers.GlobalAveragePooling2D()(x)
    x = keras.layers.Dense(256, activation="relu")(x)
    x = keras.layers.Dropout(0.4)(x)
    out = keras.layers.Dense(num_classes, activation="softmax")(x)

    return keras.Model(inp, out, name="cifar_resnet")

model = build_cifar_net()
model.summary()
print(f"Parameters: {model.count_params():,}")

# ─── TRAINING ─────────────────────────────────────────────────
EPOCHS = 100
STEPS_PER_EPOCH = len(x_tr) // BATCH

def cosine_schedule(epoch, lr):
    return 0.1 * (1 + math.cos(math.pi * epoch / EPOCHS)) / 2

model.compile(
    optimizer=keras.optimizers.SGD(0.1, momentum=0.9, nesterov=True),
    loss=keras.losses.SparseCategoricalCrossentropy(),
    metrics=["accuracy"]
)

history = model.fit(
    train_ds,
    epochs=EPOCHS,
    validation_data=val_ds,
    callbacks=[
        keras.callbacks.LearningRateScheduler(cosine_schedule),
        keras.callbacks.ModelCheckpoint("best_cifar.keras", save_best_only=True, monitor="val_accuracy"),
    ]
)

# ─── EVALUATION ───────────────────────────────────────────────
best = keras.models.load_model("best_cifar.keras")
loss, acc = best.evaluate(val_ds, verbose=0)
print(f"\\nBest Test Accuracy: {acc:.4f}")  # Target: > 85%

# Per-class accuracy
y_pred = np.argmax(best.predict(val_ds), axis=1)
for i, cls in enumerate(CLASSES):
    mask = y_te == i
    cls_acc = np.mean(y_pred[mask] == y_te[mask])
    print(f"  {cls:12s}: {cls_acc:.2%}")
</code></pre>
  `,

  project: {
    icon: "📸",
    num: 8,
    title: "CNN Image Classifier on CIFAR-10",
    requirements: [
      "CNN with at least 3 conv stages and residual connections",
      "BatchNormalization after every convolutional layer",
      "Data augmentation: random flip + random crop with padding",
      "SGD with momentum + cosine learning rate annealing",
      "Final test accuracy > 85%"
    ],
    deliverables: [
      "Training script producing a saved best_cifar.keras model",
      "Test accuracy > 85% (print to console)",
      "Per-class accuracy table",
      "3 example misclassified images with their predicted probabilities (matplotlib)",
      "Training history plot (accuracy + loss)"
    ],
    steps: [
      "Load CIFAR-10 and verify class distribution (should be balanced: 5000/class)",
      "Build the augmentation + normalization tf.data pipeline",
      "Design the CNN architecture with residual blocks",
      "Compile with SGD + momentum and cosine schedule",
      "Train for 100 epochs with ModelCheckpoint",
      "Load best model and evaluate per-class accuracy",
      "Visualize 3 misclassified examples with probability bars",
      "Document: which classes have lowest accuracy and why?"
    ]
  },

  resources: [
    { title: "CIFAR-10 Dataset Overview", url: "https://www.cs.toronto.edu/~kriz/cifar.html", type: "official" },
    { title: "Deep Residual Learning (He et al.)", url: "https://arxiv.org/abs/1512.03385", type: "article" },
    { title: "Bag of Tricks for Image Classification", url: "https://arxiv.org/abs/1812.01187", type: "article" },
    { title: "SGDR: Cosine Annealing (paper)", url: "https://arxiv.org/abs/1608.03983", type: "article" },
    { title: "Spatial Dropout in Keras", url: "https://keras.io/api/layers/regularization_layers/spatial_dropout2d/", type: "official" }
  ],

  exercises: [
    {
      title: "Compare Optimizers",
      description: "Train 3 versions with identical architecture but different optimizers: (A) SGD+momentum, (B) Adam, (C) AdamW with weight_decay=1e-4. Use same cosine schedule for all. Report final accuracy and training speed.",
      hint: "AdamW typically needs a lower initial LR than SGD: try lr=1e-3 for Adam/AdamW vs 0.1 for SGD."
    },
    {
      title: "CutMix Augmentation",
      description: "Implement CutMix augmentation: randomly cut a patch from one image and paste it into another, mixing labels proportionally to the patch area. Add it to the training pipeline and measure the accuracy improvement.",
      hint: "Generate a random bounding box, cut that region from image_b, paste into image_a. New label = lambda * label_a + (1-lambda) * label_b where lambda = patch_area / total_area."
    }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: SE (Squeeze-and-Excitation) block for channel attention
import tensorflow as tf

class SEBlock(tf.keras.layers.Layer):
    """Squeeze-and-Excitation block — recalibrates channel features adaptively."""
    def __init__(self, reduction_ratio=16, **kwargs):
        super().__init__(**kwargs)
        self.reduction_ratio = reduction_ratio
        self.gap = tf.keras.layers.GlobalAveragePooling2D()

    def build(self, input_shape):
        c = input_shape[-1]
        reduced = max(c // self.reduction_ratio, 1)
        self.squeeze = tf.keras.layers.Dense(reduced, activation="relu")
        self.excite  = tf.keras.layers.Dense(c, activation="sigmoid")
        super().build(input_shape)

    def call(self, x):
        # Squeeze: global average pool to [B, C]
        se = self.gap(x)                    # [B, C]
        # Excitation: two FC layers
        se = self.squeeze(se)               # [B, C/r]
        se = self.excite(se)                # [B, C]
        # Scale: multiply channel-wise
        se = tf.reshape(se, [-1, 1, 1, tf.shape(se)[-1]])
        return x * se                       # [B, H, W, C]
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — SE Blocks:</strong>
  <ol>
    <li>What does "Squeeze" do mathematically? What information does the global average capture?</li>
    <li>The "Excitation" uses sigmoid — why not softmax? What does each output value mean?</li>
    <li>How would you add this SE block into the residual_block() function from today?</li>
    <li>The reduction_ratio defaults to 16 — what's the computational overhead vs no SE block?</li>
    <li>Where in the residual block should you insert SE: before the skip connection add, or after?</li>
  </ol>
</div>
  `,

  quiz: [
    {
      question: "Why does residual / skip connections help train very deep networks?",
      options: [
        "They reduce the total number of parameters",
        "They allow gradients to flow directly through the skip path during backpropagation, mitigating the vanishing gradient problem in deep networks",
        "They make the network wider, increasing capacity",
        "They implement ensemble learning by combining two paths"
      ],
      answer: 1,
      explanation: "Without skip connections, gradients must flow through every layer during backprop. In deep networks (50+ layers), gradients shrink exponentially (vanishing). Skip connections provide a 'highway' for gradients to flow unchanged. This is why ResNets enabled training networks with 100-1000+ layers."
    }
  ]
};
