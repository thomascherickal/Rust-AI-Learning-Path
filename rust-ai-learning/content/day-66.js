// ═══════════════════════════════════════════════════════════════
// DAY 66 — Lesson: LLM Evaluation
// Phase 5, Week 14 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 66, phase: 5, week: 14,
  weekday: "Tuesday",
  type: "lesson",
  title: "LLM Evaluation: HELM, LM Eval Harness & Custom Benchmarks",
  shortTitle: "LLM Evaluation",
  description: "Evaluate LLMs rigorously: run HELM and LM Evaluation Harness benchmarks, design custom domain-specific evals, measure RAG faithfulness and relevance with RAGAS, and report results.",
  topics: ["helm", "lm-eval-harness", "mmlu", "gsm8k", "custom-evals", "ragas", "faithfulness", "relevance"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai", "llm"],

  objectives: [
    "Run the LM Evaluation Harness on a local or API model and interpret MMLU, GSM8K, and HellaSwag scores in the context of published benchmarks",
    "Design a custom evaluation suite for a specific domain: define tasks, prompts, reference answers, and scoring rubrics",
    "Implement LLM-as-judge evaluation using GPT-4 to score free-form responses on multi-dimensional rubrics with calibration against human annotations",
    "Measure RAG system quality using RAGAS: context precision, context recall, faithfulness, and answer relevance — and interpret the tradeoffs between these metrics",
    "Detect model regressions automatically: set up an eval pipeline that runs on every fine-tuning checkpoint and fails the build if a core metric drops below threshold",
    "Explain the three types of evaluation bias: contamination bias, LLM judge length bias, and position bias — and mitigate each"
  ],

  theory: `<h3>1. The LLM Evaluation Landscape</h3>
<p>LLM evaluation falls into three categories with different tradeoffs:</p>

<table class="comparison-table">
  <tr><th>Category</th><th>Examples</th><th>Strengths</th><th>Weaknesses</th></tr>
  <tr><td>Automated benchmarks</td><td>MMLU, GSM8K, HellaSwag</td><td>Reproducible, cheap, fast</td><td>Contamination risk, gaming</td></tr>
  <tr><td>LLM-as-judge</td><td>MT-Bench, AlpacaEval</td><td>Open-ended tasks, nuanced</td><td>Expensive, judge bias</td></tr>
  <tr><td>Human evaluation</td><td>Elo ratings, LMSYS Arena</td><td>Ground truth quality</td><td>Expensive, slow, subjective</td></tr>
</table>

<h3>2. Running LM Evaluation Harness</h3>
<pre><code class="language-python">import subprocess
import json

# Install: pip install lm-eval

# ── Run via command line ──────────────────────────────────────────────────
def run_lm_eval(model: str, tasks: list[str], num_fewshot: int = 5,
                limit: int | None = 100) -> dict:
    """Run LM Evaluation Harness and return results as dict."""
    cmd = [
        "lm_eval",
        "--model", "hf" if "/" in model else "openai-chat-completions",
        "--model_args", f"pretrained={model}" if "/" in model else f"model={model}",
        "--tasks", ",".join(tasks),
        "--num_fewshot", str(num_fewshot),
        "--output_path", "./eval_results",
        "--log_samples",
    ]
    if limit:
        cmd += ["--limit", str(limit)]   # Evaluate on subset for speed
    
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    # Parse results JSON
    import glob, os
    result_files = glob.glob("./eval_results/**/*.json", recursive=True)
    if result_files:
        with open(sorted(result_files)[-1]) as f:
            return json.load(f)
    return {}

# Standard benchmark tasks:
# "mmlu"         — Massive Multitask Language Understanding (57 subjects, 0-shot)
# "gsm8k"        — Grade School Math (requires arithmetic reasoning)
# "hellaswag"    — Commonsense NLI (sentence completion)
# "arc_challenge" — AI2 Reasoning Challenge (science questions)
# "truthfulqa_mc" — Measures honesty / calibration

results = run_lm_eval(
    model="gpt-4o-mini",
    tasks=["mmlu", "gsm8k"],
    num_fewshot=5,
    limit=100   # Use 100 samples per task for a quick run
)

# Parse and display results
def print_results(results: dict) -> None:
    print(f"{'Task':<25} {'Metric':<20} {'Value':>8}")
    print("-" * 55)
    for task, task_results in results.get("results", {}).items():
        for metric, value in task_results.items():
            if isinstance(value, float):
                print(f"{task:<25} {metric:<20} {value:>8.3f}")

print_results(results)

# ── Interpreting Scores ────────────────────────────────────────────────────
# MMLU benchmark reference points (5-shot):
# Random baseline: 25% (4-choice MCQ)
# GPT-3.5-turbo: ~70%
# GPT-4:          ~86%
# GPT-4o:         ~88%
# Claude-3-Opus:  ~88%
# Phi-4 (14B):    ~84%
# Gemma-3 (27B):  ~79%

# GSM8K benchmark reference points (8-shot, CoT):
# GPT-3.5-turbo: ~57%
# GPT-4:          ~92%
# Phi-4 (14B):    ~91%
# QLoRA-tuned 7B: ~60-75% (task-specific fine-tuning helps)</code></pre>

<h3>3. Custom Domain Evaluation: The Eval-Driven Development Loop</h3>
<p>Standardised benchmarks measure general capability, not domain-specific quality. For production systems, you need custom evals that directly measure what matters to your users. The eval-driven development loop: write evals first → measure baseline → make changes → measure again → keep changes only if evals improve.</p>

<pre><code class="language-python">from dataclasses import dataclass
from typing import Callable
import json

@dataclass
class EvalCase:
    """A single evaluation case with input, reference output, and scoring function."""
    id:         str
    prompt:     str
    reference:  str | None             # None for open-ended tasks without ground truth
    score_fn:   Callable[[str], float]  # Returns 0.0 to 1.0
    metadata:   dict | None = None

# ── Example: Code Correctness Eval ────────────────────────────────────────
def code_correctness_scorer(response: str) -> float:
    """Score a code response by extracting and executing Python code."""
    import re, subprocess, ast
    
    # Extract code block
    code_match = re.search(r'\`\`\`python\n(.*?)\n\`\`\`', response, re.DOTALL)
    if not code_match:
        return 0.0   # No code block found
    
    code = code_match.group(1)
    
    # Check syntax
    try:
        ast.parse(code)
    except SyntaxError:
        return 0.1   # Has code block but syntax error
    
    # Execute with timeout (sandboxed — use subprocess for safety)
    result = subprocess.run(
        ["python3", "-c", code],
        capture_output=True, text=True, timeout=5
    )
    if result.returncode == 0:
        return 1.0   # Code runs without errors
    elif "NameError" in result.stderr or "TypeError" in result.stderr:
        return 0.5   # Logical error in code
    return 0.3   # Runtime error

# ── Example: Factual Accuracy Eval ────────────────────────────────────────
def factual_accuracy_scorer(reference: str) -> Callable[[str], float]:
    """Returns a scorer that checks if all reference facts appear in the response."""
    reference_facts = [f.strip() for f in reference.split(";")]
    
    def score(response: str) -> float:
        response_lower = response.lower()
        matched = sum(1 for fact in reference_facts if fact.lower() in response_lower)
        return matched / len(reference_facts)
    
    return score

# ── Running an Eval Suite ─────────────────────────────────────────────────
from openai import OpenAI
client = OpenAI()

def run_eval_suite(cases: list[EvalCase], model: str = "gpt-4o-mini") -> dict:
    results = []
    for case in cases:
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": case.prompt}],
            max_tokens=512,
        ).choices[0].message.content
        
        score = case.score_fn(response)
        results.append({
            "id": case.id, "score": score,
            "prompt": case.prompt[:100] + "...",
            "response": response[:200] + "...",
        })
    
    scores = [r["score"] for r in results]
    return {
        "mean_score": sum(scores) / len(scores),
        "pass_rate":  sum(1 for s in scores if s >= 0.8) / len(scores),
        "cases":      results,
    }</code></pre>

<h3>4. RAGAS: Evaluating RAG Systems</h3>
<pre><code class="language-python">from ragas import evaluate
from ragas.metrics import faithfulness, answer_relevancy, context_precision, context_recall
from datasets import Dataset

# RAGAS evaluates 4 key dimensions of RAG quality:
# 1. Faithfulness: Is the answer supported by the retrieved context? (No hallucination)
# 2. Answer Relevancy: Does the answer address the question? (No off-topic responses)
# 3. Context Precision: What fraction of the retrieved context was useful? (Retrieval efficiency)
# 4. Context Recall: Did retrieval cover all facts needed to answer? (Retrieval completeness)

# Prepare evaluation dataset
eval_data = {
    "question": [
        "What is vLLM's PagedAttention?",
        "How does DPO differ from RLHF?",
    ],
    "answer": [
        "PagedAttention manages KV cache in virtual memory blocks, reducing fragmentation.",
        "DPO optimises directly on preference pairs without a separate reward model.",
    ],
    "contexts": [
        ["vLLM uses PagedAttention to store the KV cache in non-contiguous blocks..."],
        ["RLHF requires training a reward model first. DPO is a closed-form alternative..."],
    ],
    "ground_truth": [
        "PagedAttention stores KV cache in paged blocks to eliminate memory fragmentation and enable higher throughput.",
        "DPO eliminates the reward model and RL training loop of RLHF by optimising a reparameterised objective directly on preference data.",
    ]
}

dataset = Dataset.from_dict(eval_data)
result = evaluate(dataset, metrics=[faithfulness, answer_relevancy, context_precision, context_recall])
print(result.to_pandas())

# Interpreting RAGAS scores:
# faithfulness < 0.8 → model is hallucinating (adding facts not in context)
# answer_relevancy < 0.8 → model is off-topic or verbose
# context_precision < 0.7 → retriever fetches too many irrelevant chunks
# context_recall < 0.7 → retriever misses relevant documents</code></pre>`,

  exercises: [
    {
      title: "Run LM Eval Harness on Base vs Fine-Tuned Model",
      description: "Set up LM Evaluation Harness and run it on two models: (1) a base model (e.g., Qwen2.5-1.5B-Instruct from HuggingFace), (2) a fine-tuned version (your Day 65 DPO model or any fine-tuned model you have). Run at least 3 tasks: mmlu (subset of 100 samples), gsm8k (subset of 50 samples), and one task relevant to your fine-tuning domain. Create a comparison table showing: score delta per task, which tasks improved, which regressed. Write a 200-word analysis of what the results reveal about the fine-tuning: did domain-specific training cause forgetting of general capabilities?",
      hint: "For HuggingFace models: --model hf --model_args pretrained=Qwen/Qwen2.5-1.5B-Instruct,dtype=float16. Use --limit 100 to cap each task at 100 samples for speed. The 'tasks' list for quick evaluation: mmlu_abstract_algebra,gsm8k,hellaswag. Fine-tuned models typically show small MMLU regression (0-3%) but significant improvement on task-specific benchmarks."
    },
    {
      title: "Build an Automated Regression Eval Pipeline",
      description: "Create a CI-style evaluation pipeline using GitHub Actions (or a local shell script) that: (1) runs a 30-sample eval suite against a fixed set of test prompts (you define these), (2) stores results in eval_results/TIMESTAMP.json, (3) compares to a 'baseline' results file, (4) prints a diff table showing which test cases improved/regressed, (5) exits with code 1 (failure) if any core metric drops by more than 5% from baseline. This pipeline should run automatically on every new model checkpoint. Test it by deliberately making a bad change (e.g., using a weaker model) and verifying the pipeline catches it.",
      hint: "Store the baseline as eval_results/baseline.json. For comparison: regressed = [case for case in current if current[case] < baseline[case] - 0.05]. For GitHub Actions: add a workflow step 'python eval_pipeline.py || exit 1' which fails the workflow if the eval script returns non-zero exit code. This is how companies like OpenAI and Anthropic prevent model regressions in their fine-tuning pipelines."
    }
  ],

  resources: [
    { title: "LM Evaluation Harness — EleutherAI", url: "https://github.com/EleutherAI/lm-evaluation-harness", type: "tool" },
    { title: "RAGAS — RAG Evaluation Framework", url: "https://docs.ragas.io/en/latest/", type: "official" },
    { title: "HELM — Holistic Evaluation of LMs", url: "https://crfm.stanford.edu/helm/", type: "official" },
    { title: "MT-Bench — Multi-Turn Evaluation", url: "https://github.com/lm-sys/FastChat/tree/main/fastchat/llm_judge", type: "tool" },
    { title: "Judging LLM-as-a-Judge (Zheng et al. 2023)", url: "https://arxiv.org/abs/2306.05685", type: "article" },
    { title: "Evals — OpenAI Evaluation Framework", url: "https://github.com/openai/evals", type: "tool" },
    { title: "Measuring Massive Multitask Language Understanding (MMLU Paper)", url: "https://arxiv.org/abs/2009.03300", type: "article" },
    { title: "Training Verifiers to Solve Math Word Problems (GSM8K Paper)", url: "https://arxiv.org/abs/2110.14168", type: "article" },
    { title: "Open LLM Leaderboard — HuggingFace", url: "https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard", type: "tool" },
    { title: "RAGAS Metrics — Faithfulness & Answer Relevance", url: "https://docs.ragas.io/en/latest/concepts/metrics/index.html", type: "official" }
  ],

  quiz: [
    {
      question: "RAGAS faithfulness score measures which specific aspect of RAG quality?",
      options: [
        "Whether the retrieved documents are relevant to the user's question",
        "Whether every claim in the generated answer is supported by the retrieved context — a faithfulness score near 1.0 means the model is not hallucinating facts beyond the retrieved context",
        "Whether the retrieved context covers all facts needed to answer the question correctly",
        "Whether the model's answer matches the phrasing of the ground truth answer"
      ],
      answer: 1,
      explanation: "RAGAS faithfulness asks: 'Is this answer faithful to the retrieved context?' For each claim in the generated answer, RAGAS checks if that claim is entailed by the retrieved documents. A score of 0.9 means 90% of the answer's claims are supported by the retrieved context; 10% may be hallucinated. This is distinct from answer_relevancy (does the answer address the question?) and context_recall (did retrieval cover all necessary facts?). Faithfulness is particularly important for applications like medical Q&A or legal analysis where hallucinated facts are unacceptable. Low faithfulness suggests the model is 'going beyond' the context to add information from its parametric memory — this may be correct but is unverifiable."
    },
    {
      question: "What is 'position bias' in LLM-as-judge evaluation and how do you mitigate it?",
      options: [
        "Position bias occurs when the judge LLM consistently prefers responses that appear first (or second) in the comparison, regardless of quality",
        "Position bias occurs when the judge model has a preference for models trained by the same company that created it",
        "Position bias refers to the judge model's tendency to score longer responses higher",
        "Position bias is the tendency of judges to rate responses in the middle of a scale rather than using extreme scores"
      ],
      answer: 0,
      explanation: "Position bias (also called 'order bias') is well-documented in LLM judge research: GPT-4 shows ~65% preference for whichever response appears first in the comparison prompt, even when asked to evaluate objectively. This is a fundamental problem for pairwise comparison evaluation. Mitigation: always run each comparison twice with A/B swapped. A consistent winner (wins in both orderings) is a reliable signal. A different winner in each ordering means the pair is too close to distinguish (treat as a tie). This doubles your API costs but is the only reliable approach. Length bias (option C) is a separate, also real problem: judge LLMs often prefer longer responses, requiring length normalisation."
    }
  ]
};
