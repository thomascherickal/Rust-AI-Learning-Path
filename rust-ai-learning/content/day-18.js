export default {
  day: 18,
  date: "2026-07-01",
  phase: 1,
  week: 4,
  weekday: "Wednesday",
  type: "lesson",
  title: "TensorFlow Dataset API, tf.data Pipelines & Performance",
  shortTitle: "TF Data Pipelines",
  description: "Build efficient, GPU-saturating input pipelines with tf.data — the difference between slow and fast training.",
  topics: ["tf-data", "dataset-api", "prefetching", "caching", "augmentation", "tfrecord", "performance"],
  estimatedTime: "3 hours",
  difficulty: "intermediate",
  techPills: ["tf", "python"],

  objectives: [
    "Build optimal tf.data pipelines with the right operation order",
    "Use AUTOTUNE for automatic parallelism tuning",
    "Implement efficient data augmentation with tf.image",
    "Read large datasets from TFRecord files",
    "Profile pipeline performance with tf.data.experimental.optimization",
    "Avoid the 3 most common tf.data anti-patterns"
  ],

  theory: `
<h3>The Golden Rule of tf.data Pipeline Order</h3>
<div class="info-box important">
  <strong>Optimal pipeline order (always follow this):</strong>
  <ol>
    <li>from_tensor_slices() / list_files()</li>
    <li>shuffle() — must be BEFORE batch (shuffle full dataset, not batches)</li>
    <li>map() with augmentation — on individual items, not batches</li>
    <li>cache() — after cheap transforms, before expensive ones</li>
    <li>batch() — create batches</li>
    <li>prefetch(AUTOTUNE) — ALWAYS last!</li>
  </ol>
</div>

<pre><code class="language-python">import tensorflow as tf
import numpy as np

# ─── BASIC DATASET ─────────────────────────────────────────────
x = np.random.randn(10000, 32, 32, 3).astype(np.float32)
y = np.random.randint(0, 10, 10000)

ds = (tf.data.Dataset.from_tensor_slices((x, y))
    .shuffle(buffer_size=10000, reshuffle_each_iteration=True)
    .map(lambda img, lbl: (img / 255.0, lbl), num_parallel_calls=tf.data.AUTOTUNE)
    .cache()           # Cache normalized data in memory after first epoch
    .batch(128, drop_remainder=True)
    .prefetch(tf.data.AUTOTUNE))  # Prefetch while GPU trains
</code></pre>

<h3>Image Augmentation Pipeline</h3>
<pre><code class="language-python">IMAGENET_MEAN = tf.constant([0.485, 0.456, 0.406])
IMAGENET_STD  = tf.constant([0.229, 0.224, 0.225])

def normalize(image, label):
    image = tf.cast(image, tf.float32) / 255.0
    image = (image - IMAGENET_MEAN) / IMAGENET_STD
    return image, label

def augment(image, label):
    """Only applied during training!"""
    image = tf.image.random_flip_left_right(image)
    image = tf.image.random_brightness(image, max_delta=0.2)
    image = tf.image.random_contrast(image, lower=0.8, upper=1.2)
    image = tf.image.random_saturation(image, lower=0.8, upper=1.2)
    image = tf.image.random_crop(image, size=[24, 24, 3])
    image = tf.clip_by_value(image, 0.0, 1.0)  # Keep values valid after augment
    return image, label

def resize(image, label, size=32):
    image = tf.image.resize(image, [size, size])
    return image, label

# Training dataset — with augmentation
def make_train_ds(x, y, batch_size=128):
    return (tf.data.Dataset.from_tensor_slices((x, y))
        .shuffle(len(x), reshuffle_each_iteration=True)
        .map(augment, num_parallel_calls=tf.data.AUTOTUNE)
        .map(normalize, num_parallel_calls=tf.data.AUTOTUNE)
        .batch(batch_size, drop_remainder=True)
        .prefetch(tf.data.AUTOTUNE))

# Validation dataset — NO augmentation!
def make_val_ds(x, y, batch_size=256):
    return (tf.data.Dataset.from_tensor_slices((x, y))
        .map(normalize, num_parallel_calls=tf.data.AUTOTUNE)
        .cache()   # Cache normalized val data — never changes!
        .batch(batch_size)
        .prefetch(tf.data.AUTOTUNE))
</code></pre>

<h3>TFRecord — The Most Efficient Format</h3>
<pre><code class="language-python">import tensorflow as tf
import os

# ─── Writing TFRecords ─────────────────────────────────────────
def serialize_example(image: np.ndarray, label: int) -> bytes:
    """Convert image+label to serialized TFRecord."""
    feature = {
        'image': tf.train.Feature(bytes_list=tf.train.BytesList(value=[
            tf.image.encode_jpeg(image, quality=90).numpy()
        ])),
        'label': tf.train.Feature(int64_list=tf.train.Int64List(value=[label])),
        'height': tf.train.Feature(int64_list=tf.train.Int64List(value=[image.shape[0]])),
        'width': tf.train.Feature(int64_list=tf.train.Int64List(value=[image.shape[1]])),
    }
    proto = tf.train.Example(features=tf.train.Features(feature=feature))
    return proto.SerializeToString()

def write_tfrecords(images, labels, output_path, shard_size=1000):
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    shard = 0
    writer = None
    for i, (img, lbl) in enumerate(zip(images, labels)):
        if i % shard_size == 0:
            if writer: writer.close()
            writer = tf.io.TFRecordWriter(f"{output_path}-{shard:04d}.tfrecord")
            shard += 1
        writer.write(serialize_example(img, lbl))
    if writer: writer.close()
    print(f"Written {len(images)} examples in {shard} shards")

# ─── Reading TFRecords ─────────────────────────────────────────
def parse_tfrecord(serialized: tf.Tensor):
    schema = {
        'image':  tf.io.FixedLenFeature([], tf.string),
        'label':  tf.io.FixedLenFeature([], tf.int64),
        'height': tf.io.FixedLenFeature([], tf.int64),
        'width':  tf.io.FixedLenFeature([], tf.int64),
    }
    parsed = tf.io.parse_single_example(serialized, schema)
    image = tf.image.decode_jpeg(parsed['image'], channels=3)
    image = tf.cast(image, tf.float32) / 255.0
    image = tf.image.resize(image, [224, 224])
    return image, parsed['label']

def make_tfrecord_ds(pattern: str, batch_size=128, training=True):
    files = tf.data.Dataset.list_files(pattern, shuffle=training)
    ds = (files
        .interleave(
            tf.data.TFRecordDataset,
            cycle_length=4,  # Read 4 shard files simultaneously
            num_parallel_calls=tf.data.AUTOTUNE,
        )
        .map(parse_tfrecord, num_parallel_calls=tf.data.AUTOTUNE))

    if training:
        ds = ds.shuffle(2000)

    return ds.batch(batch_size).prefetch(tf.data.AUTOTUNE)
</code></pre>

<h3>Performance Anti-Patterns to Avoid</h3>
<table class="comparison-table">
  <tr><th>❌ Anti-Pattern</th><th>✅ Fix</th><th>Why</th></tr>
  <tr><td>Batching before shuffle</td><td>Shuffle before batch</td><td>Shuffling batches limits randomness</td></tr>
  <tr><td>No prefetch</td><td>Always .prefetch(AUTOTUNE)</td><td>GPU starves while CPU loads data</td></tr>
  <tr class="highlight"><td>Cache after augmentation</td><td>Cache normalized data, augment after</td><td>You want different augmentations each epoch</td></tr>
  <tr><td>map without parallelism</td><td>num_parallel_calls=AUTOTUNE</td><td>Single-threaded map is very slow</td></tr>
  <tr><td>Loading images in map()</td><td>Use TFRecord + interleave</td><td>Individual file reads cause I/O bottlenecks</td></tr>
</table>
  `,

  resources: [
    { title: "tf.data Performance Guide", url: "https://www.tensorflow.org/guide/data_performance", type: "official" },
    { title: "tf.data API Reference", url: "https://www.tensorflow.org/api_docs/python/tf/data", type: "official" },
    { title: "TFRecord Guide", url: "https://www.tensorflow.org/tutorials/load_data/tfrecord", type: "official" },
    { title: "tf.image Augmentations", url: "https://www.tensorflow.org/api_docs/python/tf/image", type: "official" },
    { title: "Dataset Benchmarking", url: "https://www.tensorflow.org/guide/data_performance_analysis", type: "official" }
  ],

  exercises: [
    {
      title: "Benchmark Pipeline Variants",
      description: "Create 3 dataset pipelines for CIFAR-10: (A) naive sequential, (B) with prefetch only, (C) fully optimized with shuffle+cache+parallel-map+prefetch. Measure time per epoch using time.time(). Report the speedup of C vs A.",
      hint: "Use model.fit(ds, epochs=3) and compare wall times. The speedup can be 5-20x depending on your hardware."
    },
    {
      title: "Write and Read TFRecords",
      description: "Take the CIFAR-10 training set and write it to TFRecord shards (1000 images each, JPEG encoded). Then build a tf.data pipeline that reads these TFRecords and trains the CNN from Day 19. Compare speed to using from_tensor_slices.",
      hint: "use tf.image.encode_jpeg() to convert numpy arrays. Check file sizes — JPEG TFRecords should be ~15% the size of raw float32 data."
    }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Random erasing augmentation (SpecAugment variant)
import tensorflow as tf

def random_erasing(image, label, prob=0.5, sl=0.02, sh=0.4, r1=0.3):
    """Randomly erase a rectangular patch — improves regularization."""
    if tf.random.uniform(()) > prob:
        return image, label

    h, w, c = tf.shape(image)[0], tf.shape(image)[1], tf.shape(image)[2]
    area = tf.cast(h * w, tf.float32)

    # Random patch size
    target_area = tf.random.uniform((), sl, sh) * area
    aspect_ratio = tf.random.uniform((), r1, 1.0 / r1)
    patch_h = tf.cast(tf.math.sqrt(target_area / aspect_ratio), tf.int32)
    patch_w = tf.cast(tf.math.sqrt(target_area * aspect_ratio), tf.int32)
    patch_h = tf.minimum(patch_h, h)
    patch_w = tf.minimum(patch_w, w)

    # Random position
    top  = tf.random.uniform((), 0, h - patch_h, dtype=tf.int32)
    left = tf.random.uniform((), 0, w - patch_w, dtype=tf.int32)

    # Create mask
    mask = tf.pad(
        tf.ones([patch_h, patch_w, c], dtype=image.dtype),
        [[top, h - top - patch_h], [left, w - left - patch_w], [0, 0]]
    )
    noise = tf.random.uniform(tf.shape(image), dtype=image.dtype)
    return image * (1 - mask) + noise * mask, label
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis:</strong>
  <ol>
    <li>What is random erasing trying to achieve from a regularization perspective?</li>
    <li>This function is NOT decorated with @tf.function. What would happen if you added it? (Hint: think about Python's if statement)</li>
    <li>The noise fill uses uniform random. What other fill values could you use? Which is most common in papers?</li>
    <li>How would you add this to the tf.data pipeline from today's lesson?</li>
  </ol>
</div>
  `,

  quiz: [
    {
      question: "Why should .prefetch(AUTOTUNE) always be the LAST operation in a tf.data pipeline?",
      options: [
        "It's a documentation convention — there's no technical reason",
        "Prefetch runs the next N batches in the background while the GPU trains on the current batch — placing it last ensures the whole pipeline runs ahead, not just part of it",
        "It prevents memory overflow by limiting buffer size",
        "It caches data to disk for faster retrieval"
      ],
      answer: 1,
      explanation: "prefetch(N) keeps N batches ready in a buffer. Placing it last means the entire pipeline (shuffle, map, normalize, batch) runs ahead for the next N batches while the GPU trains. If you put it before batch, you'd prefetch unbatched items — much less efficient."
    }
  ]
};
