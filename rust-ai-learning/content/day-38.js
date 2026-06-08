export default {
  day: 38, date: "2026-07-29", phase: 2, week: 8, weekday: "Wednesday",
  type: "lesson", title: "TensorFlow Extended (TFX): Production ML Pipelines",
  shortTitle: "TFX Pipelines", difficulty: "advanced",
  estimatedTime: "3.5 hours", techPills: ["tf", "python"],
  topics: ["tfx", "pipeline", "components", "metadata", "serving", "schema", "data-validation"],
  description: "Build production ML pipelines with TFX — the industry standard for taking TensorFlow models from experiment to production at Google scale.",
  objectives: [
    "Understand TFX component architecture and ML Metadata store",
    "Validate data quality with TFX Data Validation (TFDV)",
    "Build a feature pipeline with TFX Transform",
    "Train with TFX Trainer and evaluate with TFX Evaluator",
    "Deploy models with TensorFlow Serving",
    "Run a complete local pipeline end-to-end"
  ],
  theory: `
<h3>TFX Architecture</h3>
<pre><code class="language-bash">pip install tfx tensorflow-data-validation tensorflow-model-analysis
</code></pre>

<pre><code class="language-python">import tfx
import tensorflow as tf
import tensorflow_data_validation as tfdv
import tensorflow_transform as tft
from tfx.components import (
    CsvExampleGen, StatisticsGen, SchemaGen,
    ExampleValidator, Transform, Trainer,
    Evaluator, Pusher
)
from tfx.proto import trainer_pb2, pusher_pb2
from tfx.orchestration.local.local_dag_runner import LocalDagRunner
from tfx.orchestration import pipeline, metadata
from tfx import v1 as tfx

print(f"TFX version: {tfx.__version__}")
print(f"TF version: {tf.__version__}")

# ── Data Validation ───────────────────────────────────────────
# Compute statistics on your training data
stats = tfdv.generate_statistics_from_csv("data/train.csv")
tfdv.visualize_statistics(stats)  # Requires Jupyter

# Infer schema (data types, value ranges, vocabulary)
schema = tfdv.infer_schema(stats)
print(tfdv.display_schema(schema))

# Validate new data against the schema
new_stats = tfdv.generate_statistics_from_csv("data/new_data.csv")
anomalies = tfdv.validate_statistics(new_stats, schema)
print(tfdv.display_anomalies(anomalies))

# Save schema for pipeline
schema_path = "schema/schema.pbtxt"
tfdv.write_schema_text(schema, schema_path)
</code></pre>

<pre><code class="language-python"># ── TFX Transform: Feature Engineering ────────────────────────
# transform.py — defines feature preprocessing
import tensorflow as tf
import tensorflow_transform as tft

FEATURE_KEYS = ["age", "income", "education"]
LABEL_KEY = "income_class"

def preprocessing_fn(inputs):
    """Pure function that defines feature transformations.
    Called at both training and serving time — consistent preprocessing!"""
    outputs = {}

    # Z-score normalization (scale to mean=0, std=1)
    for key in ["age", "income"]:
        outputs[key + "_normalized"] = tft.scale_to_z_score(inputs[key])

    # Vocabulary lookup (convert strings to integers)
    outputs["education_vocab"] = tft.compute_and_apply_vocabulary(
        inputs["education"],
        top_k=50,
        vocab_filename="education_vocab",
    )

    # Bucketize continuous feature
    outputs["age_bucket"] = tft.bucketize(inputs["age"], num_buckets=10)

    outputs[LABEL_KEY] = inputs[LABEL_KEY]
    return outputs
</code></pre>

<pre><code class="language-python"># ── Full TFX Pipeline ─────────────────────────────────────────
def create_pipeline(pipeline_name, pipeline_root, data_root, serving_model_dir):
    # 1. Ingest CSV data
    example_gen = CsvExampleGen(input_base=data_root)

    # 2. Compute statistics
    statistics_gen = StatisticsGen(examples=example_gen.outputs["examples"])

    # 3. Infer schema
    schema_gen = SchemaGen(statistics=statistics_gen.outputs["statistics"])

    # 4. Validate examples against schema
    example_validator = ExampleValidator(
        statistics=statistics_gen.outputs["statistics"],
        schema=schema_gen.outputs["schema"],
    )

    # 5. Feature engineering
    transform = Transform(
        examples=example_gen.outputs["examples"],
        schema=schema_gen.outputs["schema"],
        module_file="transform.py",  # Points to preprocessing_fn
    )

    # 6. Train model
    trainer = Trainer(
        module_file="trainer.py",  # Model definition + run_fn
        transformed_examples=transform.outputs["transformed_examples"],
        schema=schema_gen.outputs["schema"],
        transform_graph=transform.outputs["transform_graph"],
        train_args=trainer_pb2.TrainArgs(num_steps=1000),
        eval_args=trainer_pb2.EvalArgs(num_steps=200),
    )

    # 7. Evaluate model quality
    evaluator = Evaluator(
        examples=example_gen.outputs["examples"],
        model=trainer.outputs["model"],
        eval_config=tfma.EvalConfig(
            model_specs=[tfma.ModelSpec(label_key="income_class")],
            metrics_specs=[tfma.MetricsSpec(metrics=[
                tfma.MetricConfig(class_name="AUC"),
                tfma.MetricConfig(class_name="Accuracy"),
            ])],
            slicing_specs=[tfma.SlicingSpec()],  # Overall metrics
        )
    )

    # 8. Push to serving (only if evaluation passes)
    pusher = Pusher(
        model=trainer.outputs["model"],
        model_blessing=evaluator.outputs["blessing"],
        push_destination=pusher_pb2.PushDestination(
            filesystem=pusher_pb2.PushDestination.Filesystem(
                base_directory=serving_model_dir
            )
        )
    )

    return pipeline.Pipeline(
        pipeline_name=pipeline_name,
        pipeline_root=pipeline_root,
        components=[example_gen, statistics_gen, schema_gen,
                    example_validator, transform, trainer, evaluator, pusher],
        enable_cache=True,  # Skip components if inputs unchanged
        metadata_connection_config=metadata.sqlite_metadata_connection_config(
            f"{pipeline_root}/metadata.sqlite"
        )
    )

# Run locally
tfx_pipeline = create_pipeline(
    pipeline_name="income_classifier",
    pipeline_root="tfx_pipeline/",
    data_root="data/",
    serving_model_dir="serving_model/",
)
LocalDagRunner().run(tfx_pipeline)
</code></pre>
  `,
  resources: [
    { title: "TFX Documentation", url: "https://www.tensorflow.org/tfx", type: "official" },
    { title: "TFX Tutorials", url: "https://www.tensorflow.org/tfx/tutorials", type: "official" },
    { title: "TFDV — Data Validation", url: "https://www.tensorflow.org/tfx/data_validation/get_started", type: "official" },
    { title: "TensorFlow Serving Guide", url: "https://www.tensorflow.org/tfx/serving/setup", type: "official" },
    { title: "TFX on Kubernetes (Kubeflow Pipelines)", url: "https://www.kubeflow.org/docs/components/pipelines/", type: "official" }
  ],
  exercises: [
    { title: "Data Drift Detection", description: "Use TFDV to detect data drift between two datasets (train vs a 'production' sample with intentional changes). Identify: (1) mean shift in numerical features, (2) new vocabulary terms, (3) changed null rates. Add automated alerting when drift exceeds a threshold.", hint: "tfdv.validate_statistics(serving_stats, schema, previous_statistics=train_stats). Check anomalies.anomaly_info." },
    { title: "Model Blessing Gate", description: "Configure the TFX Evaluator to ONLY push a model if: AUC > 0.85 AND accuracy > 0.80. Add a slicing spec to evaluate fairness: check metrics for age_bucket=0 (youngest) vs age_bucket=9 (oldest). The model should not be blessed if any slice has AUC < 0.75.", hint: "tfma.MetricThreshold(value_threshold=tfma.GenericValueThreshold(lower_bound={'value': 0.85}))" }
  ],
  aiCode: `
<pre><code class="language-python"># AI-generated: trainer.py for TFX Trainer component
import tensorflow as tf
import tensorflow_transform as tft
from tfx.components.trainer.fn_args_utils import FnArgs

FEATURE_KEYS = ["age_normalized", "education_vocab", "age_bucket"]
LABEL_KEY = "income_class"

def _build_keras_model(tf_transform_output):
    input_features = {}
    for key in FEATURE_KEYS:
        spec = tf_transform_output.transformed_feature_spec()[key]
        input_features[key] = tf.keras.Input(shape=spec.shape, name=key, dtype=spec.dtype)

    x = tf.keras.layers.concatenate(list(input_features.values()))
    x = tf.keras.layers.Dense(128, activation="relu")(x)
    x = tf.keras.layers.Dense(64, activation="relu")(x)
    output = tf.keras.layers.Dense(1, activation="sigmoid")(x)
    return tf.keras.Model(inputs=input_features, outputs=output)

def run_fn(fn_args: FnArgs):
    """Entry point for TFX Trainer. Called by the component."""
    tf_transform_output = tft.TFTransformOutput(fn_args.transform_output)

    train_dataset = _input_fn(fn_args.train_files, tf_transform_output, batch_size=64)
    eval_dataset  = _input_fn(fn_args.eval_files,  tf_transform_output, batch_size=64)

    model = _build_keras_model(tf_transform_output)
    model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy", tf.keras.metrics.AUC()])
    model.fit(train_dataset, steps_per_epoch=fn_args.train_steps, validation_data=eval_dataset, validation_steps=fn_args.eval_steps)

    # Save in SavedModel format (required by TFX)
    model.save(fn_args.serving_model_dir, save_format="tf")
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — TFX Trainer:</strong>
  <ol>
    <li>Why must the model be saved in SavedModel format? What's the difference from model.keras or .h5?</li>
    <li>FnArgs is passed by TFX — what other information does it contain? (Check the TFX FnArgs API docs.)</li>
    <li>The preprocessing from transform.py is automatically applied at serving time — how? (Hint: transform_graph)</li>
    <li>TFX uses ML Metadata to track every artifact — what is stored for the model component?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "What is the key benefit of using TFX Transform vs doing preprocessing in Python before training?",
    options: [
      "TFX Transform is faster than pandas",
      "TFX Transform computes statistics ONCE (from training data) and applies the SAME transformation at serving time — ensuring train/serve consistency. Doing preprocessing outside the model creates train-serve skew.",
      "TFX Transform supports GPU acceleration for preprocessing",
      "TFX Transform automatically handles missing values"
    ],
    answer: 1,
    explanation: "Train/serve skew is one of the most insidious ML bugs. If you normalize training data using pandas (mean=100, std=20) but compute different statistics at serving time, your model gets different inputs than it was trained on. TFX Transform saves the transformation graph (with computed statistics embedded), and applies it identically both during training and serving."
  }]
};
