// ═══════════════════════════════════════════════════════════════
// DAY 37 — LLMOps: Monitoring, Evaluation (RAGAS) & A/B Testing LLMs
// Phase 3, Week 8 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 37, phase: 3, week: 8,
  weekday: "Monday",
  type: "lesson",
  title: "LLMOps: Monitoring, Evaluation (RAGAS) & A/B Testing LLMs",
  shortTitle: "LLMOps & Evaluation",
  description: "Apply MLOps principles to LLM-powered systems: monitor latency, token costs, and hallucination rates with Prometheus/Grafana, evaluate RAG quality with RAGAS, and run structured A/B tests to compare model versions.",
  topics: ["llmops", "ragas", "prometheus", "grafana", "a-b-testing", "monitoring", "evaluation"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai", "cloud"],

  objectives: [
    "Instrument a FastAPI LLM service with Prometheus metrics: latency histogram, token counter, error rate",
    "Visualise LLM metrics in a Grafana dashboard with latency percentiles and cost tracking",
    "Build a RAGAS evaluation harness measuring faithfulness, answer relevancy, and context precision",
    "Design and run an A/B test comparing two LLM configurations using statistical significance testing",
    "Implement prompt versioning and trace LLM calls end-to-end with LangSmith",
    "Set up alerting rules for hallucination rate spikes and latency regression"
  ],

  theory: `<h3>LLMOps: What Needs Monitoring?</h3>
<table class="comparison-table">
  <tr><th>Signal</th><th>Metric</th><th>Alert Threshold</th></tr>
  <tr><td>Latency</td><td>p50/p95/p99 per request</td><td>p95 &gt; 5s</td></tr>
  <tr><td>Cost</td><td>Tokens/request, $/1K req</td><td>&gt;20% week-over-week increase</td></tr>
  <tr><td>Quality</td><td>RAGAS faithfulness, relevancy</td><td>faithfulness &lt; 0.8</td></tr>
  <tr><td>Errors</td><td>Rate limit hits, API errors</td><td>error rate &gt; 1%</td></tr>
  <tr><td>Hallucination</td><td>Factual accuracy (human eval)</td><td>Any spike in low-confidence flags</td></tr>
</table>

<h3>1. Prometheus Instrumentation</h3>
<pre><code class="language-python">from prometheus_client import Counter, Histogram, Gauge, start_http_server
from functools import wraps
import time

# Metrics
REQUEST_LATENCY = Histogram(
    "llm_request_duration_seconds",
    "LLM request latency",
    buckets=[0.1, 0.5, 1, 2, 5, 10, 30],
    labelnames=["model", "endpoint"],
)
TOKEN_COUNTER = Counter(
    "llm_tokens_total",
    "Total tokens used",
    labelnames=["model", "token_type"],  # token_type: prompt / completion
)
ERROR_COUNTER = Counter(
    "llm_errors_total",
    "LLM API errors",
    labelnames=["model", "error_type"],
)
RAGAS_SCORE = Gauge(
    "llm_ragas_faithfulness",
    "Latest RAGAS faithfulness score",
    labelnames=["model"],
)

start_http_server(9090)  # Expose /metrics on port 9090

def track_llm_call(model: str, endpoint: str = "chat"):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            with REQUEST_LATENCY.labels(model=model, endpoint=endpoint).time():
                try:
                    result = func(*args, **kwargs)
                    usage = getattr(result, "usage", None)
                    if usage:
                        TOKEN_COUNTER.labels(model=model, token_type="prompt").inc(usage.prompt_tokens)
                        TOKEN_COUNTER.labels(model=model, token_type="completion").inc(usage.completion_tokens)
                    return result
                except Exception as e:
                    ERROR_COUNTER.labels(model=model, error_type=type(e).__name__).inc()
                    raise
        return wrapper
    return decorator

@track_llm_call(model="gpt-4o-mini")
def call_llm(messages):
    from openai import OpenAI
    client = OpenAI()
    return client.chat.completions.create(model="gpt-4o-mini", messages=messages)</code></pre>

<h3>2. RAGAS Continuous Evaluation</h3>
<pre><code class="language-python">from ragas import evaluate
from ragas.metrics import faithfulness, answer_relevancy, context_precision, context_recall
from datasets import Dataset
import pandas as pd

def run_ragas_evaluation(rag_chain, vectorstore, test_questions: list[dict]) -> pd.DataFrame:
    '''
    test_questions: list of {"question": ..., "ground_truth": ...}
    Returns: DataFrame with RAGAS scores per question
    '''
    eval_rows = []
    for item in test_questions:
        q = item["question"]
        docs = vectorstore.similarity_search(q, k=4)
        contexts = [d.page_content for d in docs]
        answer = rag_chain.invoke(q)

        eval_rows.append({
            "question": q,
            "answer": answer,
            "contexts": contexts,
            "ground_truth": item["ground_truth"],
        })

    dataset = Dataset.from_list(eval_rows)
    scores = evaluate(
        dataset,
        metrics=[faithfulness, answer_relevancy, context_precision, context_recall],
    )
    df = scores.to_pandas()
    # Push to Prometheus
    avg_faith = df["faithfulness"].mean()
    RAGAS_SCORE.labels(model="gpt-4o-mini").set(avg_faith)
    return df</code></pre>

<h3>3. A/B Testing LLM Configurations</h3>
<pre><code class="language-python">import random, scipy.stats as stats
from collections import defaultdict

class LLMABTest:
    def __init__(self, control_fn, treatment_fn, traffic_split=0.5):
        self.fns = {"control": control_fn, "treatment": treatment_fn}
        self.split = traffic_split
        self.results = defaultdict(list)

    def call(self, *args, **kwargs) -> tuple[str, any]:
        variant = "treatment" if random.random() < self.split else "control"
        result = self.fns[variant](*args, **kwargs)
        return variant, result

    def record(self, variant: str, score: float):
        self.results[variant].append(score)

    def significance_test(self) -> dict:
        ctrl = self.results["control"]
        treat = self.results["treatment"]
        if len(ctrl) < 30 or len(treat) < 30:
            return {"status": "insufficient_data", "n_ctrl": len(ctrl), "n_treat": len(treat)}
        t_stat, p_value = stats.ttest_ind(ctrl, treat)
        winner = "treatment" if (p_value < 0.05 and
                                  sum(treat)/len(treat) > sum(ctrl)/len(ctrl)) else "control"
        return {
            "p_value": round(p_value, 4),
            "significant": p_value < 0.05,
            "winner": winner,
            "ctrl_mean": round(sum(ctrl)/len(ctrl), 4),
            "treat_mean": round(sum(treat)/len(treat), 4),
        }

# Example: Compare gpt-4o-mini vs gpt-4o on faithfulness
from langchain_openai import ChatOpenAI

ab = LLMABTest(
    control_fn=lambda q: ChatOpenAI(model="gpt-4o-mini").invoke(q).content,
    treatment_fn=lambda q: ChatOpenAI(model="gpt-4o").invoke(q).content,
    traffic_split=0.5,
)

for question in test_questions:
    variant, answer = ab.call(question)
    faithfulness_score = evaluate_faithfulness(answer, question)
    ab.record(variant, faithfulness_score)

print(ab.significance_test())</code></pre>

<div class="info-box tip">💡 <strong>LangSmith Tracing:</strong> Set <code>LANGCHAIN_TRACING_V2=true</code> and <code>LANGCHAIN_API_KEY=...</code> in your environment. Every LangChain chain call is automatically traced with inputs, outputs, token counts, and latency — searchable in the LangSmith UI. This is invaluable for debugging hallucinations in production.</div>`,

  resources: [
    { title: "Prometheus Python Client", url: "https://github.com/prometheus/client_python", type: "github" },
    { title: "RAGAS Documentation", url: "https://docs.ragas.io/en/stable/", type: "official" },
    { title: "LangSmith Documentation", url: "https://docs.smith.langchain.com/", type: "official" },
    { title: "Grafana Dashboard for LLMs", url: "https://grafana.com/grafana/dashboards/", type: "tool" },
    { title: "Statistical Testing for A/B Tests", url: "https://www.statsig.com/blog/ab-testing-guide", type: "article" },
    { title: "MLflow LLM Evaluation", url: "https://mlflow.org/docs/latest/llms/llm-evaluate/index.html", type: "official" },
    { title: "Prometheus Documentation", url: "https://prometheus.io/docs/introduction/overview/", type: "official" },
    { title: "Grafana Documentation", url: "https://grafana.com/docs/grafana/latest/", type: "official" },
    { title: "Evidently AI — Open-Source ML/LLM Monitoring", url: "https://docs.evidentlyai.com/", type: "official" },
    { title: "Langfuse — Open-Source LLM Observability", url: "https://langfuse.com/docs", type: "official" }
  ],

  exercises: [
    { title: "Build a metrics dashboard", description: "Add Prometheus instrumentation to a FastAPI LLM endpoint. Track: request latency (histogram), total token usage (counter by type), and error rate (counter by error type). Start a local Prometheus server scraping localhost:9090/metrics. Verify metrics appear with curl localhost:9090/metrics.", hint: "Use `start_http_server(9090)` from prometheus_client. Wrap your LLM call with `with LATENCY_HIST.time():`. For FastAPI, use the `prometheus_fastapi_instrumentator` library for automatic HTTP metrics." },
    { title: "RAGAS evaluation pipeline", description: "Build a RAGAS evaluation script that: (1) loads 10 question/ground-truth pairs from a JSON file, (2) runs them through your RAG chain, (3) evaluates faithfulness and answer_relevancy, (4) saves results to results.csv. Compare scores with chunk_size=256 vs chunk_size=512.", hint: "Use `Dataset.from_list(rows)` where each row has question, answer, contexts (list), ground_truth. Export with `df.to_csv('results.csv', index=False)`." }
  ],

  quiz: [
    { question: "What does RAGAS 'answer relevancy' measure?", options: ["How accurate the answer is", "How relevant and complete the generated answer is to the original question \u2014 penalising off-topic or incomplete responses regardless of context", "Whether the answer is in the context", "The speed of the retrieval"], answer: 1, explanation: "Answer relevancy measures whether the answer directly addresses the question. It generates synthetic questions from the answer and measures how similar they are to the original question. A score near 1.0 means the answer is highly on-topic and complete." },
    { question: "In an A/B test for LLMs, why do you need at least 30 samples per variant before checking significance?", options: ["To save API costs", "The t-test and most statistical tests assume approximately normal distribution of the sample mean \u2014 by the Central Limit Theorem this holds for n >= 30. Smaller samples give unreliable p-values.", "30 is an API rate limit", "To match RAGAS batch size"], answer: 1, explanation: "The Central Limit Theorem guarantees that sample means are approximately normally distributed for n >= 30, making t-test results valid. With smaller samples, the variance estimate is unreliable and you risk both false positives and false negatives in your significance test." }
  ]
};
