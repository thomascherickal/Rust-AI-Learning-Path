// ═══════════════════════════════════════════════════════════════
// DAY 50 — PROJECT 21: DataOps Pipeline with Apache Airflow + dbt + Data Quality
// Phase 4, Week 10 | Friday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 50, phase: 4, week: 10,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 21: DataOps Pipeline with Apache Airflow + dbt + Data Quality",
  shortTitle: "DataOps Pipeline",
  description: "Build a production DataOps pipeline: ingest raw data with Airflow DAGs, transform with dbt models, validate quality with Great Expectations, and document with a data catalog.",
  topics: ["airflow-dags", "dbt-models", "great-expectations-suites", "data-lineage", "sla-monitoring", "data-catalog"],
  estimatedTime: "5 hours",
  difficulty: "advanced",
  techPills: ["python"],

  objectives: [
    "Apply DataOps principles — automation, monitoring, collaboration — to build a production-grade data pipeline",
    "Stand up Airflow 2.x with Docker Compose including PostgreSQL metadata store and Redis for the Celery executor",
    "Write an Airflow DAG that fetches NYC Taxi data, lands it in PostgreSQL raw schema, and enforces a 30-minute SLA",
    "Build a two-layer dbt project: staging models that standardise raw data and mart models that serve analytics",
    "Write dbt schema.yml tests (not_null, unique, accepted_values) and ensure all tests pass with dbt test",
    "Create a Great Expectations suite with 6 expectations on the dbt mart and run it via a Checkpoint from Airflow",
    "Document the data lineage from source to mart in an ASCII diagram and discuss Apache Atlas vs DataHub"
  ],

  theory: `<h3>DataOps Principles</h3>
<p>DataOps borrows from DevOps and Agile to bring speed, quality, and collaboration to data engineering. The three core principles that separate DataOps from traditional ETL development are:</p>
<ol>
  <li><strong>Automation:</strong> Every pipeline stage — ingestion, transformation, quality validation — runs without manual intervention. Changes go through a CI/CD pipeline (dbt Cloud CI, GitHub Actions) before touching production.</li>
  <li><strong>Monitoring:</strong> Data pipelines have SLAs (data must be ready by 8am). Freshness checks on sources detect upstream delays. Quality checkpoints catch bad data before it reaches analysts.</li>
  <li><strong>Collaboration:</strong> Shared tooling and interfaces between data engineers, data scientists, and analysts. dbt models are co-owned: data engineers build raw layers, analysts write mart queries. Great Expectations suites are version-controlled alongside the pipeline code.</li>
</ol>

<h3>Project Architecture</h3>
<pre><code class="language-bash">┌──────────────────────────────────────────────────────────────────┐
│                DataOps Pipeline Architecture                      │
│                                                                   │
│  NYC TLC API                                                      │
│      │  (HTTP GET Parquet)                                        │
│      ▼                                                            │
│  [Airflow DAG] ──── lands data ────► raw.nyc_taxi_trips          │
│      │                                    (PostgreSQL)            │
│      │  (triggers dbt run)                    │                   │
│      ▼                                        ▼                   │
│  [dbt] ─────── stg_trips (view) ─────► curated schema            │
│      │  └──── fct_daily_revenue (table) ──► curated schema        │
│      │                                        │                   │
│      │  (triggers GE checkpoint)              ▼                   │
│      ▼                                 [Great Expectations]       │
│  [GE Checkpoint] ─── passes ──────► Data Docs HTML report        │
│                  └── fails  ──────► Alert + DAG marked failed     │
│                                        │                          │
│                                        ▼                          │
│                                  [Superset / DataHub]             │
│                                  Dashboards + Catalog             │
└──────────────────────────────────────────────────────────────────┘</code></pre>

<h3>Airflow Docker Compose Setup</h3>
<p>The official Airflow Docker Compose file uses CeleryExecutor with Redis as the message broker and PostgreSQL as the metadata database. This setup scales to production: add more worker containers to increase parallelism without changing the scheduler.</p>

<pre><code class="language-yaml"># docker-compose.yml (abbreviated — key services shown)
x-airflow-common: &airflow-common
  image: apache/airflow:2.9.2
  environment:
    AIRFLOW__CORE__EXECUTOR: CeleryExecutor
    AIRFLOW__DATABASE__SQL_ALCHEMY_CONN: postgresql+psycopg2://airflow:airflow@postgres/airflow
    AIRFLOW__CELERY__RESULT_BACKEND: db+postgresql://airflow:airflow@postgres/airflow
    AIRFLOW__CELERY__BROKER_URL: redis://:@redis:6379/0
    AIRFLOW__CORE__FERNET_KEY: ''
    AIRFLOW__CORE__DAGS_ARE_PAUSED_AT_CREATION: 'true'
    AIRFLOW__CORE__LOAD_EXAMPLES: 'false'
    AIRFLOW__API__AUTH_BACKENDS: 'airflow.api.auth.backend.basic_auth'
  volumes:
    - ./dags:/opt/airflow/dags
    - ./logs:/opt/airflow/logs
    - ./plugins:/opt/airflow/plugins
    - ./dbt:/opt/airflow/dbt       # Mount dbt project for BashOperator
  depends_on:
    redis:
      condition: service_healthy
    postgres:
      condition: service_healthy

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: airflow
      POSTGRES_PASSWORD: airflow
      POSTGRES_DB: airflow
    volumes:
      - postgres-db-volume:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "airflow"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7.2-bookworm
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  airflow-webserver:
    <<: *airflow-common
    command: webserver
    ports: ["8080:8080"]
    healthcheck:
      test: ["CMD", "curl", "--fail", "http://localhost:8080/health"]
      interval: 30s
      timeout: 10s
      retries: 5

  airflow-scheduler:
    <<: *airflow-common
    command: scheduler

  airflow-worker:
    <<: *airflow-common
    command: celery worker

  airflow-init:
    <<: *airflow-common
    command: version
    environment:
      _AIRFLOW_DB_UPGRADE: 'true'
      _AIRFLOW_WWW_USER_CREATE: 'true'
      _AIRFLOW_WWW_USER_USERNAME: admin
      _AIRFLOW_WWW_USER_PASSWORD: admin

volumes:
  postgres-db-volume:</code></pre>

<h3>dbt Project Structure</h3>
<pre><code class="language-bash">dbt/
├── dbt_project.yml          # Project config: name, version, model materialisations
├── profiles.yml             # Database connections (dev vs prod)
├── models/
│   ├── staging/
│   │   ├── stg_trips.sql          # View: clean raw.nyc_taxi_trips
│   │   └── schema.yml             # Source definitions + column tests
│   └── marts/
│       ├── fct_daily_revenue.sql  # Table: aggregated KPIs
│       └── schema.yml             # Model tests
├── macros/
│   └── is_incremental.sql   # Custom macros
└── tests/
    └── assert_positive_revenue.sql  # Singular test: no negative revenue rows</code></pre>

<pre><code class="language-yaml"># dbt_project.yml
name: 'nyc_taxi'
version: '1.0.0'
profile: 'nyc_taxi'

model-paths: ["models"]
test-paths: ["tests"]
macro-paths: ["macros"]

models:
  nyc_taxi:
    staging:
      +materialized: view
      +schema: staging
    marts:
      +materialized: table
      +schema: curated</code></pre>

<pre><code class="language-yaml"># profiles.yml
nyc_taxi:
  target: dev
  outputs:
    dev:
      type: postgres
      host: localhost
      user: airflow
      password: airflow
      port: 5432
      dbname: airflow
      schema: public
      threads: 4
    prod:
      type: postgres
      host: "{{ env_var('DBT_HOST') }}"
      user: "{{ env_var('DBT_USER') }}"
      password: "{{ env_var('DBT_PASSWORD') }}"
      port: 5432
      dbname: airflow
      schema: public
      threads: 8</code></pre>

<h3>Great Expectations DataContext Configuration</h3>
<pre><code class="language-yaml"># great_expectations/great_expectations.yml
config_version: 3.0
datasources:
  postgres_datasource:
    class_name: Datasource
    execution_engine:
      class_name: SqlAlchemyExecutionEngine
      connection_string: "postgresql+psycopg2://airflow:airflow@localhost:5432/airflow"
    data_connectors:
      default_inferred_data_connector_name:
        class_name: InferredAssetSqlDataConnector
        include_schema_name: true

stores:
  expectations_store:
    class_name: ExpectationsStore
    store_backend:
      class_name: TupleFilesystemStoreBackend
      base_directory: great_expectations/expectations/

  validations_store:
    class_name: ValidationsStore
    store_backend:
      class_name: TupleFilesystemStoreBackend
      base_directory: great_expectations/uncommitted/validations/

data_docs_sites:
  local_site:
    class_name: SiteBuilder
    store_backend:
      class_name: TupleFilesystemStoreBackend
      base_directory: great_expectations/uncommitted/data_docs/local_site/
    site_index_builder:
      class_name: DefaultSiteIndexBuilder</code></pre>

<h3>SLA Monitoring in Airflow</h3>
<p>Airflow's SLA mechanism fires a callback when a task or DAG run does not complete within the specified duration measured from the DAG's scheduled execution time. This is critical for data pipelines with downstream consumers (e.g., "the dashboard must be ready by 8am").</p>

<pre><code class="language-python">from datetime import timedelta
from airflow import DAG
from airflow.models import SlaMiss

def sla_miss_callback(dag, task_list, blocking_task_list, slas, blocking_tis):
    """Called when an SLA is missed. Send alert to Slack/PagerDuty."""
    import requests, os
    missed_tasks = [str(sla) for sla in slas]
    message = (
        f":warning: *SLA MISSED* for DAG \`{dag.dag_id}\`\n"
        f"Tasks that missed their SLA: {missed_tasks}\n"
        f"These tasks are blocking: {[str(ti) for ti in blocking_tis]}"
    )
    requests.post(
        os.environ["SLACK_WEBHOOK_URL"],
        json={"text": message}
    )

with DAG(
    dag_id="nyc_taxi_pipeline",
    schedule="0 4 * * *",    # Run at 4am UTC daily
    sla_miss_callback=sla_miss_callback,
    default_args={"sla": timedelta(hours=2)},  # Each task must finish within 2h of DAG start
    catchup=False,
) as dag:
    # ... task definitions with individual SLA overrides
    load_task = PythonOperator(
        task_id="load_raw",
        python_callable=load_raw_data,
        sla=timedelta(minutes=30),   # This specific task must complete within 30 min
    )</code></pre>

<h3>Data Catalog: Apache Atlas vs DataHub vs OpenMetadata</h3>
<table class="comparison-table">
  <tr><th>Tool</th><th>Lineage</th><th>Search</th><th>Best For</th></tr>
  <tr><td><strong>Apache Atlas</strong></td><td>Hadoop/Hive/Spark native</td><td>Basic</td><td>Organisations already on Hadoop ecosystem</td></tr>
  <tr><td><strong>DataHub (LinkedIn)</strong></td><td>OpenLineage + native connectors</td><td>Advanced (faceted)</td><td>Large orgs needing comprehensive catalog + governance</td></tr>
  <tr><td><strong>OpenMetadata</strong></td><td>OpenLineage, dbt, Airflow</td><td>ML-powered search</td><td>Modern data stacks with dbt + Airflow + GE integration</td></tr>
</table>`,

  project: {
    icon: "🗄️",
    num: 21,
    title: "DataOps Pipeline with Apache Airflow + dbt + Data Quality",
    requirements: [
      "Docker Compose with Airflow 2.9.x (CeleryExecutor), PostgreSQL 15 as metadata store, and Redis 7 as broker",
      "Airflow DAG 'nyc_taxi_pipeline' that fetches sample NYC Taxi Parquet data, lands it in PostgreSQL raw schema, with 30-minute SLA",
      "dbt project with two layers: staging/stg_trips (view) and marts/fct_daily_revenue (table), all with dbt tests",
      "dbt tests: not_null and unique on trip_id in stg_trips; not_null, unique on trip_date in fct_daily_revenue; accepted_values for payment_type",
      "Great Expectations suite 'taxi_mart_suite' with exactly 6 expectations on the fct_daily_revenue mart, run via Checkpoint",
      "Airflow DAG tasks: fetch_raw → run_dbt → run_ge_checkpoint, with SLA callback posting to a log file on miss"
    ],
    deliverables: [
      "dags/nyc_taxi_pipeline.py — complete 3-task Airflow DAG with SLA configuration and sla_miss_callback",
      "docker-compose.yml — Airflow 2.x + PostgreSQL + Redis setup",
      "dbt/ — full dbt project directory with models, schema.yml tests, and profiles.yml",
      "great_expectations/ — DataContext config, taxi_mart_suite expectations, and Checkpoint definition",
      "Data lineage diagram (ASCII art in README or printed by a script) showing raw → staging → mart → GE",
      "Makefile with: make start (docker compose up), make dbt-run, make dbt-test, make ge-validate, make stop"
    ],
    steps: [
      "Stand up infrastructure: run docker compose up airflow-init && docker compose up -d, verify the Airflow UI at localhost:8080",
      "Create the raw schema in PostgreSQL: psql -h localhost -U airflow -d airflow -c 'CREATE SCHEMA IF NOT EXISTS raw;'",
      "Write dags/nyc_taxi_pipeline.py: PythonOperator to download NYC Taxi sample data and INSERT to raw.nyc_taxi_trips",
      "Initialise the dbt project inside the dbt/ directory: dbt init nyc_taxi, configure profiles.yml pointing to localhost PostgreSQL",
      "Write models/staging/stg_trips.sql and models/marts/fct_daily_revenue.sql, add schema.yml with all dbt tests",
      "Run dbt run && dbt test from within the container or against localhost to verify all models materialise and all tests pass",
      "Initialise Great Expectations: great_expectations init, configure the PostgreSQL datasource, create 'taxi_mart_suite' with 6 expectations",
      "Create a Checkpoint that validates fct_daily_revenue, add a run_ge_checkpoint PythonOperator as the final task in the DAG, and trigger a full DAG run from the Airflow UI"
    ]
  },

  exercises: [
    {
      title: "Email Alert on Great Expectations Checkpoint Failure",
      description: "Modify the run_ge_checkpoint task in the Airflow DAG so that when the Checkpoint validation fails (results.success is False), Airflow sends an email to data-alerts@company.com listing which expectations failed and how many rows were checked. Use Airflow's built-in email functionality with EmailOperator as a downstream task triggered by trigger_rule='one_failed'.",
      hint: "Create an email_alert task using EmailOperator with trigger_rule=TriggerRule.ONE_FAILED downstream of run_ge_checkpoint. Pass the validation results via XCom: context['ti'].xcom_push(key='ge_results_summary', value=str(failed_results)). Pull in the email task: context['ti'].xcom_pull(task_ids='run_ge_checkpoint', key='ge_results_summary')"
    },
    {
      title: "Incremental dbt Models with is_incremental()",
      description: "Convert the fct_daily_revenue mart from a full-refresh table to an incremental model. Use dbt's is_incremental() macro so that each run only processes trips with a pickup_datetime greater than the maximum trip_date already in the table. Add an integration test: manually insert a backdated trip and verify that a dbt run --full-refresh includes it while a normal dbt run does not.",
      hint: "Add {{ config(materialized='incremental', unique_key='trip_date') }} at the top of fct_daily_revenue.sql. Add the incremental filter: {% if is_incremental() %} WHERE DATE(pickup_datetime) > (SELECT MAX(trip_date) FROM {{ this }}) {% endif %}. Use dbt run --full-refresh to rebuild from scratch and dbt run for incremental updates."
    },
    {
      title: "DataHub Dataset Registration at End of DAG",
      description: "Add a final task to the nyc_taxi_pipeline DAG that uses the DataHub Python SDK to register the fct_daily_revenue table as a dataset in DataHub. Use a local DataHub quickstart instance (docker run -d --name quickstart datahub/quickstart:head) running on port 8080. Emit a DatasetProperties aspect with the table name, description, and a lineage edge from stg_trips to fct_daily_revenue.",
      hint: "Install: pip install acryl-datahub. Use datahub.emitter.rest_emitter.DatahubRestEmitter to emit metadata. Use MetadataChangeProposalWrapper with DatasetPropertiesClass and UpstreamLineageClass aspects. The DataHub UI runs on localhost:9002 (the quickstart exposes 9002 for the UI). URN format: urn:li:dataset:(urn:li:dataPlatform:postgres,airflow.curated.fct_daily_revenue,PROD)"
    }
  ],

  resources: [
    { title: "Apache Airflow Official Documentation", url: "https://airflow.apache.org/docs/apache-airflow/stable/", type: "official" },
    { title: "Airflow Docker Compose Quickstart", url: "https://airflow.apache.org/docs/apache-airflow/stable/howto/docker-compose/index.html", type: "official" },
    { title: "dbt Tutorial — Your First dbt Project", url: "https://docs.getdbt.com/docs/get-started-dbt", type: "official" },
    { title: "Great Expectations — Getting Started Tutorial", url: "https://docs.greatexpectations.io/docs/tutorials/getting_started/tutorial_overview", type: "official" },
    { title: "DataHub Documentation — Quickstart Guide", url: "https://datahubproject.io/docs/quickstart", type: "official" },
    { title: "NYC TLC Trip Record Data", url: "https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page", type: "tool" },
    { title: "dbt Best Practices Guide", url: "https://docs.getdbt.com/guides/best-practices", type: "official" },
    { title: "DataOps Manifesto", url: "https://dataopsmanifesto.org/en/latest/", type: "article" },
    { title: "Astronomer — Apache Airflow Guides", url: "https://www.astronomer.io/guides/", type: "article" },
    { title: "Great Expectations Documentation", url: "https://docs.greatexpectations.io/docs/", type: "official" }
  ],

  quiz: [
    {
      question: "In Airflow, a downstream task needs the row count from an upstream ingestion task. What is the correct mechanism to pass this value?",
      options: [
        "Write the count to a shared file on disk and read it in the downstream task",
        "Use a global Python variable in the DAG file — it persists across task executions",
        "Use ti.xcom_push(key='row_count', value=N) in the upstream task and ti.xcom_pull(task_ids='upstream_task_id', key='row_count') in the downstream task",
        "Use a database table to store intermediate results between tasks"
      ],
      answer: 2,
      explanation: "XComs (Cross-Communications) are the correct Airflow mechanism for passing small values between tasks. They are stored in the Airflow metadata database and scoped to a specific DAG run — so parallel runs don't interfere with each other. XComs are limited to ~48KB (SQLite) or larger (PostgreSQL BLOB), making them suitable for metadata like counts, file paths, and status strings. For large data, write to object storage and pass the path via XCom."
    },
    {
      question: "What is the key advantage of dbt's incremental model materialization ({{ config(materialized='incremental') }}) over a full table refresh?",
      options: [
        "Incremental models run in parallel across multiple database connections automatically",
        "Incremental models can never break existing data because they are append-only",
        "Incremental models only process new or changed records (identified by a filter on the max existing timestamp), dramatically reducing compute time and cost for large tables that grow daily",
        "Incremental models automatically partition the table by date for faster query performance"
      ],
      answer: 2,
      explanation: "A full-refresh rebuilds the entire table from scratch every run — for a table with years of data, this means scanning and re-transforming billions of rows daily. An incremental model filters to only new rows using is_incremental() and a WHERE clause, then merges them into the existing table using the unique_key for deduplication. The tradeoff: late-arriving data or corrections to historical records require periodic full-refresh runs (dbt run --full-refresh)."
    },
    {
      question: "A Great Expectations Checkpoint's validation results show success: False. Which combination of configurations would allow the Airflow task running the Checkpoint to fail loudly (causing the DAG run to fail and alerting the on-call engineer)?",
      options: [
        "Set raise_exception_on_failed_expectation: true in great_expectations.yml and use a try/except block to suppress the exception",
        "Let GE raise a GreatExpectationsValidationFailedError exception (or check results.success and raise manually), which causes the Airflow PythonOperator task to transition to the FAILED state, triggering Airflow's email_on_failure and any downstream trigger_rule='one_failed' tasks",
        "Configure the Checkpoint with action_list: [{name: fail_silently}] so the pipeline continues but logs the failure",
        "Use a SLA miss callback — the Checkpoint failure extends the task duration past the SLA, triggering the callback"
      ],
      answer: 1,
      explanation: "An Airflow PythonOperator task fails when the Python callable raises an unhandled exception. Either GE raises GreatExpectationsValidationFailedError automatically (with raise_exception_on_failed_expectation=True), or the callable checks results.success and raises a custom exception. Once the task is in FAILED state, Airflow executes email_on_failure notifications, retries if configured, and allows downstream tasks with trigger_rule='one_failed' to run (e.g., an alert task)."
    },
    {
      question: "What is the fundamental difference between the DataOps approach to data pipelines and traditional ETL development?",
      options: [
        "DataOps uses Python instead of SQL for all transformations, while traditional ETL uses stored procedures",
        "DataOps applies software engineering practices — version control, CI/CD, automated testing, and monitoring — to data pipelines, treating data engineering with the same rigour as application development",
        "DataOps requires a cloud-native infrastructure (Kubernetes, serverless) while ETL works on-premises",
        "DataOps focuses exclusively on streaming data while ETL handles only batch processing"
      ],
      answer: 1,
      explanation: "DataOps is a methodology, not a technology. The core insight is that traditional ETL development suffers from the same problems that plagued software development before DevOps: long release cycles, manual testing, no version control for transformations, and poor visibility when pipelines break. DataOps applies DevOps practices: dbt models are code-reviewed in PRs, tested in CI before merging, deployed through environments (dev → staging → prod), and monitored with SLAs and quality checks — exactly like application code."
    }
  ]
};
