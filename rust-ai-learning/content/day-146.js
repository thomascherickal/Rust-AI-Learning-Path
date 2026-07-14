// ═══════════════════════════════════════════════════════════════
// DAY 146 — PROJECT 56: Continuous ML Training & Shadow Serving Plane — Part 2
// Phase 12, Week 30 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 146, phase: 12, week: 30,
  weekday: "Monday",
  type: "project",
  title: "PROJECT 56: Continuous ML Training & Shadow Serving Plane — Part 2: TensorFlow Training",
  shortTitle: "Continuous Training",
  description: "Capstone 4 Continued: Implement the active learning pipeline in Python: detect data drift, capture anomalies, and trigger custom TensorFlow training loops.",
  topics: ["tensorflow-training", "active-learning", "concept-drift", "pipeline-automation"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "tf", "ai"],

  objectives: [
    "Design continuous active learning loops for real-time model retraining",
    "Identify feature distribution drift and classification anomalies in incoming data",
    "Construct automated model checkpoint training pipelines using TensorFlow (`tf.keras`)",
    "Manage runtime memory resources during repeated retraining runs by cleaning Keras backends",
    "Save and tag newly compiled weights using timestamped file naming schemes"
  ],

  theory: `<h3>Continuous retraining Pipelines</h3>
<p>Deploying models in static formats creates risk. Real-world data drifts over time (e.g. user behavior changes or seasonal trends disrupt features), degrading model accuracy. <strong>Continuous Retraining</strong> addresses this: when the gateway (or a downstream data validator) detects data drift or a high volume of low-confidence predictions, it triggers a background pipeline to retrain the model on the newly collected datasets.</p>

<h3>TensorFlow Active Learning Loops</h3>
<p>TensorFlow's <code>tf.data</code> API provides efficient pipelines to load and stream retrained datasets. Using callbacks (like `ModelCheckpoint` and `EarlyStopping`) ensures models retrain quickly without overfitting, saving computing resources.</p>`,

  project: {
    icon: "🧠",
    num: 56,
    title: "Shadow Serving Plane: TensorFlow Retraining Engine",
    requirements: [
      "A Python training script implementing a model retrainer using TensorFlow (`tf.keras`)",
      "Monitor a local directory for newly saved inference drift data payloads",
      "Read, normalize, and split data into training and validation sets using `tf.data.Dataset`",
      "Execute an automated retraining loop (at least 3 epochs) and save the updated weights in H5 or SavedModel format",
      "Optimize training processes: prevent memory leaks by calling `tf.keras.backend.clear_session()` between runs"
    ],
    deliverables: [
      "Python source code (`train.py`, `monitor.py`) for the continuous training loop",
      "TensorFlow model architecture configuration file (`model_config.json`)",
      "Retraining logs showing accuracy improvements and checkpoint saves after processing a new data batch"
    ],
    steps: [
      "Create project subfolder `retrainer/` and activate virtual env",
      "Install packages: `pip install tensorflow watchdog pandas scikit-learn`",
      "Write `model.py` declaring a classification neural network with Dense and Dropout layers",
      "Write `monitor.py` using `watchdog` to detect new CSV files written to the data folder",
      "When a new file is detected, load the data, merge it with the baseline dataset, and instantiate `tf.data.Dataset` pipelines",
      "Run the training loop, configure `tf.keras.callbacks.ModelCheckpoint` to save weights, and log metrics",
      "Run the retrainer in a terminal, drop a mock drift data file into the monitored folder, and verify that retraining kicks off automatically"
    ]
  },

  exercises: [
    {
      title: "Add Dynamic Learning Rate Decay",
      description: "Extend your training script: add a learning rate scheduler callback that drops the learning rate if validation loss plateaus during retraining.",
      hint: "Use `tf.keras.callbacks.ReduceLROnPlateau` in the model fit callbacks list."
    }
  ],

  resources: [
    { title: "TensorFlow tf.data Pipeline Guide", url: "https://www.tensorflow.org/guide/data", type: "official" },
    { title: "Keras Callbacks API Documentation", url: "https://keras.io/api/callbacks/", type: "official" }
  ],

  quiz: [
    {
      question: "Why should you call Keras backend clear session between automated retraining runs in long-running Python daemons?",
      options: [
        "To delete model weight files from disk",
        "It releases GPU memory allocations and static graphs kept in memory by TensorFlow, preventing Out-Of-Memory (OOM) memory leaks",
        "It is required to change learning rates",
        "It compiles the code into binary formats"
      ],
      answer: 1,
      explanation: "Keras maintains an internal global graph structure to speed up model runs. In a long-running daemon that builds and trains models repeatedly, this graph grows, leading to memory leaks. Calling `tf.keras.backend.clear_session()` releases these memory allocations."
    }
  ]
};
