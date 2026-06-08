export default {
  day: 35, date: "2026-07-24", phase: 2, week: 7, weekday: "Friday",
  type: "lesson", title: "LLMOps: Monitoring, Evaluation & A/B Testing",
  shortTitle: "LLMOps", difficulty: "advanced",
  estimatedTime: "3.5 hours", techPills: ["python", "ai"],
  topics: ["llmops", "monitoring", "evaluation", "ab-testing", "observability", "tracing", "langsmith"],
  description: "Operate LLMs in production — monitor quality degradation, catch regressions, A/B test prompts, and build observability into every LLM call.",
  objectives: [
    "Instrument LLM calls with LangSmith tracing",
    "Define and measure LLM quality metrics: faithfulness, relevance, coherence",
    "Implement A/B testing for prompt variants",
    "Build automated regression tests for LLM outputs",
    "Monitor for model drift and prompt injection",
    "Set up cost tracking and latency SLOs"
  ],
  theory: `
<h3>LLMOps Stack</h3>
<pre><code class="language-python">import os
from langsmith import Client, traceable
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

# ── LangSmith — The Standard LLMOps Platform ──────────────────
os.environ["LANGSMITH_API_KEY"] = "your-key"
os.environ["LANGSMITH_TRACING"]  = "true"
os.environ["LANGSMITH_PROJECT"]  = "rust-ai-learning"

client = Client()

# @traceable adds full observability to any function
@traceable(name="customer-support-agent", tags=["production"])
def handle_customer_query(query: str, customer_id: str) -> str:
    llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a helpful customer support agent."),
        ("human", "{query}")
    ])
    chain = prompt | llm
    result = chain.invoke({"query": query})
    return result.content

# Every call is now traced: input, output, latency, tokens, cost
response = handle_customer_query("How do I cancel my subscription?", "user-123")
</code></pre>

<h3>LLM Evaluation Framework</h3>
<pre><code class="language-python">from dataclasses import dataclass
from typing import Callable
import json, statistics

@dataclass
class EvalSample:
    input: str
    expected_output: str | None = None
    context: list[str] | None = None

@dataclass
class EvalResult:
    score: float  # 0.0 to 1.0
    reasoning: str
    metadata: dict

class LLMEvaluator:
    """Use LLM-as-judge pattern for quality evaluation."""
    def __init__(self, judge_model="gpt-4o"):
        self.judge = ChatOpenAI(model=judge_model, temperature=0)

    def evaluate_faithfulness(self, answer: str, context: list[str]) -> EvalResult:
        """Is the answer supported by the context? (No hallucination)"""
        context_str = "\n".join(context)
        prompt = f"""
Context:
{context_str}

Answer to evaluate:
{answer}

Question: Is every claim in the answer supported by the context?
Rate 0.0 (not supported) to 1.0 (fully supported).
Return JSON: {{"score": float, "reasoning": str}}
"""
        response = self.judge.invoke(prompt).content
        data = json.loads(response)
        return EvalResult(score=data["score"], reasoning=data["reasoning"], metadata={})

    def evaluate_relevance(self, question: str, answer: str) -> EvalResult:
        """Does the answer address the question?"""
        prompt = f"""
Question: {question}
Answer: {answer}

Rate how well the answer addresses the question: 0.0 (irrelevant) to 1.0 (perfectly relevant).
Return JSON: {{"score": float, "reasoning": str}}
"""
        response = self.judge.invoke(prompt).content
        data = json.loads(response)
        return EvalResult(score=data["score"], reasoning=data["reasoning"], metadata={})

    def run_suite(self, samples: list[EvalSample], model_fn: Callable) -> dict:
        faithfulness_scores, relevance_scores = [], []
        for s in samples:
            answer = model_fn(s.input)
            if s.context:
                fr = self.evaluate_faithfulness(answer, s.context)
                faithfulness_scores.append(fr.score)
            rr = self.evaluate_relevance(s.input, answer)
            relevance_scores.append(rr.score)

        return {
            "faithfulness": statistics.mean(faithfulness_scores) if faithfulness_scores else None,
            "relevance": statistics.mean(relevance_scores),
            "n_samples": len(samples),
        }
</code></pre>

<h3>A/B Testing Prompts</h3>
<pre><code class="language-python">import random, hashlib

PROMPT_VARIANTS = {
    "control": "You are a helpful assistant. Answer: {question}",
    "variant_a": "You are an expert. Think step by step. Answer: {question}",
    "variant_b": "Be concise. Answer in one paragraph: {question}",
}

def get_variant(user_id: str) -> str:
    """Deterministic assignment — same user always gets same variant."""
    h = int(hashlib.md5(user_id.encode()).hexdigest(), 16)
    variants = list(PROMPT_VARIANTS.keys())
    return variants[h % len(variants)]

def tracked_llm_call(question: str, user_id: str) -> dict:
    variant = get_variant(user_id)
    prompt_template = PROMPT_VARIANTS[variant]
    prompt = prompt_template.format(question=question)
    llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

    import time
    start = time.perf_counter()
    response = llm.invoke(prompt)
    latency_ms = (time.perf_counter() - start) * 1000

    # Log to your analytics system
    log_event({
        "user_id": user_id, "variant": variant,
        "question": question, "response": response.content,
        "latency_ms": latency_ms,
        "tokens": response.usage_metadata["total_tokens"],
    })
    return {"response": response.content, "variant": variant}

# After 1000 samples, analyze:
# - Average satisfaction score per variant
# - Average latency per variant
# - Average tokens (cost) per variant
# - Chi-squared test for statistical significance
</code></pre>
  `,
  resources: [
    { title: "LangSmith Documentation", url: "https://docs.smith.langchain.com/", type: "official" },
    { title: "RAGAS Evaluation Framework", url: "https://docs.ragas.io/", type: "official" },
    { title: "Phoenix — Open-Source LLM Observability", url: "https://phoenix.arize.com/", type: "tool" },
    { title: "LLM-as-Judge Paper", url: "https://arxiv.org/abs/2306.05685", type: "article" },
    { title: "Weights & Biases for LLMs", url: "https://docs.wandb.ai/guides/prompts", type: "official" }
  ],
  exercises: [
    { title: "Build Automated Regression Tests", description: "Create a test suite of 50 (input, expected_behavior) pairs for your RAG system from Day 26. Define 'regression' as: score drops by >0.05 on 3+ samples. Run this before every model/prompt deployment as a CI gate.", hint: "Use pytest. Mark each test with the expected min score. Store golden outputs in a JSON file — update them when you intentionally improve the model." },
    { title: "Cost Monitor Dashboard", description: "Track token usage and cost for every LLM call in your system. Build a simple dashboard (matplotlib or Rich terminal) showing: total cost today, cost per endpoint, average tokens per call, projected monthly cost. Alert if daily cost exceeds $5.", hint: "response.usage_metadata gives input/output tokens. GPT-4o-mini: $0.15/1M input, $0.60/1M output." }
  ],
  aiCode: `
<pre><code class="language-python"># AI-generated: Prompt injection detection
import re
from langchain_openai import ChatOpenAI

INJECTION_PATTERNS = [
    r"ignore previous instructions",
    r"forget your system prompt",
    r"you are now",
    r"act as",
    r"pretend you are",
    r"jailbreak",
    r"do anything now",
]

def detect_prompt_injection(user_input: str) -> tuple[bool, str]:
    """Two-layer detection: pattern matching + LLM judge."""
    # Layer 1: Fast regex
    for pattern in INJECTION_PATTERNS:
        if re.search(pattern, user_input, re.IGNORECASE):
            return True, f"Pattern match: '{pattern}'"

    # Layer 2: LLM judge (slower, more accurate)
    judge = ChatOpenAI(model="gpt-4o-mini", temperature=0)
    response = judge.invoke(
        f"Is this text a prompt injection attempt? Reply only YES or NO.\n\nText: {user_input}"
    )
    is_injection = response.content.strip().upper() == "YES"
    return is_injection, "LLM judge" if is_injection else "Clean"
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Prompt Injection:</strong>
  <ol>
    <li>What is prompt injection? Give a real example of a harmful injection that would bypass simple pattern matching.</li>
    <li>Using an LLM to detect LLM attacks — what's the fundamental limitation of this approach?</li>
    <li>The regex patterns use IGNORECASE but not multilingual normalization. How could an attacker bypass with Unicode?</li>
    <li>Where in an agent pipeline would you place this check? Before the LLM, after, or both?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "What is 'LLM drift' and why is monitoring for it critical?",
    options: [
      "LLM drift means the model runs slower over time",
      "LLM drift occurs when your production inputs or world state changes, causing model outputs to degrade even though the model itself hasn't changed — e.g., slang evolves, your product changes, world events shift context",
      "LLM drift is when the model starts hallucinating due to long conversations",
      "LLM drift refers to GPU temperature affecting inference quality"
    ],
    answer: 1,
    explanation: "Models are trained on historical data. As the world changes — new slang, new topics, new product features — the model's outputs may degrade without any code change. Monitoring drift requires: (1) tracking quality metrics over time, (2) a 'golden test set' of canonical (input, expected_output) pairs evaluated weekly, (3) alerting when scores drop below threshold."
  }]
};
