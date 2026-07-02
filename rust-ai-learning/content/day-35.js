// ═══════════════════════════════════════════════════════════════
// DAY 35 — GCP Deep Dive: Vertex AI, Cloud Storage & BigQuery for ML
// Phase 3, Week 7 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 35, phase: 3, week: 7,
  weekday: "Thursday",
  type: "lesson",
  title: "GCP Deep Dive: Vertex AI, Cloud Storage & BigQuery for ML",
  shortTitle: "GCP for ML",
  description: "Master Google Cloud Platform's ML ecosystem: store and version datasets in Cloud Storage, run serverless SQL over TB-scale data with BigQuery ML, train custom models on Vertex AI, and deploy them as auto-scaling REST endpoints.",
  topics: ["gcp", "vertex-ai", "bigquery", "cloud-storage", "gcloud", "model-registry", "endpoints"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["cloud", "ai"],

  objectives: [
    "Organise ML datasets and model artefacts in Cloud Storage with versioned directory structures",
    "Run BigQuery ML to train and evaluate a logistic regression model without leaving SQL",
    "Submit a custom training job on Vertex AI with a containerised Python trainer",
    "Register a trained model in Vertex AI Model Registry with metadata",
    "Deploy a model to a Vertex AI Endpoint and send online prediction requests",
    "Monitor endpoint latency, error rates, and prediction drift in Cloud Monitoring"
  ],

  theory: `<h3>GCP ML Architecture Overview</h3>
<pre><code class="language-bash">Cloud Storage (gs://my-bucket/)
├── datasets/          ← raw & processed training data
│   ├── train.csv
│   └── eval.csv
├── models/            ← exported SavedModel / ONNX artefacts
│   └── v1/
└── logs/              ← training logs, TensorBoard events

BigQuery            ← EDA + feature engineering at TB scale (SQL)
Vertex AI Training  ← managed custom training jobs (GPU/TPU)
Vertex AI Registry  ← versioned model catalogue
Vertex AI Endpoints ← auto-scaling online prediction REST API
Cloud Monitoring    ← latency, error rate, prediction drift alerts</code></pre>

<h3>1. Cloud Storage: Dataset Management</h3>
<pre><code class="language-bash"># Create bucket
gcloud storage buckets create gs://my-ml-bucket --location=us-central1

# Upload dataset
gcloud storage cp data/train.csv gs://my-ml-bucket/datasets/v1/train.csv

# List with details
gcloud storage ls -l gs://my-ml-bucket/datasets/</code></pre>

<pre><code class="language-python">from google.cloud import storage

def upload_dataset(local_path: str, bucket: str, gcs_path: str) -> str:
    client = storage.Client()
    bucket_obj = client.bucket(bucket)
    blob = bucket_obj.blob(gcs_path)
    blob.upload_from_filename(local_path)
    uri = f"gs://{bucket}/{gcs_path}"
    print(f"Uploaded to {uri}")
    return uri

def download_gcs_dir(bucket: str, prefix: str, local_dir: str):
    client = storage.Client()
    blobs = client.list_blobs(bucket, prefix=prefix)
    for blob in blobs:
        dest = f"{local_dir}/{blob.name[len(prefix):]}"
        blob.download_to_filename(dest)
        print(f"Downloaded {blob.name}")</code></pre>

<h3>2. BigQuery ML: Train Models with SQL</h3>
<pre><code class="language-sql">-- 1. Create a BigQuery ML logistic regression model
CREATE OR REPLACE MODEL \`my_project.my_dataset.churn_model\`
OPTIONS(
  model_type='logistic_reg',
  input_label_cols=['churned'],
  data_split_method='RANDOM',
  data_split_eval_fraction=0.2
) AS
SELECT
  tenure_months,
  monthly_charges,
  total_charges,
  num_support_tickets,
  churned
FROM \`my_project.my_dataset.customers\`
WHERE train_flag = TRUE;

-- 2. Evaluate the model
SELECT *
FROM ML.EVALUATE(MODEL \`my_project.my_dataset.churn_model\`);
-- Returns: precision, recall, f1_score, roc_auc

-- 3. Predict on new data
SELECT customer_id, predicted_churned, predicted_churned_probs
FROM ML.PREDICT(MODEL \`my_project.my_dataset.churn_model\`,
  (SELECT * FROM \`my_project.my_dataset.customers\` WHERE train_flag = FALSE))
ORDER BY predicted_churned_probs[OFFSET(1)].prob DESC
LIMIT 100;</code></pre>

<h3>3. Vertex AI: Custom Training Job</h3>
<pre><code class="language-python">from google.cloud import aiplatform

aiplatform.init(project="my-project", location="us-central1")

# Submit a custom training job using a pre-built container
job = aiplatform.CustomTrainingJob(
    display_name="churn-model-v1",
    script_path="trainer/train.py",       # local script to upload
    container_uri="us-docker.pkg.dev/vertex-ai/training/pytorch-gpu.1-13:latest",
    requirements=["scikit-learn==1.4.0", "pandas==2.2.0"],
    model_serving_container_image_uri="us-docker.pkg.dev/vertex-ai/prediction/sklearn-cpu.1-4:latest",
)

model = job.run(
    dataset=None,
    args=[
        "--train-path", "gs://my-ml-bucket/datasets/v1/train.csv",
        "--model-dir", "gs://my-ml-bucket/models/v1/",
        "--n-estimators", "200",
    ],
    replica_count=1,
    machine_type="n1-standard-8",
    # accelerator_type="NVIDIA_TESLA_T4",  # uncomment for GPU
    # accelerator_count=1,
    base_output_dir="gs://my-ml-bucket/training-output/",
)
print(f"Model resource: {model.resource_name}")</code></pre>

<h3>4. Deploy to Vertex AI Endpoint</h3>
<pre><code class="language-python">from google.cloud import aiplatform

# Create endpoint
endpoint = aiplatform.Endpoint.create(display_name="churn-endpoint-v1")

# Deploy model (auto-scaling: 1-5 replicas)
deployed = model.deploy(
    endpoint=endpoint,
    deployed_model_display_name="churn-v1",
    machine_type="n1-standard-4",
    min_replica_count=1,
    max_replica_count=5,
    traffic_percentage=100,
)

# Online prediction
instances = [
    {"tenure_months": 24, "monthly_charges": 85.5,
     "total_charges": 2052.0, "num_support_tickets": 3}
]
predictions = endpoint.predict(instances=instances)
print(predictions.predictions)  # [{"churned": "False", "prob": 0.23}]

# Undeploy when done
endpoint.undeploy_all()</code></pre>

<div class="info-box tip">💡 <strong>Cost Control:</strong> Vertex AI Endpoints charge per node-hour. Always set <code>min_replica_count=0</code> for dev endpoints (scales to zero when idle). Use <code>dedicated-resources</code> only in production. BigQuery ML training is billed per byte processed — partition your tables by date to reduce costs dramatically.</div>`,

  resources: [
    { title: "Vertex AI Documentation", url: "https://cloud.google.com/vertex-ai/docs", type: "official" },
    { title: "BigQuery ML Guide", url: "https://cloud.google.com/bigquery/docs/bqml-introduction", type: "official" },
    { title: "Cloud Storage Python Client", url: "https://cloud.google.com/storage/docs/reference/libraries", type: "official" },
    { title: "Vertex AI Pricing", url: "https://cloud.google.com/vertex-ai/pricing", type: "official" },
    { title: "Google Cloud Free Tier", url: "https://cloud.google.com/free", type: "tool" },
    { title: "Vertex AI Samples GitHub", url: "https://github.com/GoogleCloudPlatform/vertex-ai-samples", type: "github" },
    { title: "BigQuery Documentation", url: "https://cloud.google.com/bigquery/docs", type: "official" },
    { title: "Vertex AI Model Registry Overview", url: "https://cloud.google.com/vertex-ai/docs/model-registry/introduction", type: "official" },
    { title: "Vertex AI Endpoints Guide", url: "https://cloud.google.com/vertex-ai/docs/predictions/get-predictions", type: "official" },
    { title: "gcloud CLI Reference", url: "https://cloud.google.com/sdk/gcloud/reference", type: "official" }
  ],

  exercises: [
    { title: "BigQuery ML pipeline", description: "Use BigQuery ML to train a linear regression model predicting house prices from the public `bigquery-public-data.ml_datasets.california_housing` dataset. Evaluate with ML.EVALUATE(), then generate predictions for 10 rows with ML.PREDICT(). Print the RMSE.", hint: "Use `CREATE OR REPLACE MODEL` with model_type='linear_reg'. Find RMSE in ML.EVALUATE() output under mean_squared_error \u2014 take its square root." },
    { title: "Vertex AI training job", description: "Write a minimal trainer/train.py that reads --train-path from args, trains a sklearn RandomForestClassifier, and saves the model to --model-dir using joblib. Submit it as a CustomTrainingJob to Vertex AI (use the free tier or a sandbox project). Check the training logs in Cloud Console.", hint: "Use aiplatform.CustomTrainingJob with the sklearn pre-built container. Your script must handle GCS paths by downloading files with google-cloud-storage before training." }
  ],

  quiz: [
    { question: "What is the key difference between BigQuery ML and Vertex AI Training?", options: ["BigQuery ML is faster", "BigQuery ML trains models directly on data already in BigQuery using SQL \u2014 no code, no data export. Vertex AI Training runs arbitrary Python/PyTorch/TF training jobs on managed compute with GPUs.", "Vertex AI uses more memory", "BigQuery ML only supports regression"], answer: 1, explanation: "BigQuery ML is ideal when your data is already in BigQuery and you want quick model iteration without engineering overhead. Vertex AI Custom Training is for complex models (transformers, custom architectures) requiring GPU/TPU and full Python control." },
    { question: "What does `min_replica_count=0` do for a Vertex AI Endpoint?", options: ["It prevents deployment", "It allows the endpoint to scale down to zero replicas when idle, eliminating cost when not in use (scale-to-zero)", "It sets maximum replicas to zero", "It disables auto-scaling"], answer: 1, explanation: "Scale-to-zero (min_replica_count=0) means no compute cost during idle periods. The first request after idle has cold-start latency (~30-60s for sklearn models). For latency-sensitive production APIs, set min_replica_count=1 to keep one replica warm." }
  ]
};
