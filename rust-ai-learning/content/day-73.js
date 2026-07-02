// ═══════════════════════════════════════════════════════════════
// DAY 73 — Project: SLM Fine-Tuning & Deployment Pipeline
// Phase 6, Week 15 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 73, phase: 6, week: 15,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 29: SLM Deployment Pipeline — Fine-Tune, Quantize & Serve",
  shortTitle: "SLM Deployment Pipeline",
  description: "Build an end-to-end SLM deployment pipeline: domain-specific fine-tuning, AWQ quantization, GGUF export for edge, vLLM serving for server, and automated quality regression gating.",
  topics: ["slm-finetuning", "awq-quantization", "gguf-export", "vllm-deployment", "regression-gating", "ab-testing-models"],
  estimatedTime: "4 hours",
  difficulty: "expert",
  techPills: ["python", "pytorch", "ai", "docker"],

  project: {
    icon: "⚡",
    num: 29,
    title: "SLM Deployment Pipeline",
    requirements: [
      "Domain-specific dataset: 500+ instruction-response pairs in your chosen domain (code review, medical triage, legal summarisation, or customer support)",
      "SFT fine-tuning on Phi-4-mini or Gemma-3-4B using QLoRA with the curated dataset",
      "Post-training quantization pipeline: AWQ INT4 for GPU serving + GGUF Q4_K_M for edge/CPU",
      "Automated quality gate: runs perplexity + task accuracy checks; blocks deployment if either drops >5% vs baseline",
      "Docker-based deployment: vLLM container for GPU server + llama.cpp container for edge/CPU",
      "A/B test framework: split 10% of traffic to the new model, auto-promote if win rate >55% over 24 hours"
    ],
    deliverables: [
      "A Makefile with targets: make train, make quantize-awq, make quantize-gguf, make test, make deploy-server, make deploy-edge",
      "Quality gate report: perplexity before/after quantization, task accuracy per quantization format",
      "docker-compose.yml: vLLM server (GPU), llama.cpp server (CPU), nginx load balancer (A/B routing), Redis (model routing config)",
      "A/B test results dashboard: traffic split, win rate, latency comparison, cost per request comparison",
      "A runbook: how to roll back if the new model degrades in production"
    ],
    steps: [
      "Create your domain dataset: write a scraper or use GPT-4o to generate 500 (instruction, output) pairs; apply quality filters (min 50 words output, no 'I cannot' refusals, correct domain)",
      "Fine-tune: SFTTrainer with QLoRA (r=16, target_modules=['q_proj','v_proj','k_proj','o_proj'], max_seq_length=1024, 3 epochs)",
      "Run automated quality gate on the fine-tuned model: if perplexity delta < 0.5 and task_accuracy delta < -2%, proceed",
      "AWQ quantization: autoawq with 128 calibration samples from your domain dataset, INT4 group_size=128",
      "GGUF conversion: llama.cpp convert + quantize to Q4_K_M and Q8_0",
      "Run quality gate again on both quantized formats: fail if Q4_K_M perplexity delta > 1.5 vs FP16 fine-tuned model",
      "Build Docker images: Dockerfile.vllm (FROM vllm/vllm-openai), Dockerfile.llamacpp (FROM ghcr.io/ggerganov/llama.cpp:server)",
      "Write docker-compose.yml with nginx routing: 90% traffic → vllm_server (stable), 10% traffic → vllm_server_new (candidate)",
      "Implement A/B telemetry: log model_version, latency, user_satisfaction_proxy (session length) to InfluxDB",
      "Write rollback script: docker-compose exec nginx nginx -s reload after updating routing config to 100% → stable"
    ]
  },

  theory: `<h3>The Model Deployment Pipeline Architecture</h3>
<p>A production SLM deployment pipeline has five stages that must all pass before a model reaches users:</p>

<pre><code class="language-python">
# Stage 1: Fine-tuning
fine_tune() → sft_model

# Stage 2: Quality gate (pre-quantization)
quality_gate(sft_model) → PASS/FAIL

# Stage 3: Quantization
awq_quantize(sft_model)  → awq_model  (GPU server)
gguf_quantize(sft_model) → gguf_model (edge/CPU)

# Stage 4: Quality gate (post-quantization)
quality_gate(awq_model)  → PASS/FAIL
quality_gate(gguf_model) → PASS/FAIL

# Stage 5: Staged rollout
deploy(awq_model, traffic_pct=10)  # Canary
monitor_and_promote()              # A/B test for 24h
deploy(awq_model, traffic_pct=100) # Full rollout
</code></pre>

<h3>Automated Quality Gate Implementation</h3>
<pre><code class="language-python">from dataclasses import dataclass
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from datasets import load_dataset
import json

@dataclass
class QualityGateConfig:
    max_perplexity_delta:   float = 0.5   # Max allowed perplexity increase
    max_accuracy_delta:     float = -0.02  # Max allowed accuracy drop (-2%)
    calibration_samples:    int   = 100    # Samples for perplexity measurement
    task_samples:           int   = 50     # Samples for accuracy measurement

def measure_perplexity(model_path: str, tokenizer_path: str,
                       texts: list[str]) -> float:
    """Measure model perplexity on a text corpus."""
    model     = AutoModelForCausalLM.from_pretrained(model_path, torch_dtype=torch.float16, device_map="auto")
    tokenizer = AutoTokenizer.from_pretrained(tokenizer_path)
    
    total_loss, total_tokens = 0.0, 0
    model.eval()
    with torch.no_grad():
        for text in texts:
            inputs = tokenizer(text, return_tensors="pt", truncation=True, max_length=512).to(model.device)
            loss   = model(**inputs, labels=inputs["input_ids"]).loss
            total_loss   += loss.item() * inputs["input_ids"].numel()
            total_tokens += inputs["input_ids"].numel()
    
    avg_loss = total_loss / total_tokens
    return float(torch.exp(torch.tensor(avg_loss)))

def run_quality_gate(
    candidate_model: str,
    baseline_model:  str,
    tokenizer_path:  str,
    task_prompts:    list[dict],   # [{"prompt": str, "reference": str}]
    config:          QualityGateConfig = QualityGateConfig(),
) -> dict:
    """
    Run quality gate comparing candidate to baseline.
    Returns {"pass": bool, "perplexity_delta": float, "accuracy_delta": float}
    """
    # 1. Load calibration corpus
    calib_texts = load_dataset("wikitext", "wikitext-2-raw-v1", split="test")["text"]
    calib_texts = [t for t in calib_texts if len(t) > 50][:config.calibration_samples]
    
    # 2. Measure perplexity
    baseline_ppl   = measure_perplexity(baseline_model, tokenizer_path, calib_texts)
    candidate_ppl  = measure_perplexity(candidate_model, tokenizer_path, calib_texts)
    perplexity_delta = candidate_ppl - baseline_ppl
    
    # 3. Measure task accuracy (using semantic similarity as proxy)
    from sentence_transformers import SentenceTransformer
    from openai import OpenAI
    client = OpenAI()
    embedder = SentenceTransformer("all-MiniLM-L6-v2")
    
    tokenizer = AutoTokenizer.from_pretrained(tokenizer_path)
    baseline_mdl  = AutoModelForCausalLM.from_pretrained(baseline_model, torch_dtype=torch.float16, device_map="auto")
    candidate_mdl = AutoModelForCausalLM.from_pretrained(candidate_model, torch_dtype=torch.float16, device_map="auto")
    
    similarities = []
    for item in task_prompts[:config.task_samples]:
        inputs = tokenizer(item["prompt"], return_tensors="pt").to("cuda")
        with torch.no_grad():
            base_out = baseline_mdl.generate(**inputs, max_new_tokens=100)
            cand_out = candidate_mdl.generate(**inputs, max_new_tokens=100)
        
        base_text = tokenizer.decode(base_out[0], skip_special_tokens=True)
        cand_text = tokenizer.decode(cand_out[0], skip_special_tokens=True)
        
        emb_base = embedder.encode(base_text)
        emb_cand = embedder.encode(cand_text)
        sim = float((emb_base @ emb_cand) / (torch.norm(torch.tensor(emb_base)) * torch.norm(torch.tensor(emb_cand))))
        similarities.append(sim)
    
    accuracy_delta = sum(similarities) / len(similarities) - 1.0  # Delta from perfect (=baseline)
    
    passed = (perplexity_delta <= config.max_perplexity_delta and
              accuracy_delta >= config.max_accuracy_delta)
    
    return {
        "pass":              passed,
        "baseline_ppl":      round(baseline_ppl, 3),
        "candidate_ppl":     round(candidate_ppl, 3),
        "perplexity_delta":  round(perplexity_delta, 3),
        "accuracy_delta":    round(accuracy_delta, 4),
        "avg_similarity":    round(sum(similarities) / len(similarities), 4),
    }</code></pre>

<h3>Docker Compose: A/B Serving Setup</h3>
<pre><code class="language-yaml">version: "3.8"
services:
  vllm_stable:
    image: vllm/vllm-openai:latest
    command: ["--model", "/models/phi4-awq-stable", "--port", "8000", "--dtype", "half"]
    volumes: ["./models:/models"]
    deploy:
      resources:
        reservations:
          devices: [{driver: nvidia, capabilities: [gpu]}]
    environment: [VLLM_API_KEY=none]

  vllm_candidate:
    image: vllm/vllm-openai:latest
    command: ["--model", "/models/phi4-awq-candidate", "--port", "8001", "--dtype", "half"]
    volumes: ["./models:/models"]
    deploy:
      resources:
        reservations:
          devices: [{driver: nvidia, capabilities: [gpu]}]

  nginx:
    image: nginx:alpine
    ports: ["80:80"]
    volumes: ["./nginx.conf:/etc/nginx/nginx.conf"]
    # nginx.conf splits: 90% → vllm_stable:8000, 10% → vllm_candidate:8001

  edge_server:
    image: ghcr.io/ggerganov/llama.cpp:server
    command: ["-m", "/models/phi4-Q4_K_M.gguf", "--port", "8080", "-c", "2048", "-t", "4"]
    volumes: ["./models:/models"]
    # CPU-only: no GPU needed</code></pre>`,

  exercises: [
    {
      title: "Build the Complete Makefile Pipeline",
      description: "Create a Makefile that orchestrates the full SLM deployment pipeline with these targets: (1) make dataset — generates/downloads your domain dataset to data/train.jsonl, (2) make train — runs SFT fine-tuning with QLoRA, saves to models/sft/, (3) make gate-pretrain — runs quality gate on SFT model, exits 1 on failure, (4) make quantize-awq — runs AWQ quantization, saves to models/awq/, (5) make quantize-gguf — converts to GGUF Q4_K_M and Q8_0, (6) make gate-quantized — runs quality gates on all quantized formats, (7) make deploy-server — starts vLLM Docker container with the AWQ model, (8) make deploy-edge — starts llama.cpp Docker container with GGUF model, (9) make test-api — sends 5 test queries to both servers, (10) make rollback — reverts nginx config to 100% stable. Test the full pipeline from scratch to deployment.",
      hint: "In Make, use .PHONY for all targets. Chain gates with &&: make gate-pretrain && make quantize-awq. For the gate to exit 1: add set -e in the shell script, or check the exit code explicitly. The Docker run for vLLM: docker run -d --gpus all -v $(pwd)/models:/models -p 8000:8000 vllm/vllm-openai:latest --model /models/awq --served-model-name my-model. Test the API: curl http://localhost:8000/v1/models to verify the server is running."
    },
    {
      title: "Implement nginx A/B Traffic Split with Request Logging",
      description: "Configure nginx to route 90%/10% traffic between two vLLM instances. Write a Python middleware service that: (1) sits between nginx and the vLLM servers, (2) logs each request with: timestamp, user_id (from JWT), model_version (stable or candidate), response_time_ms, output_length, (3) provides a GET /ab-results endpoint that returns: requests per model, average latency per model, and a confidence interval on whether candidate is better. (4) Implement auto-promotion: if after 100 requests the candidate has average latency < stable latency × 1.1 AND average output_quality (cosine sim vs reference) > stable quality × 0.98, emit a log message 'CANDIDATE READY TO PROMOTE'. Test by simulating 200 requests.",
      hint: "The nginx split uses upstream weights: upstream backend { server vllm_stable:8000 weight=9; server vllm_candidate:8001 weight=1; }. For the confidence interval on win rate: use scipy.stats.binom_test(wins_candidate, total, p=0.5). If p_value < 0.05 and win_rate > 0.5 → candidate is statistically significantly better. For auto-promotion threshold: use a conservative 55% win rate to avoid false positives."
    }
  ],

  resources: [
    { title: "vLLM Docker Deployment Guide", url: "https://docs.vllm.ai/en/latest/serving/deploying_with_docker.html", type: "official" },
    { title: "llama.cpp Server Mode", url: "https://github.com/ggerganov/llama.cpp/blob/master/examples/server/README.md", type: "official" },
    { title: "A/B Testing for ML Models — Chip Huyen", url: "https://huyenchip.com/2022/01/02/real-time-machine-learning-challenges-and-solutions.html", type: "article" },
    { title: "nginx Weighted Load Balancing", url: "https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/", type: "official" },
    { title: "AutoAWQ GitHub", url: "https://github.com/casper-hansen/AutoAWQ", type: "tool" },
    { title: "Canary Deployments for ML — Google SRE Book", url: "https://sre.google/sre-book/release-engineering/", type: "book" },
    { title: "vLLM — PagedAttention Paper", url: "https://arxiv.org/abs/2309.06180", type: "article" },
    { title: "HuggingFace Text Generation Inference (TGI) Docs", url: "https://huggingface.co/docs/text-generation-inference/index", type: "official" },
    { title: "Speculative Decoding Paper (Leviathan et al.)", url: "https://arxiv.org/abs/2211.17192", type: "article" },
    { title: "ONNX Runtime — Edge Deployment Docs", url: "https://onnxruntime.ai/docs/tutorials/mobile/", type: "official" }
  ],

  quiz: [
    {
      question: "In an A/B test for model deployment, you observe 60% win rate for the candidate model after 50 requests. Should you promote the candidate immediately?",
      options: [
        "Yes — 60% win rate is above the 55% threshold, so the candidate should be promoted",
        "No — 50 requests is too small a sample to be statistically confident. A binomial test with n=50 at 60% win rate gives p≈0.10, which is above the 0.05 significance threshold. You need approximately 150 requests to detect a 60% win rate at 80% power",
        "Yes — in ML deployment, 60% win rate at any sample size indicates clear superiority",
        "No — you should never promote based on win rate alone; only latency metrics matter for deployment decisions"
      ],
      answer: 1,
      explanation: "Statistical significance is crucial in A/B testing. With n=50 and win_rate=0.60: binomial test gives p≈0.10 (not significant at α=0.05). This means there's a 10% chance of observing 60% wins purely by chance if both models are equally good. For a 60% true win rate at 80% statistical power with α=0.05, you need n≈130 samples. For a more conservative 55% win rate: n≈470 samples. Real production A/B tests typically run for minimum 24 hours (to control for time-of-day effects) and 200+ requests. Premature promotion based on small samples is a major failure mode in ML deployment — the candidate might simply be getting easier queries by chance."
    }
  ]
};
