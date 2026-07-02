// ═══════════════════════════════════════════════════════════════
// DAY 65 — Project: Fine-Tune LLaMA/Mistral with DPO
// Phase 5, Week 14 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 65, phase: 5, week: 14,
  weekday: "Monday",
  type: "project",
  title: "PROJECT 27: Fine-Tune LLaMA/Mistral with DPO + Deploy Inference API",
  shortTitle: "LLM DPO Fine-Tune",
  description: "Fine-tune a LLaMA-3 or Mistral model using DPO with LLaMA Factory, curate a preference dataset, and deploy the resulting model with vLLM behind an OpenAI-compatible FastAPI endpoint.",
  topics: ["llama-factory", "dpo-training", "preference-dataset", "trl-dpo", "vllm-serving", "openai-compatible-api"],
  estimatedTime: "4 hours",
  difficulty: "expert",
  techPills: ["pytorch", "python", "ai", "llm"],

  project: {
    icon: "🧠",
    num: 27,
    title: "DPO Fine-Tuned LLM Inference Service",
    requirements: [
      "A curated preference dataset of at least 500 (prompt, chosen, rejected) triples in a specific domain (choose: code review, technical writing, medical Q&A, or legal summarisation)",
      "SFT warm-up training (1 epoch) on the chosen responses before DPO to establish a baseline",
      "DPO training with beta=0.1 using TRL's DPOTrainer on the preference dataset",
      "Quantitative evaluation: MT-Bench style scoring before/after DPO using GPT-4 as judge",
      "vLLM-based inference server exposing an OpenAI-compatible /v1/chat/completions endpoint",
      "GGUF export for deployment on resource-constrained systems (bonus: test with llama.cpp)"
    ],
    deliverables: [
      "A JSONL dataset file with 500+ preference pairs, including: data collection methodology, quality criteria, and inter-rater agreement score",
      "Training logs showing SFT loss curve and DPO reward margin progression across epochs",
      "A comparison table: base model vs SFT vs DPO on 20 held-out test prompts (GPT-4 judge score 1-10)",
      "A running vLLM server with health check endpoint and OpenAI-compatible API",
      "A Python client demonstrating: single completion, streaming, and batch inference via the API",
      "A README documenting: dataset creation, training procedure, evaluation results, and serving instructions"
    ],
    steps: [
      "Set up environment: pip install trl peft transformers datasets vllm llama-cpp-python accelerate bitsandbytes",
      "Create dataset: write a collection script that generates 500 (prompt, chosen, rejected) pairs using GPT-4o as the 'good' response and GPT-4o-mini as the 'weak' response, then manually review 50 samples for quality",
      "Format dataset for TRL DPOTrainer: {prompt: str, chosen: str, rejected: str} as JSONL",
      "SFT warm-up: use TRL SFTTrainer with QLoRA on the chosen responses for 1 epoch — saves as sft-checkpoint/",
      "DPO training: load sft-checkpoint, configure DPOConfig with beta=0.1, lr=5e-7, run for 2 epochs",
      "Evaluation: use the lm-evaluation-harness or a custom GPT-4 judge to score base/SFT/DPO on 20 held-out prompts",
      "Merge LoRA adapter into base model weights: model.merge_and_unload() then save_pretrained()",
      "Launch vLLM: python -m vllm.entrypoints.openai.api_server --model ./merged-model --dtype bfloat16 --port 8000",
      "Test the OpenAI-compatible endpoint with the openai Python client pointed at http://localhost:8000/v1",
      "Export to GGUF: use llama.cpp convert.py script, quantize to Q4_K_M, test inference speed with llama-cpp-python"
    ]
  },

  theory: `<h3>Dataset Quality Over Quantity</h3>
<p>In DPO training, dataset quality matters far more than quantity. A preference dataset with 500 high-quality, clearly differentiated (chosen, rejected) pairs will outperform 10,000 pairs where the chosen/rejected distinction is subtle or noisy. Key quality criteria for preference data:</p>
<ul>
  <li><strong>Clear preference signal:</strong> The chosen response should be unambiguously better on at least one clear dimension (accuracy, helpfulness, safety, clarity). Avoid pairs where a reasonable annotator might choose either response.</li>
  <li><strong>Domain relevance:</strong> All prompts should reflect your target use case. If you're building a code review assistant, all prompts should be code review requests.</li>
  <li><strong>Response length diversity:</strong> Avoid length bias — the dataset should not systematically reward longer or shorter responses. DPO models trained on biased data learn to use length as a proxy for quality.</li>
  <li><strong>Error diversity:</strong> Rejected responses should exhibit a variety of failure modes: factual errors, incomplete answers, verbose explanations, unsafe content — not all the same type.</li>
</ul>

<h3>vLLM Deployment Configuration</h3>
<pre><code class="language-python"># ── vLLM Server Startup ───────────────────────────────────────────────────
# Terminal command (run this before the Python client):
# python -m vllm.entrypoints.openai.api_server \
#     --model ./merged-dpo-model \
#     --dtype bfloat16 \
#     --tensor-parallel-size 1 \
#     --gpu-memory-utilization 0.85 \
#     --max-model-len 4096 \
#     --port 8000

# ── OpenAI-Compatible Python Client ──────────────────────────────────────
from openai import OpenAI
import time

# Point the official openai client at our local vLLM server
client = OpenAI(
    base_url="http://localhost:8000/v1",
    api_key="not-needed",   # vLLM doesn't require an API key by default
)

# Health check
import httpx
health = httpx.get("http://localhost:8000/health")
print(f"Server status: {health.json()}")   # {"status": "healthy"}

# Single completion
def chat(user_message: str, system: str = "You are a helpful assistant.") -> str:
    response = client.chat.completions.create(
        model="./merged-dpo-model",   # vLLM uses the model path as ID
        messages=[
            {"role": "system", "content": system},
            {"role": "user",   "content": user_message},
        ],
        temperature=0.7,
        max_tokens=512,
    )
    return response.choices[0].message.content

# Streaming completion — for low-latency UX
def chat_stream(user_message: str) -> None:
    stream = client.chat.completions.create(
        model="./merged-dpo-model",
        messages=[{"role": "user", "content": user_message}],
        stream=True,
    )
    for chunk in stream:
        delta = chunk.choices[0].delta.content
        if delta:
            print(delta, end="", flush=True)
    print()

# Batch inference — for offline evaluation
def batch_eval(prompts: list[str]) -> list[str]:
    """Process multiple prompts efficiently with vLLM's continuous batching."""
    import asyncio
    from openai import AsyncOpenAI
    async_client = AsyncOpenAI(base_url="http://localhost:8000/v1", api_key="not-needed")
    
    async def _single(prompt: str) -> str:
        resp = await async_client.chat.completions.create(
            model="./merged-dpo-model",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=256,
        )
        return resp.choices[0].message.content
    
    return asyncio.run(asyncio.gather(*[_single(p) for p in prompts]))

# ── GPT-4 Judge Evaluation ─────────────────────────────────────────────────
judge_client = OpenAI()   # Uses real OpenAI API

def judge_response(prompt: str, response: str, reference: str | None = None) -> dict:
    """Score a model response using GPT-4o as judge (1-10 scale)."""
    ref_section = f"Reference answer: {reference}\n" if reference else ""
    
    judge_prompt = f"""Evaluate the following AI response to a user prompt.

User prompt: {prompt}
{ref_section}
AI Response: {response}

Score the response on these dimensions (1-10):
- Helpfulness: Does it address what the user asked?
- Accuracy: Is the information correct and precise?  
- Clarity: Is it easy to understand?
- Completeness: Does it fully address the prompt?

Return JSON: {{"helpfulness": int, "accuracy": int, "clarity": int, "completeness": int, "overall": int, "reasoning": str}}"""
    
    result = judge_client.chat.completions.create(
        model="gpt-4o",
        response_format={"type": "json_object"},
        messages=[{"role": "user", "content": judge_prompt}],
    )
    import json
    return json.loads(result.choices[0].message.content)</code></pre>

<h3>GGUF Export for llama.cpp Deployment</h3>
<pre><code class="language-bash"># Step 1: Clone llama.cpp
git clone https://github.com/ggerganov/llama.cpp
cd llama.cpp && make -j8

# Step 2: Install Python conversion dependencies
pip install -r requirements.txt

# Step 3: Convert HuggingFace model to GGUF format
python convert_hf_to_gguf.py /path/to/merged-dpo-model \
    --outfile model-f16.gguf \
    --outtype f16

# Step 4: Quantize to Q4_K_M (best quality/size ratio for most use cases)
./llama-quantize model-f16.gguf model-Q4_K_M.gguf Q4_K_M

# Step 5: Test inference speed
./llama-bench -m model-Q4_K_M.gguf -p 512 -n 128 -r 5
# Output: pp512 TG128 N5 | ~40-80 t/s on RTX 3080 for 7B Q4_K_M</code></pre>`,

  exercises: [
    {
      title: "Curate 100 High-Quality Preference Pairs with Quality Filters",
      description: "Create a preference dataset for a domain of your choice. Write a data pipeline that: (1) generates 200 candidate prompts from the domain using GPT-4o-mini, (2) for each prompt, generates 'good' response (GPT-4o, temp=0.2) and 'weak' response (GPT-4o-mini, temp=0.9), (3) applies quality filters: reject pairs where the two responses differ by less than 20 words, reject pairs where GPT-4o judge gives both responses >8/10, reject pairs where either response contains 'I cannot', (4) run a consistency filter: pass each pair through the judge twice and reject if the winner changes. Report: how many pairs survive all filters? What is the most common rejection reason?",
      hint: "For the 20-word difference filter: len(chosen.split()) - len(rejected.split()) < 20 → reject. For consistency: swap chosen/rejected in the second judge call. A winner change means chosen_score_round2 < rejected_score_round2. Target survival rate is 30-50% — if it's lower, relax a filter; if higher, your filters may not be strict enough."
    },
    {
      title: "Implement an A/B Test: Base Model vs DPO Model on 20 Prompts",
      description: "Set up two vLLM servers: one with the base model (no fine-tuning) and one with the DPO fine-tuned model. Write an evaluation script that: (1) loads 20 held-out test prompts from your domain, (2) queries both servers with identical prompts, (3) passes each (prompt, response_A, response_B) triple to GPT-4o judge in a blinded format (randomise which is A/B), (4) aggregates scores: win rate, average score per dimension, and statistical significance using scipy.stats.wilcoxon signed-rank test. Report: does DPO improve your target domain? Which dimensions improved most? Are any dimensions worse?",
      hint: "For blinding, randomly swap A/B order per prompt and track the mapping. The wilcoxon test: scipy.stats.wilcoxon(dpo_scores, base_scores, alternative='greater'). A p-value < 0.05 means DPO is statistically significantly better. For a meaningful evaluation, your 20 prompts should cover edge cases, not just easy questions — include ambiguous instructions, multi-step tasks, and prompts requiring domain knowledge."
    }
  ],

  resources: [
    { title: "vLLM Documentation — Production Inference", url: "https://docs.vllm.ai/en/latest/", type: "official" },
    { title: "TRL DPOTrainer Documentation", url: "https://huggingface.co/docs/trl/dpo_trainer", type: "official" },
    { title: "LLaMA Factory — Fine-Tuning Framework", url: "https://github.com/hiyouga/LLaMA-Factory", type: "tool" },
    { title: "llama.cpp — CPU/GPU LLM Inference", url: "https://github.com/ggerganov/llama.cpp", type: "tool" },
    { title: "MT-Bench — LLM Evaluation Framework", url: "https://github.com/lm-sys/FastChat/tree/main/fastchat/llm_judge", type: "tool" },
    { title: "GGUF Format Specification", url: "https://github.com/ggerganov/ggml/blob/master/docs/gguf.md", type: "article" },
    { title: "HuggingFace H4 Preference Dataset — UltraFeedback", url: "https://huggingface.co/datasets/HuggingFaceH4/ultrafeedback_binarized", type: "tool" },
    { title: "vLLM OpenAI-Compatible Server Documentation", url: "https://docs.vllm.ai/en/latest/serving/openai_compatible_server.html", type: "official" },
    { title: "DPO Paper — Direct Preference Optimization (Rafailov et al.)", url: "https://arxiv.org/abs/2305.18290", type: "article" },
    { title: "Mistral 7B Technical Report", url: "https://arxiv.org/abs/2310.06825", type: "article" }
  ],

  quiz: [
    {
      question: "vLLM achieves high inference throughput through 'PagedAttention'. What problem does PagedAttention solve that makes it necessary for production serving?",
      options: [
        "PagedAttention compresses KV cache values to reduce their memory footprint",
        "PagedAttention manages the KV (key-value) cache in virtual memory blocks, eliminating memory fragmentation — without it, reserved contiguous KV cache blocks for each sequence waste ~60-80% of GPU memory on unused space",
        "PagedAttention pages model weights between CPU and GPU to support models larger than GPU memory",
        "PagedAttention enables multi-GPU tensor parallelism by distributing attention computation"
      ],
      answer: 1,
      explanation: "In traditional LLM serving, each sequence's KV cache must be stored in a pre-reserved contiguous memory block sized for the maximum possible sequence length. Since actual sequences are shorter than the maximum, 60-80% of this reserved space is wasted (fragmentation). vLLM's PagedAttention manages KV cache like an OS manages virtual memory: in fixed-size 'pages' (blocks). Pages are allocated on demand as the sequence grows and can be shared between sequences that share a prefix (e.g., same system prompt). This enables: (1) serving 2-3x more concurrent requests on the same GPU, (2) continuous batching — adding new requests without waiting for current batch to finish, (3) prefix caching — sharing KV cache for common prefixes across requests. PagedAttention is the primary reason vLLM's throughput is 10-20x higher than naive implementations."
    },
    {
      question: "After DPO training, you observe that your model's responses are significantly longer than the base model's. What is the most likely cause?",
      options: [
        "DPO adds a length penalty to the loss function that forces the model to generate more tokens",
        "The preference dataset has length bias — chosen responses are systematically longer than rejected responses, so the model learned that length is a proxy for quality",
        "DPO training causes gradient explosion that makes the model repeat itself",
        "The beta hyperparameter is too low, preventing the KL constraint from limiting output length"
      ],
      answer: 1,
      explanation: "Length bias is one of the most common failure modes in preference learning. If your chosen responses average 150 words and rejected responses average 80 words, the model learns that generating more text is rewarded. This happens because: (1) humans often perceive longer, more detailed responses as higher quality even when they aren't, (2) the GPT-4o responses used as 'chosen' tend to be more verbose than GPT-4o-mini 'rejected' responses. The fix: filter your dataset to ensure chosen and rejected responses have similar length distributions (within ±30 words on average). Some teams also add an explicit length normalisation to the DPO loss. Always plot response length distributions of your dataset before training to catch this early."
    }
  ]
};
