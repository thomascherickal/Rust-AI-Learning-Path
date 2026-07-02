// ═══════════════════════════════════════════════════════════════
// DAY 75 — Project: Enterprise SLM Platform
// Phase 6, Week 15 | Friday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 75, phase: 6, week: 15,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 30: Enterprise SLM Platform — Multi-Tenant API with Adapter Management",
  shortTitle: "Enterprise SLM Platform",
  description: "Build a production enterprise SLM platform: multi-tenant LoRA adapter management, usage analytics, domain-specific safety guardrails, and a self-service portal for customers to upload fine-tuning data.",
  topics: ["enterprise-ai", "multitenant-api", "adapter-management", "self-service-ai", "usage-analytics"],
  estimatedTime: "5 hours",
  difficulty: "expert",
  techPills: ["python", "pytorch", "ai", "docker"],

  project: {
    icon: "⚡",
    num: 30,
    title: "Enterprise SLM Platform",
    requirements: [
      "Multi-tenant API: JWT auth with tenant_id, per-tenant LoRA adapter routing, and tenant isolation",
      "Adapter registry: CRUD API for managing LoRA adapters (upload, validate, activate, rollback)",
      "Self-service fine-tuning portal: tenants upload training data (JSONL), trigger QLoRA fine-tuning job, monitor progress, and download the resulting adapter",
      "Domain safety guardrails: configurable per-tenant safety rules (keywords, topics, output formats)",
      "Usage analytics: per-tenant token consumption, cost allocation, and monthly report generation",
      "Admin dashboard: system health, adapter memory usage, active tenants, cost per tenant per day"
    ],
    deliverables: [
      "A FastAPI service with endpoints: POST /adapters (upload adapter), GET /adapters (list), POST /finetune (start job), GET /finetune/{job_id} (status), POST /generate (route to correct adapter)",
      "A Celery background job system: fine-tuning jobs run asynchronously with Redis as broker, progress stored in Redis",
      "A Streamlit admin dashboard: real-time system metrics, adapter registry table, per-tenant cost breakdown, job queue status",
      "A Python SDK that enterprise customers can use: client = SLMClient(api_key='...'); client.generate(prompt='...')",
      "Load test results: 50 concurrent users, each with a different adapter, measure P95 latency and throughput"
    ],
    steps: [
      "pip install fastapi celery redis sqlalchemy pydantic[email] streamlit plotly locust huggingface-hub",
      "Design the database schema: Tenant(id, name, api_key_hash, adapter_id_active), Adapter(id, tenant_id, name, version, path, status), FinetuneJob(id, tenant_id, status, progress, created_at), UsageLog(id, tenant_id, timestamp, input_tokens, output_tokens, cost_usd, adapter_id)",
      "Implement JWT auth middleware: verify token, extract tenant_id, attach to request context",
      "Build the MultiTenantSLMServer with LRU adapter caching (max 5 adapters in GPU memory)",
      "Implement Celery fine-tuning worker: receives job_id, loads training data from S3/local, runs SFTTrainer, saves adapter, updates job status to 'complete'",
      "Build the adapter upload endpoint: validate JSONL format, check adapter file size < 500MB, run quality gate (perplexity check), store in adapters/{tenant_id}/{adapter_name}/",
      "Add per-tenant safety rule engine: each tenant can define: blocked_topics (list of strings), required_disclaimer (str), max_output_length (int)",
      "Build usage analytics: after each generate() call, write UsageLog entry asynchronously (Celery task), aggregate in nightly cron job",
      "Create Streamlit admin dashboard with real-time charts: requests/minute (line), cost/tenant (bar), adapter memory (gauge), job queue (table)",
      "Write the Python SDK: class SLMClient with methods: generate(), stream(), get_usage(), upload_adapter(), start_finetune()"
    ]
  },

  theory: `<h3>Enterprise AI Platform Architecture</h3>
<p>An enterprise AI platform must address concerns that a single-tenant deployment does not: tenant isolation (one customer's activity must not affect another's), cost allocation (accurate per-customer billing), compliance (different customers may have different regulatory requirements), and self-service (customers must be able to update their models without involving the platform team).</p>

<pre><code class="language-python"># Architecture overview
#
# Customer Tier:
#   SDK → API Gateway → FastAPI Service
#
# FastAPI Service:
#   JWT Auth → Tenant Resolver → Safety Filter → SLM Router → Response
#         ↓                                          ↑
#   Usage Logger                         Multi-Tenant SLM Server
#         ↓                              (Base Model + LoRA Cache)
#   SQLite/PostgreSQL                              ↑
#                                         Adapter Registry
#                                              (Disk/S3)
#
# Background:
#   Fine-tune Queue → Celery Worker → Training → Adapter Registry
</code></pre>

<h3>Celery Fine-Tuning Worker</h3>
<pre><code class="language-python">from celery import Celery
from trl import SFTTrainer, SFTConfig
from peft import LoraConfig, get_peft_model, TaskType
from transformers import AutoModelForCausalLM, AutoTokenizer
from datasets import Dataset
import json, os

app = Celery("finetune", broker="redis://localhost:6379/0", backend="redis://localhost:6379/1")

@app.task(bind=True)
def run_finetune_job(self, job_id: str, tenant_id: str, training_data_path: str,
                     base_model_id: str = "microsoft/Phi-4-mini-instruct",
                     adapter_name: str = "custom-adapter"):
    """
    Asynchronous fine-tuning job. Updates progress in Redis as it runs.
    """
    import redis
    r = redis.Redis(host="localhost", port=6379, decode_responses=True)
    
    def update_status(status: str, progress: int, message: str = "") -> None:
        r.hset(f"job:{job_id}", mapping={
            "status": status, "progress": progress, "message": message
        })
    
    try:
        update_status("loading_data", 5, "Loading training data")
        
        # Load training data from JSONL
        with open(training_data_path) as f:
            data = [json.loads(line) for line in f]
        dataset = Dataset.from_list(data)
        
        update_status("loading_model", 15, "Loading base model")
        model = AutoModelForCausalLM.from_pretrained(
            base_model_id, torch_dtype="auto", device_map="auto"
        )
        tokenizer = AutoTokenizer.from_pretrained(base_model_id)
        
        update_status("configuring_lora", 20, "Configuring LoRA")
        lora_config = LoraConfig(
            task_type=TaskType.CAUSAL_LM,
            r=8, lora_alpha=16,
            target_modules=["q_proj", "v_proj"],
            lora_dropout=0.05,
        )
        model = get_peft_model(model, lora_config)
        
        output_dir = f"./adapters/{tenant_id}/{adapter_name}"
        os.makedirs(output_dir, exist_ok=True)
        
        # Custom progress callback
        from transformers import TrainerCallback
        class ProgressCallback(TrainerCallback):
            def on_log(self, args, state, control, logs=None, **kwargs):
                if state.max_steps > 0:
                    progress = 20 + int(70 * state.global_step / state.max_steps)
                    update_status("training", progress, f"Step {state.global_step}/{state.max_steps}")
        
        update_status("training", 20, "Starting training")
        trainer = SFTTrainer(
            model=model,
            tokenizer=tokenizer,
            train_dataset=dataset,
            args=SFTConfig(
                output_dir=output_dir,
                num_train_epochs=3,
                per_device_train_batch_size=2,
                max_seq_length=512,
                save_strategy="epoch",
            ),
            callbacks=[ProgressCallback()],
        )
        trainer.train()
        
        update_status("saving", 90, "Saving adapter")
        model.save_pretrained(output_dir)
        tokenizer.save_pretrained(output_dir)
        
        update_status("complete", 100, f"Adapter saved to {output_dir}")
        return {"status": "complete", "adapter_path": output_dir}
    
    except Exception as e:
        update_status("failed", 0, str(e))
        raise</code></pre>

<h3>Usage Analytics and Cost Allocation</h3>
<pre><code class="language-python">import sqlite3
from datetime import datetime, timedelta
import pandas as pd

def get_monthly_report(tenant_id: str, year: int, month: int) -> dict:
    """Generate a monthly usage and cost report for a tenant."""
    conn = sqlite3.connect("platform.db")
    
    start_date = datetime(year, month, 1)
    if month == 12:
        end_date = datetime(year + 1, 1, 1)
    else:
        end_date = datetime(year, month + 1, 1)
    
    df = pd.read_sql_query("""
        SELECT 
            DATE(timestamp) as date,
            adapter_id,
            SUM(input_tokens)  as total_input_tokens,
            SUM(output_tokens) as total_output_tokens,
            SUM(cost_usd)      as total_cost_usd,
            COUNT(*)           as request_count
        FROM usage_log
        WHERE tenant_id = ? AND timestamp >= ? AND timestamp < ?
        GROUP BY DATE(timestamp), adapter_id
        ORDER BY date
    """, conn, params=(tenant_id, start_date.isoformat(), end_date.isoformat()))
    
    conn.close()
    
    return {
        "tenant_id":           tenant_id,
        "period":              f"{year}-{month:02d}",
        "total_requests":      int(df["request_count"].sum()),
        "total_input_tokens":  int(df["total_input_tokens"].sum()),
        "total_output_tokens": int(df["total_output_tokens"].sum()),
        "total_cost_usd":      round(float(df["total_cost_usd"].sum()), 4),
        "daily_breakdown":     df.to_dict(orient="records"),
        "top_adapters":        df.groupby("adapter_id")["total_cost_usd"].sum().nlargest(3).to_dict(),
    }</code></pre>`,

  exercises: [
    {
      title: "Build the Self-Service Fine-Tuning Portal",
      description: "Create a Streamlit page where enterprise customers can: (1) log in with their API key, (2) see their current active adapter (name, version, performance metrics), (3) upload a JSONL training file with validation: each line must have 'instruction' and 'output' keys, min 50 examples, max 10MB, (4) click 'Start Fine-Tuning' to submit a Celery job, (5) see a real-time progress bar that polls /finetune/{job_id} every 5 seconds, (6) when complete: see a comparison table (base model vs new adapter on 5 test prompts), and a 'Activate Adapter' button. The portal should show estimated fine-tuning cost and time before starting the job.",
      hint: "For real-time progress: use st.empty() and a while loop with time.sleep(5): progress_data = requests.get(f'/finetune/{job_id}').json(); bar.progress(progress_data['progress'] / 100). For estimated time: approximately 30 seconds per 100 training examples × num_epochs for a 3.8B model on A100. For estimated cost: if using a cloud provider, estimate based on A100 spot price (~$1.50/hour) × estimated_hours."
    },
    {
      title: "Write the Python SDK and Load Test",
      description: "Build a Python SDK for the enterprise platform: pip-installable as slm-platform-sdk. The SDK class SLMClient should have: __init__(api_key, base_url), generate(prompt, system=None, max_tokens=200) → str, stream(prompt) → Iterator[str], get_usage(start_date, end_date) → dict, upload_adapter(adapter_path, name) → str (returns adapter_id), start_finetune(data_path, epochs=3) → str (returns job_id), get_job_status(job_id) → dict. Then write a Locust load test (locustfile.py) that simulates 50 concurrent users from 5 different tenants making random generate() calls. Target: P95 latency < 3s at 50 concurrent users. Report the actual P50, P95, P99 latency and requests/second achieved.",
      hint: "Structure the SDK: class SLMClient with self._api_key and self._session = requests.Session() with auth header set. For streaming: use requests.get(..., stream=True) and yield from response.iter_content(chunk_size=None). For Locust: class SLMUser(HttpUser): wait_time = between(1, 3); @task def generate(self): self.client.post('/generate', json={'prompt': random.choice(PROMPTS)}, headers={'Authorization': f'Bearer {random.choice(API_KEYS)}'}). Run with: locust -f locustfile.py --host http://localhost:8000 --users 50 --spawn-rate 5."
    }
  ],

  resources: [
    { title: "Celery Documentation — Task Queue", url: "https://docs.celeryq.dev/en/stable/", type: "official" },
    { title: "Punica — Multi-LoRA Serving for LLMs", url: "https://arxiv.org/abs/2310.18547", type: "article" },
    { title: "Locust — Python Load Testing Framework", url: "https://locust.io/", type: "tool" },
    { title: "FastAPI Advanced Guide — Background Tasks", url: "https://fastapi.tiangolo.com/tutorial/background-tasks/", type: "official" },
    { title: "S-LoRA: Serving Thousands of LoRA Adapters", url: "https://arxiv.org/abs/2311.03285", type: "article" },
    { title: "Plotly for Streamlit Dashboards", url: "https://docs.streamlit.io/develop/api-reference/charts/st.plotly_chart", type: "official" },
    { title: "PEFT — Multi-Adapter Management Docs", url: "https://huggingface.co/docs/peft/package_reference/lora", type: "official" },
    { title: "JWT.io — JSON Web Token Introduction", url: "https://jwt.io/introduction", type: "article" },
    { title: "PostgreSQL — Row-Level Security (Multi-Tenancy)", url: "https://www.postgresql.org/docs/current/ddl-rowsecurity.html", type: "official" },
    { title: "Grafana Documentation — Usage Dashboards", url: "https://grafana.com/docs/grafana/latest/", type: "official" }
  ],

  quiz: [
    {
      question: "S-LoRA (Serving Thousands of LoRA Adapters) uses a specific technique to serve many adapters without running out of GPU memory. What is this technique?",
      options: [
        "S-LoRA compresses LoRA adapters with quantization to reduce their memory footprint",
        "S-LoRA stores LoRA adapters in CPU memory and pages them to GPU on demand during the forward pass, using a custom batching strategy that groups requests by shared adapter to minimise paging overhead",
        "S-LoRA merges all adapters into a single set of weights at serving time",
        "S-LoRA uses a routing network that selects one of 8 pre-fused adapter ensembles at inference time"
      ],
      answer: 1,
      explanation: "S-LoRA (Sheng et al. 2023) addresses the practical problem that vLLM and other serving systems can only keep a limited number of LoRA adapters in GPU memory simultaneously. S-LoRA's key innovations: (1) Unified Paging — stores LoRA adapter parameters in CPU memory, pages them to GPU on demand during the forward pass, similar to how an OS pages virtual memory; (2) Batched LoRA Computation — groups requests sharing the same adapter into batches to amortise the paging cost; (3) Tensor parallelism support for LoRA adapters. This allows S-LoRA to serve thousands of distinct LoRA adapters with a single GPU instance, with only a modest throughput reduction vs serving a single adapter. The paper demonstrates serving 2,000 LoRA adapters with only ~20% throughput reduction vs serving zero adapters."
    }
  ]
};
