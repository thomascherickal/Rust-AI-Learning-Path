export default {
  day: 36, date: "2026-07-27", phase: 2, week: 8, weekday: "Monday",
  type: "project", title: "PROJECT 15: LLM Evaluation Suite with RAGAS",
  shortTitle: "LLM Evals (RAGAS)", difficulty: "advanced",
  estimatedTime: "5 hours", techPills: ["python", "ai"],
  topics: ["ragas", "evaluation", "faithfulness", "context-recall", "custom-metrics", "llm-judge"],
  description: "Build a comprehensive evaluation suite for RAG systems using RAGAS — measure faithfulness, relevance, precision, and recall at production scale.",
  project: {
    icon: "📊",
    num: 15,
    title: "LLM Evaluation Suite with RAGAS",
    requirements: [
      "RAGAS evaluation on your Day 26 RAG system",
      "Metrics: Faithfulness, Answer Relevancy, Context Precision, Context Recall",
      "Custom metric: Citation Accuracy (are cited sources real?)",
      "Regression suite: 50 labeled test samples stored in JSON",
      "CI-ready: run with pytest and fail if avg score < 0.7"
    ],
    deliverables: [
      "Evaluation report for your RAG system (all 4 RAGAS metrics)",
      "Custom citation accuracy metric implementation",
      "Pytest suite with 50 test cases",
      "Improvement experiment: change chunk_size and compare scores",
      "Dashboard: metrics over time (simple matplotlib)"
    ],
    steps: [
      "pip install ragas datasets",
      "Load your RAG system from Day 26",
      "Build evaluation dataset: 50 (question, ground_truth, contexts, answer) samples",
      "Run RAGAS evaluate() on your dataset",
      "Implement citation_accuracy custom metric",
      "Write 50 pytest tests using RAGAS scores as assertions",
      "Run ablation: compare chunk_size=[256, 512, 1024]",
      "Plot metrics over different configurations"
    ]
  },
  theory: `
<h3>RAGAS: RAG Assessment Suite</h3>
<pre><code class="language-python">from ragas import evaluate
from ragas.metrics import (
    faithfulness, answer_relevancy,
    context_precision, context_recall
)
from ragas.metrics.base import MetricWithLLM
from datasets import Dataset
from langchain_openai import ChatOpenAI, OpenAIEmbeddings

# ── Prepare Evaluation Dataset ─────────────────────────────────
eval_samples = [
    {
        "question":     "What is Rust's ownership model?",
        "answer":       "Rust's ownership model ensures each value has a single owner...",
        "contexts":     ["Ownership is Rust's central feature...", "The borrow checker..."],
        "ground_truth": "Rust uses ownership with borrowing rules to ensure memory safety.",
    },
    # ... 49 more samples
]

eval_dataset = Dataset.from_list(eval_samples)

# ── Run RAGAS ──────────────────────────────────────────────────
result = evaluate(
    dataset=eval_dataset,
    metrics=[
        faithfulness,        # Are answers supported by context?
        answer_relevancy,    # Does answer address the question?
        context_precision,   # Are retrieved contexts actually useful?
        context_recall,      # Were all relevant contexts retrieved?
    ],
    llm=ChatOpenAI(model="gpt-4o-mini", temperature=0),
    embeddings=OpenAIEmbeddings(),
)

print(result)
# {
#   "faithfulness": 0.82,
#   "answer_relevancy": 0.91,
#   "context_precision": 0.75,
#   "context_recall": 0.68
# }
df = result.to_pandas()
df.to_csv("ragas_report.csv", index=False)

# ── Custom Metric: Citation Accuracy ──────────────────────────
from ragas.metrics.base import Metric
from dataclasses import dataclass, field

@dataclass
class CitationAccuracy(Metric):
    name: str = "citation_accuracy"

    def _score_batch(self, dataset, callbacks=None, callback_group_name="batch"):
        scores = []
        for row in dataset:
            answer = row["answer"]
            contexts = row["contexts"]
            # Check if citations in answer match actual contexts
            cited_count = sum(1 for ctx in contexts if ctx[:50] in answer)
            scores.append(cited_count / len(contexts) if contexts else 0.0)
        return scores

# Pytest integration
import pytest
@pytest.mark.parametrize("sample", eval_samples)
def test_rag_faithfulness(sample):
    single_result = evaluate(
        Dataset.from_list([sample]),
        metrics=[faithfulness],
    )
    assert single_result["faithfulness"] >= 0.7, f"Low faithfulness: {single_result}"
</code></pre>
  `,
  resources: [
    { title: "RAGAS Documentation", url: "https://docs.ragas.io/", type: "official" },
    { title: "RAGAS Paper", url: "https://arxiv.org/abs/2309.15217", type: "article" },
    { title: "LangSmith Evaluations", url: "https://docs.smith.langchain.com/evaluation/", type: "official" },
    { title: "TruLens — RAG Evaluation", url: "https://www.trulens.org/", type: "tool" },
    { title: "Building LLM Evals at Scale", url: "https://hamel.dev/blog/posts/evals/", type: "article" }
  ],
  exercises: [
    { title: "Multilingual Evaluation", description: "Translate 10 of your test samples into 3 languages (Hindi, Spanish, French) using an LLM. Run RAGAS on the translated versions. Compare scores to English. Are multilingual RAG systems significantly worse?", hint: "Use ChatOpenAI to translate: 'Translate to {language}: {text}'. Keep the contexts in English but ask questions in the target language." },
    { title: "Human Evaluation Correlation", description: "For 20 samples, collect human ratings (1-5 stars) for answer quality. Compute Pearson correlation between human ratings and RAGAS scores. Which RAGAS metric correlates best with human judgment?", hint: "from scipy.stats import pearsonr. Ask at least 2 people to rate each answer for reliability." }
  ],
  aiCode: `
<pre><code class="language-python"># AI-generated: Automated test generation using LLM
from langchain_openai import ChatOpenAI
import json

def generate_eval_samples(documents: list[str], n_samples: int = 50) -> list[dict]:
    """Use LLM to generate question-answer pairs from documents."""
    llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.7)
    samples = []
    for doc in documents[:n_samples]:
        prompt = f"""
Given this document excerpt, generate a question and its ideal answer.
Return JSON with fields: question, ground_truth, contexts (list containing the relevant excerpt).

Document:
{doc[:800]}

Return valid JSON only:"""
        try:
            response = llm.invoke(prompt).content
            # Extract JSON from response
            start = response.find("{")
            end = response.rfind("}") + 1
            sample = json.loads(response[start:end])
            sample["contexts"] = [doc[:800]]
            samples.append(sample)
        except Exception as e:
            print(f"Generation error: {e}")
    return samples
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis:</strong>
  <ol>
    <li>This uses the same LLM to generate AND evaluate test data — what is the fundamental problem with this approach?</li>
    <li>The temperature is 0.7 for generation — why not 0? What would happen to question diversity at temperature=0?</li>
    <li>The JSON extraction is fragile (find("{"), rfind("}")) — what's a more robust approach?</li>
    <li>This is called "synthetic data generation." For what purposes is synthetic eval data acceptable? When is it problematic?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "What is the difference between RAGAS 'Faithfulness' and 'Answer Relevancy'?",
    options: [
      "They measure the same thing with different formulas",
      "Faithfulness: is the answer supported by retrieved contexts (no hallucination)? Answer Relevancy: does the answer actually address what was asked? A faithful answer can be irrelevant and vice versa.",
      "Faithfulness is for closed-QA, Relevancy is for open-ended QA",
      "Faithfulness uses LLM judge, Relevancy uses embedding similarity"
    ],
    answer: 1,
    explanation: "These are orthogonal: (1) High faithfulness + Low relevancy: 'The context talks about Rust, so: Rust was invented in the 1990s.' (Supported by context, but doesn't answer the question). (2) High relevancy + Low faithfulness: 'Rust guarantees zero memory bugs in all programs.' (Addresses the question, but not supported by any context — hallucination). Both must be high for a good RAG system."
  }]
};
