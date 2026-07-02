// ═══════════════════════════════════════════════════════════════
// DAY 49 — AIOps & DataOps: AI-Driven Operations & Data Pipeline Engineering
// Phase 4, Week 10 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 49, phase: 4, week: 10,
  weekday: "Thursday",
  type: "lesson",
  title: "AIOps & DataOps: AI-Driven Operations & Data Pipeline Engineering",
  shortTitle: "AIOps & DataOps",
  description: "Apply AI to IT operations (AIOps): anomaly detection in logs/metrics, intelligent alerting. Then master DataOps: Airflow DAGs, dbt transformations, and Great Expectations quality gates.",
  topics: ["aiops", "anomaly-detection", "log-intelligence", "airflow", "dbt", "great-expectations", "data-lineage"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Define AIOps and articulate its four pillars: observe, engage, act, automate — with concrete examples for each",
    "Implement log volume anomaly detection using Isolation Forest from scikit-learn on time-series log data",
    "Compare the 3-sigma rule with Facebook Prophet for seasonality-aware metric anomaly detection",
    "Understand Apache Airflow's architecture: DAGs, tasks, operators, sensors, and XComs for inter-task communication",
    "Write a complete Airflow DAG in Python that ingests CSV data, validates it, transforms it, and loads it to a database",
    "Define dbt models, sources, refs, and data tests to transform raw data into curated data marts",
    "Build a Great Expectations suite with column-level expectations and run it as a validation checkpoint"
  ],

  theory: `<h3>AIOps: The Four Pillars</h3>
<p>AIOps (Artificial Intelligence for IT Operations) augments and automates the traditional IT operations lifecycle. Gartner defines four capability pillars that distinguish AIOps from conventional monitoring:</p>

<table class="comparison-table">
  <tr><th>Pillar</th><th>What It Does</th><th>AI Technique</th><th>Example</th></tr>
  <tr><td><strong>Observe</strong></td><td>Collect and correlate telemetry at scale</td><td>Stream processing, feature extraction</td><td>Ingesting 10M log lines/sec from microservices</td></tr>
  <tr><td><strong>Engage</strong></td><td>Surface insights to the right team at the right time</td><td>NLP for log parsing, event correlation</td><td>Grouping 500 alerts into 3 root-cause incidents</td></tr>
  <tr><td><strong>Act</strong></td><td>Recommend or execute remediation</td><td>Reinforcement learning, runbook automation</td><td>Auto-scaling a service when CPU anomaly is detected</td></tr>
  <tr><td><strong>Automate</strong></td><td>Close the feedback loop without human intervention</td><td>Causal inference, self-healing systems</td><td>Automatically rolling back a deployment when error rate spikes</td></tr>
</table>

<h3>Log Anomaly Detection with Isolation Forest</h3>
<p>Isolation Forest is effective for log volume anomaly detection because it isolates outliers rather than profiling normal behaviour — it requires no assumptions about data distribution and works well on high-dimensional telemetry data. The key hyperparameter is <code>contamination</code>: the expected fraction of anomalies in the dataset.</p>

<pre><code class="language-python">import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import matplotlib.pyplot as plt

# ── Simulate hourly log volume time series ──────────────────────
np.random.seed(42)
hours = 24 * 30   # 30 days of hourly data
t = np.arange(hours)

# Normal traffic: sinusoidal daily pattern + noise
base_volume = 1000 + 500 * np.sin(2 * np.pi * t / 24)
noise = np.random.normal(0, 50, hours)
log_volume = base_volume + noise

# Inject 5 anomalies (outages, traffic spikes)
anomaly_indices = [120, 240, 360, 480, 600]
log_volume[anomaly_indices] *= np.random.uniform(0.05, 0.1, len(anomaly_indices))  # drops

df = pd.DataFrame({
    "timestamp": pd.date_range("2024-01-01", periods=hours, freq="h"),
    "log_volume": log_volume
})

# ── Feature engineering: rolling statistics ──────────────────────
df["rolling_mean_6h"] = df["log_volume"].rolling(6).mean().fillna(method="bfill")
df["rolling_std_6h"]  = df["log_volume"].rolling(6).std().fillna(method="bfill")
df["hour_of_day"]     = df["timestamp"].dt.hour
df["day_of_week"]     = df["timestamp"].dt.dayofweek
df["lag_1h"]          = df["log_volume"].shift(1).fillna(method="bfill")
df["lag_24h"]         = df["log_volume"].shift(24).fillna(method="bfill")

# ── Train Isolation Forest ───────────────────────────────────────
features = ["log_volume", "rolling_mean_6h", "rolling_std_6h",
            "hour_of_day", "day_of_week", "lag_1h", "lag_24h"]
X = df[features].values

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

iso_forest = IsolationForest(
    n_estimators=200,
    contamination=0.02,   # Expect ~2% anomalies
    random_state=42,
    n_jobs=-1
)
df["anomaly_score"] = iso_forest.fit_predict(X_scaled)  # -1 = anomaly, 1 = normal
df["is_anomaly"] = df["anomaly_score"] == -1

detected = df[df["is_anomaly"]]
print(f"Detected {len(detected)} anomalies at hours: {detected.index.tolist()}")

# ── Alert on anomaly detection ───────────────────────────────────
for _, row in detected.iterrows():
    print(f"ALERT [{row['timestamp']}]: Log volume dropped to {row['log_volume']:.0f} "
          f"(expected ~{row['rolling_mean_6h']:.0f})")</code></pre>

<h3>Metric Anomaly Detection: 3-Sigma vs Prophet</h3>
<p>The <strong>3-sigma rule</strong> (μ ± 3σ) is fast and simple but fails for seasonal time series — it flags weekend traffic dips as anomalies because the baseline uses all data equally.</p>
<p><strong>Facebook Prophet</strong> decomposes the time series into trend, weekly seasonality, and daily seasonality components. Anomalies are detected as points outside the uncertainty interval of the Prophet forecast — automatically accounting for expected seasonal patterns.</p>

<pre><code class="language-python">from prophet import Prophet
import pandas as pd

# Prophet requires columns named 'ds' (datestamp) and 'y' (value)
df_prophet = df[["timestamp", "log_volume"]].rename(
    columns={"timestamp": "ds", "log_volume": "y"}
)

model = Prophet(
    interval_width=0.99,          # 99% uncertainty interval
    daily_seasonality=True,
    weekly_seasonality=True,
    yearly_seasonality=False,
    changepoint_prior_scale=0.05  # Sensitivity to trend changes
)
model.fit(df_prophet)

# Forecast for the same period
forecast = model.predict(df_prophet)

# Anomalies: actual value outside the [yhat_lower, yhat_upper] band
anomalies = df_prophet[
    (df_prophet["y"] < forecast["yhat_lower"]) |
    (df_prophet["y"] > forecast["yhat_upper"])
]
print(f"Prophet detected {len(anomalies)} anomalies (vs 3-sigma: may overfit weekends)")</code></pre>

<h3>Apache Airflow Architecture</h3>
<p>Airflow is a platform for authoring, scheduling, and monitoring data pipelines as Directed Acyclic Graphs (DAGs). The key architectural components are:</p>
<ul>
  <li><strong>Scheduler:</strong> Parses DAG files and schedules task instances. Uses Celery or Kubernetes executor to distribute work.</li>
  <li><strong>Workers:</strong> Execute individual tasks. Can be Python functions (PythonOperator), shell commands (BashOperator), or any sensor/operator from the provider ecosystem.</li>
  <li><strong>Metadata Database:</strong> PostgreSQL/MySQL stores all DAG run state, task instance status, XCom values, and connection credentials.</li>
  <li><strong>Web Server:</strong> FastAPI-based UI for monitoring DAG runs, viewing logs, and triggering runs manually.</li>
  <li><strong>XComs (Cross-Communications):</strong> Key-value pairs pushed by one task and pulled by another — the primary mechanism for passing data between tasks within a DAG run.</li>
</ul>

<h3>Complete Airflow DAG: CSV Ingest → Validate → Transform → Load</h3>
<pre><code class="language-python"># dags/etl_pipeline.py
from datetime import datetime, timedelta
from airflow import DAG
from airflow.operators.python import PythonOperator
from airflow.operators.bash import BashOperator
from airflow.sensors.filesystem import FileSensor
import pandas as pd, logging, os

logger = logging.getLogger(__name__)

default_args = {
    "owner": "data-engineering",
    "depends_on_past": False,
    "start_date": datetime(2024, 1, 1),
    "email_on_failure": True,
    "email": ["alerts@company.com"],
    "retries": 2,
    "retry_delay": timedelta(minutes=5),
}

def validate_csv(**context):
    """Check CSV has expected columns and no critical nulls."""
    path = context["templates_dict"]["csv_path"]
    df = pd.read_csv(path)
    required_cols = {"trip_id", "pickup_datetime", "fare_amount", "passenger_count"}
    missing = required_cols - set(df.columns)
    if missing:
        raise ValueError(f"CSV missing required columns: {missing}")
    null_fares = df["fare_amount"].isna().sum()
    if null_fares > len(df) * 0.05:
        raise ValueError(f"Too many null fares: {null_fares} ({null_fares/len(df):.1%})")
    logger.info(f"Validation passed: {len(df)} rows, all required columns present")
    # Push row count to XCom for downstream tasks
    context["ti"].xcom_push(key="row_count", value=len(df))

def transform_csv(**context):
    """Clean and aggregate: compute daily revenue per passenger count."""
    ti = context["ti"]
    row_count = ti.xcom_pull(task_ids="validate", key="row_count")
    logger.info(f"Transforming {row_count} rows")
    df = pd.read_csv("/tmp/trips.csv", parse_dates=["pickup_datetime"])
    df["date"] = df["pickup_datetime"].dt.date
    df = df[df["fare_amount"] > 0]   # Remove invalid fares
    daily = df.groupby(["date", "passenger_count"]).agg(
        total_fare=("fare_amount", "sum"),
        trip_count=("trip_id", "count"),
        avg_fare=("fare_amount", "mean")
    ).reset_index()
    daily.to_parquet("/tmp/daily_revenue.parquet", index=False)
    ti.xcom_push(key="output_rows", value=len(daily))

def load_to_db(**context):
    """Load transformed data to PostgreSQL."""
    from airflow.hooks.postgres_hook import PostgresHook
    df = pd.read_parquet("/tmp/daily_revenue.parquet")
    hook = PostgresHook(postgres_conn_id="postgres_default")
    engine = hook.get_sqlalchemy_engine()
    df.to_sql("fct_daily_revenue", engine, if_exists="append", index=False, method="multi")
    row_count = context["ti"].xcom_pull(task_ids="transform", key="output_rows")
    logger.info(f"Loaded {row_count} rows to fct_daily_revenue")

with DAG(
    dag_id="csv_etl_pipeline",
    default_args=default_args,
    schedule="@daily",
    catchup=False,
    tags=["etl", "trips"],
    doc_md="""### CSV ETL Pipeline\nIngest → validate → transform → load daily trip data.""",
) as dag:
    wait_for_file = FileSensor(
        task_id="wait_for_file",
        filepath="/tmp/trips.csv",
        poke_interval=30,
        timeout=600,
        mode="poke",
    )
    validate = PythonOperator(
        task_id="validate",
        python_callable=validate_csv,
        templates_dict={"csv_path": "/tmp/trips.csv"},
    )
    transform = PythonOperator(
        task_id="transform",
        python_callable=transform_csv,
    )
    load = PythonOperator(
        task_id="load",
        python_callable=load_to_db,
    )
    cleanup = BashOperator(
        task_id="cleanup",
        bash_command="rm -f /tmp/trips.csv /tmp/daily_revenue.parquet",
        trigger_rule="all_done",   # Run even if upstream tasks fail
    )

    wait_for_file >> validate >> transform >> load >> cleanup</code></pre>

<h3>dbt: Transform Raw Data into Analytics-Ready Models</h3>
<p>dbt (data build tool) turns SQL SELECT statements into versioned, tested data transformations. The key concepts: <strong>models</strong> (SQL files that define a table or view), <strong>ref()</strong> (reference other models, building the DAG), <strong>sources()</strong> (reference raw tables with freshness checks), <strong>tests</strong> (schema.yml tests run by dbt test).</p>

<pre><code class="language-sql">-- models/staging/stg_trips.sql
-- Staging model: clean and standardise raw trip data
{{ config(materialized='view') }}   -- Run as a view, not a table

WITH source AS (
    SELECT * FROM {{ source('raw', 'nyc_taxi_trips') }}  -- Reference raw source
),
cleaned AS (
    SELECT
        trip_id,
        CAST(pickup_datetime AS TIMESTAMP)  AS pickup_datetime,
        CAST(dropoff_datetime AS TIMESTAMP) AS dropoff_datetime,
        passenger_count,
        ROUND(CAST(fare_amount AS NUMERIC), 2) AS fare_amount,
        -- Normalise payment type
        CASE payment_type
            WHEN '1' THEN 'credit_card'
            WHEN '2' THEN 'cash'
            ELSE 'other'
        END AS payment_type
    FROM source
    WHERE fare_amount > 0
      AND passenger_count BETWEEN 1 AND 6  -- Remove data quality issues
      AND pickup_datetime IS NOT NULL
)
SELECT * FROM cleaned</code></pre>

<pre><code class="language-sql">-- models/marts/fct_daily_revenue.sql
-- Fact table: aggregate daily revenue by payment type
{{ config(materialized='table', indexes=[{'columns': ['trip_date']}]) }}

SELECT
    DATE(pickup_datetime)   AS trip_date,
    payment_type,
    COUNT(*)                AS trip_count,
    SUM(fare_amount)        AS total_revenue,
    AVG(fare_amount)        AS avg_fare,
    PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY fare_amount) AS median_fare
FROM {{ ref('stg_trips') }}   -- ref() builds the dependency DAG
GROUP BY 1, 2</code></pre>

<pre><code class="language-yaml"># models/staging/schema.yml — dbt tests
version: 2

sources:
  - name: raw
    database: my_db
    schema: raw
    freshness:
      warn_after: {count: 24, period: hour}
      error_after: {count: 48, period: hour}
    tables:
      - name: nyc_taxi_trips
        loaded_at_field: pickup_datetime

models:
  - name: stg_trips
    description: "Cleaned and standardised trip records"
    columns:
      - name: trip_id
        tests: [unique, not_null]
      - name: fare_amount
        tests:
          - not_null
          - dbt_utils.accepted_range:
              min_value: 0
              max_value: 500
      - name: payment_type
        tests:
          - accepted_values:
              values: ['credit_card', 'cash', 'other']</code></pre>

<h3>Great Expectations: Data Quality Suites</h3>
<p>Great Expectations organises validation logic into <strong>Expectation Suites</strong> (collections of expectations) and runs them via <strong>Checkpoints</strong> (which connect a suite to a data source). A Checkpoint can be invoked from Airflow, dbt, or CI/CD.</p>

<pre><code class="language-python">import great_expectations as gx
from great_expectations.core.batch import RuntimeBatchRequest
import pandas as pd

context = gx.get_context()   # Loads great_expectations.yml

# ── Create or load a suite ────────────────────────────────────────
suite = context.add_or_update_expectation_suite("trips_suite")

# ── Add expectations programmatically ────────────────────────────
validator = context.get_validator(
    batch_request=RuntimeBatchRequest(
        datasource_name="my_pandas_datasource",
        data_connector_name="runtime_data_connector",
        data_asset_name="nyc_trips",
        runtime_parameters={"batch_data": pd.read_csv("/tmp/trips.csv")},
        batch_identifiers={"run_date": "2024-01-15"},
    ),
    expectation_suite_name="trips_suite",
)

validator.expect_column_values_to_not_be_null("trip_id")
validator.expect_column_values_to_not_be_null("fare_amount")
validator.expect_column_values_to_be_between("fare_amount", min_value=0, max_value=500)
validator.expect_column_values_to_be_in_set("payment_type", ["credit_card", "cash", "other"])
validator.expect_column_mean_to_be_between("fare_amount", min_value=8.0, max_value=25.0)
validator.expect_table_row_count_to_be_between(min_value=100, max_value=10_000_000)

validator.save_expectation_suite()

# ── Create a Checkpoint that ties the suite to a data source ─────
checkpoint = context.add_or_update_checkpoint(
    name="trips_checkpoint",
    validations=[{
        "batch_request": RuntimeBatchRequest(...),  # same as above
        "expectation_suite_name": "trips_suite",
    }],
    action_list=[
        {"name": "store_validation_result", "action": {"class_name": "StoreValidationResultAction"}},
        {"name": "update_data_docs", "action": {"class_name": "UpdateDataDocsAction"}},
    ]
)

results = checkpoint.run()
if not results.success:
    failed = [r for r in results.list_validation_results() if not r.success]
    raise ValueError(f"Data quality checks failed: {[str(f) for f in failed]}")</code></pre>

<h3>Data Lineage: OpenLineage and Why It Matters</h3>
<p>Data lineage answers: "Where did this column come from? Which jobs wrote to this table? If the source data changes, which downstream models are affected?" Without lineage, debugging data quality incidents requires manual archaeology through dozens of ETL scripts.</p>
<p><strong>OpenLineage</strong> is an open standard for capturing lineage metadata at runtime — producers (Airflow, Spark, dbt) emit events via the OpenLineage API. <strong>Marquez</strong> is the reference metadata server that stores and visualises these events. DataHub and Apache Atlas provide richer data catalog capabilities built on similar lineage concepts.</p>`,

  exercises: [
    {
      title: "Airflow DAG: Daily Weather Data to Parquet",
      description: "Write an Airflow DAG named 'weather_ingest' that runs daily and: (1) uses a PythonOperator to fetch current weather data from the Open-Meteo API (https://api.open-meteo.com/v1/forecast?latitude=40.71&longitude=-74.01&hourly=temperature_2m — no API key needed); (2) converts the JSON response to a Pandas DataFrame; (3) saves it as a Parquet file with the run date in the filename (e.g., weather_2024-01-15.parquet). Use XCom to pass the file path from the fetch task to the save task.",
      hint: "Use from airflow.models import Variable for any configurable params. Use context['ds'] (execution date as string) in the PythonOperator callable via **context. The Open-Meteo API is free and requires no authentication — fetch with requests.get(url).json(). The response has 'hourly': {'time': [...], 'temperature_2m': [...]}"
    },
    {
      title: "dbt Model: Daily Revenue with Uniqueness Test",
      description: "Using a local PostgreSQL database with a raw orders table (columns: order_id, customer_id, order_date, amount, status), create two dbt models: (1) stg_orders (view) that filters only 'completed' orders and casts amount to NUMERIC(10,2); (2) fct_daily_revenue (table) that aggregates to one row per date with total_revenue and order_count. Add dbt schema.yml tests: not_null and unique on the date column of fct_daily_revenue. Run dbt run && dbt test.",
      hint: "Use dbt init orders_project to scaffold the project. Put models in models/staging/ and models/marts/. Use {{ config(materialized='table') }} in fct_daily_revenue. Run dbt debug first to verify your profiles.yml connection. The unique test on date ensures no duplicate aggregation rows."
    },
    {
      title: "Great Expectations Suite on Sample CSV",
      description: "Download any CSV with at least 5 columns (e.g., the Titanic dataset from https://raw.githubusercontent.com/datasciencedojo/datasets/master/titanic.csv). Create a Great Expectations suite named 'titanic_suite' with exactly 5 expectations: (1) expect_column_values_to_not_be_null on 'PassengerId'; (2) expect_column_values_to_be_between on 'Age' (0 to 120); (3) expect_column_values_to_be_in_set on 'Sex' (['male', 'female']); (4) expect_column_mean_to_be_between on 'Fare' (20, 50); (5) expect_table_row_count_to_be_between (800, 1000). Run the checkpoint and inspect the HTML Data Docs report.",
      hint: "Run great_expectations init to bootstrap the project. Use context.open_data_docs() to launch the HTML report in your browser. If a column has nulls that fail not_null, use mostly=0.95 to allow up to 5% nulls: validator.expect_column_values_to_not_be_null('Age', mostly=0.95)"
    }
  ],

  resources: [
    { title: "Apache Airflow Documentation", url: "https://airflow.apache.org/docs/apache-airflow/stable/index.html", type: "official" },
    { title: "dbt Documentation — Getting Started", url: "https://docs.getdbt.com/docs/introduction", type: "official" },
    { title: "Great Expectations Documentation", url: "https://docs.greatexpectations.io/docs/", type: "official" },
    { title: "Prophet by Meta — Forecasting at Scale", url: "https://facebook.github.io/prophet/docs/quick_start.html", type: "official" },
    { title: "OpenLineage Specification", url: "https://openlineage.io/docs/", type: "official" },
    { title: "Apache Airflow — Docker Compose Quickstart", url: "https://airflow.apache.org/docs/apache-airflow/stable/howto/docker-compose/index.html", type: "official" },
    { title: "dbt Best Practices Guide", url: "https://docs.getdbt.com/guides/best-practices", type: "official" },
    { title: "Great Expectations — Getting Started Tutorial", url: "https://docs.greatexpectations.io/docs/tutorials/getting_started/tutorial_overview", type: "official" },
    { title: "OpenLineage — GitHub Repository", url: "https://github.com/OpenLineage/OpenLineage", type: "tool" },
    { title: "Marquez — OpenLineage Reference Implementation (GitHub)", url: "https://github.com/MarquezProject/marquez", type: "tool" }
  ],

  quiz: [
    {
      question: "An Airflow DAG is scheduled with schedule='@daily' and catchup=False. It was paused for 2 weeks and then re-enabled. How many DAG runs will Airflow immediately trigger?",
      options: [
        "14 runs — one for each day the DAG was paused",
        "2 runs — the latest missed run and the current run",
        "1 run — only the most recent missed run or the next scheduled run",
        "0 runs — Airflow requires a manual trigger after being re-enabled"
      ],
      answer: 2,
      explanation: "With catchup=False, Airflow only triggers the most recent run when a paused DAG is re-enabled — it does not backfill missed runs. With catchup=True (the default), Airflow would trigger all 14 missed runs sequentially. catchup=False is the recommended production setting for most data pipelines to prevent overwhelming downstream systems."
    },
    {
      question: "In dbt, what does the ref() function do that makes it essential for pipeline correctness?",
      options: [
        "ref() automatically refreshes the model if the source data has changed since the last run",
        "ref() creates a foreign key relationship in the database between the referencing and referenced tables",
        "ref() builds a DAG between dbt models so that dbt run executes models in dependency order, and dbt test knows which upstream models to check first",
        "ref() caches the result of the referenced model in memory for faster access during the current run"
      ],
      answer: 2,
      explanation: "ref('model_name') does two things: (1) at compile time, it resolves to the correct fully-qualified table name for the current target environment (dev vs prod); (2) it tells dbt's DAG compiler that the current model depends on 'model_name', ensuring correct execution order. Without ref(), dbt cannot determine model dependencies and you must manually order your runs."
    },
    {
      question: "What is the difference between a Great Expectations Checkpoint and a Validation in the context of a production data pipeline?",
      options: [
        "A Checkpoint validates data in memory; a Validation validates data in a database",
        "A Checkpoint is a saved configuration that pairs an Expectation Suite with a Data Source and specifies post-validation actions (like storing results and updating Data Docs); a Validation is a single run of expectations against a batch of data",
        "A Checkpoint runs all suites in the project; a Validation runs only a single suite",
        "A Checkpoint blocks the pipeline on failure; a Validation only logs warnings"
      ],
      answer: 1,
      explanation: "A Checkpoint is a reusable, saveable object that bundles: which batch of data to validate, which Expectation Suite to run, and what Actions to take after validation (store results, update HTML Data Docs, send alerts). Running checkpoint.run() triggers a Validation Result. This is the recommended way to integrate GE into Airflow — the Airflow task calls checkpoint.run() and raises an exception if results.success is False."
    },
    {
      question: "How does AIOps differ from traditional monitoring with threshold-based alerting (e.g., alert when CPU > 80%)?",
      options: [
        "AIOps uses cloud-based monitoring services while traditional monitoring is on-premises",
        "AIOps monitors more metrics per second than traditional alerting tools can handle",
        "AIOps uses ML to detect anomalies contextually (accounting for seasonality and correlations across systems), correlates thousands of raw alerts into a few root-cause incidents, and can recommend or execute automated remediation",
        "AIOps is a marketing term for traditional monitoring with a modern dashboard"
      ],
      answer: 2,
      explanation: "Threshold alerting fires when a metric crosses a fixed value, generating thousands of individual alerts during an incident. AIOps addresses three limitations: (1) context-awareness — ML models know that Sunday traffic is expected to be lower, so a 40% drop on Sunday is not an anomaly; (2) alert correlation — grouping 500 related alerts into one incident with a probable root cause; (3) automated action — executing runbooks or rolling back deployments without pager fatigue."
    }
  ]
};
