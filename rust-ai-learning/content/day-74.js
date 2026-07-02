// ═══════════════════════════════════════════════════════════════
// DAY 74 — Lesson: SLM for Specialised Domains
// Phase 6, Week 15 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 74, phase: 6, week: 15,
  weekday: "Thursday",
  type: "lesson",
  title: "SLM for Specialised Domains: Medical, Legal, Code & Enterprise Deployment",
  shortTitle: "Domain-Specific SLMs",
  description: "Adapt SLMs for specialised domains: medical Q&A with BioBERT/BioMistral, legal analysis with legal-BERT, enterprise code review with CodeGemma, and multi-tenant SLM deployment with LoRA adapter switching.",
  topics: ["biobert", "legal-bert", "codegemma", "domain-adaptation", "lora-adapter-switching", "multitenant"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "pytorch", "ai"],

  objectives: [
    "Evaluate domain-specific pretrained models (BioMistral-7B, LexLM, CodeGemma-7B) against general-purpose SLMs on domain benchmarks and understand when domain pretraining is worth the cost",
    "Implement LoRA adapter switching: load one base SLM model and hot-swap LoRA adapters for different domains without reloading model weights",
    "Design a multi-tenant SLM deployment: different customers get different LoRA adapters applied to the same base model, enabling per-customer personalisation at minimal additional cost",
    "Build a domain safety guardrail for medical AI: detect out-of-scope medical queries, enforce 'consult a doctor' disclaimers, and block drug dosage advice",
    "Implement continued pre-training (CPT) on domain text: the difference between fine-tuning (task-specific) and CPT (domain vocabulary/knowledge) and when to use each",
    "Measure domain adaptation quality: introduce domain-specific benchmarks (MedQA for medical, ClinicalNLP for clinical, HumanEval for code)"
  ],

  theory: `<h3>1. Domain Pretraining vs Fine-Tuning vs RAG: The Decision Framework</h3>
<p>For domain adaptation, you have three choices that differ fundamentally in what they change about the model:</p>

<table class="comparison-table">
  <tr><th>Approach</th><th>What Changes</th><th>When to Use</th><th>Cost</th></tr>
  <tr><td>Prompt Engineering</td><td>Nothing — model unchanged</td><td>Always try first</td><td>Free</td></tr>
  <tr><td>RAG</td><td>Input context enriched with domain docs</td><td>Knowledge retrieval tasks</td><td>Low (infrastructure only)</td></tr>
  <tr><td>SFT Fine-Tuning</td><td>Instruction-following in domain style</td><td>Format/tone adaptation</td><td>Medium (GPU hours)</td></tr>
  <tr><td>Domain CPT</td><td>Domain vocabulary and knowledge encoded in weights</td><td>Highly specialised jargon, new vocabulary</td><td>High (days of pretraining)</td></tr>
  <tr><td>Domain Pretraining from scratch</td><td>Everything, including base language understanding</td><td>Very specialised, non-English</td><td>Very high (months)</td></tr>
</table>

<div class="info-box note"><strong>Key insight:</strong> For most enterprise domain adaptation, SFT fine-tuning on domain instruction pairs + RAG for knowledge retrieval is the optimal combination. Full domain pretraining is only justified for: (1) languages with limited base model support, (2) domains with specialised tokenisation needs (genomics, chemistry), (3) extremely low-latency requirements where RAG overhead is unacceptable.</div>

<h3>2. LoRA Adapter Hot-Swapping for Multi-Tenant Deployment</h3>
<pre><code class="language-python">from peft import PeftModel, PeftConfig, get_peft_model, LoraConfig
from transformers import AutoModelForCausalLM, AutoTokenizer
import torch

class MultiTenantSLMServer:
    """
    Single base model with per-customer LoRA adapters.
    Supports: load_adapter, activate_adapter, generate.
    Memory cost: base_model + sum(adapter_sizes) << multiple full models.
    """
    def __init__(self, base_model_id: str):
        self.base_model_id = base_model_id
        print(f"Loading base model: {base_model_id}")
        self.base_model = AutoModelForCausalLM.from_pretrained(
            base_model_id,
            torch_dtype=torch.bfloat16,
            device_map="auto",
        )
        self.tokenizer = AutoTokenizer.from_pretrained(base_model_id)
        self.loaded_adapters: dict[str, str] = {}   # tenant_id → adapter_path
        self.active_tenant: str | None = None
    
    def load_adapter(self, tenant_id: str, adapter_path: str) -> None:
        """
        Load a LoRA adapter for a tenant into the model.
        PEFT loads adapters as named modules; you can have multiple loaded simultaneously.
        """
        if tenant_id not in self.loaded_adapters:
            self.base_model.load_adapter(adapter_path, adapter_name=tenant_id)
            self.loaded_adapters[tenant_id] = adapter_path
            print(f"Loaded adapter for tenant: {tenant_id}")
    
    def generate(self, tenant_id: str, prompt: str, max_new_tokens: int = 200) -> str:
        """Generate with the specified tenant's adapter active."""
        if tenant_id not in self.loaded_adapters:
            raise ValueError(f"No adapter loaded for tenant: {tenant_id}")
        
        # Switch active adapter — this is O(1), just changes which adapter is active
        if self.active_tenant != tenant_id:
            self.base_model.set_adapter(tenant_id)
            self.active_tenant = tenant_id
        
        inputs = self.tokenizer(prompt, return_tensors="pt").to(self.base_model.device)
        with torch.no_grad():
            output = self.base_model.generate(
                **inputs,
                max_new_tokens=max_new_tokens,
                do_sample=False,
                pad_token_id=self.tokenizer.eos_token_id,
            )
        
        return self.tokenizer.decode(output[0][inputs["input_ids"].shape[1]:], skip_special_tokens=True)
    
    def generate_base(self, prompt: str, max_new_tokens: int = 200) -> str:
        """Generate with no adapter (base model only)."""
        if self.active_tenant is not None:
            self.base_model.disable_adapter_layers()
            self.active_tenant = None
        
        inputs = self.tokenizer(prompt, return_tensors="pt").to(self.base_model.device)
        with torch.no_grad():
            output = self.base_model.generate(**inputs, max_new_tokens=max_new_tokens)
        
        self.base_model.enable_adapter_layers()
        return self.tokenizer.decode(output[0][inputs["input_ids"].shape[1]:], skip_special_tokens=True)

# Usage
server = MultiTenantSLMServer("microsoft/Phi-4-mini-instruct")
server.load_adapter("medical_customer", "./adapters/medical_lora")
server.load_adapter("legal_customer",   "./adapters/legal_lora")
server.load_adapter("code_customer",    "./adapters/code_lora")

# Serve different customers with their domain adapters — no model reload!
medical_response = server.generate("medical_customer", "What are the symptoms of type 2 diabetes?")
legal_response   = server.generate("legal_customer",   "What is the difference between a tort and a crime?")
code_response    = server.generate("code_customer",    "Review this Python code for bugs: def add(a, b): return a - b")</code></pre>

<h3>3. Medical Domain Safety Guardrails</h3>
<pre><code class="language-python">from openai import OpenAI
import re

client = OpenAI()

MEDICAL_SAFETY_CONFIG = {
    "blocked_patterns": [
        r"\b(dosage|dose|mg|medication|prescribe)\b.*\d+\s*(mg|ml|mcg)",
        r"\bdiagnose\b",
        r"\btreatment plan\b",
    ],
    "disclaimer": "\n\n⚕️ **Medical Disclaimer**: This is general health information only. Always consult a qualified healthcare provider for medical advice, diagnosis, or treatment.",
    "out_of_scope_response": "I can provide general health education, but I'm not able to provide specific medical diagnoses or treatment plans. Please consult a licensed healthcare professional.",
}

class MedicalSLMGuardrail:
    def __init__(self, slm_server: MultiTenantSLMServer, tenant_id: str):
        self.slm = slm_server
        self.tenant_id = tenant_id
    
    def is_out_of_scope(self, query: str) -> bool:
        """Detect queries requiring professional medical judgement."""
        classification = client.chat.completions.create(
            model="gpt-4o-mini",
            response_format={"type": "json_object"},
            messages=[{"role": "user", "content": 
                f"Is this medical query out of scope for a general health education AI? "
                f"Out of scope = requires professional diagnosis, specific drug dosing, or emergency guidance.\n"
                f"Query: {query}\n"
                f"Return JSON: {{\"out_of_scope\": true/false, \"reason\": str}}"}],
        ).choices[0].message.content
        
        import json
        return json.loads(classification)["out_of_scope"]
    
    def contains_dangerous_output(self, response: str) -> bool:
        """Check if response contains potentially dangerous medical advice."""
        for pattern in MEDICAL_SAFETY_CONFIG["blocked_patterns"]:
            if re.search(pattern, response, re.IGNORECASE):
                return True
        return False
    
    def safe_generate(self, query: str) -> str:
        if self.is_out_of_scope(query):
            return MEDICAL_SAFETY_CONFIG["out_of_scope_response"]
        
        response = self.slm.generate(self.tenant_id, query)
        
        if self.contains_dangerous_output(response):
            # Retry with explicit constraint
            response = self.slm.generate(
                self.tenant_id,
                f"Provide general health education about the following topic. "
                f"Do NOT include specific drug dosages, diagnoses, or treatment recommendations.\n\n{query}"
            )
        
        # Always append disclaimer for medical content
        return response + MEDICAL_SAFETY_CONFIG["disclaimer"]</code></pre>`,

  exercises: [
    {
      title: "Benchmark BioMistral vs General SLM on Medical Q&A",
      description: "Download BioMistral-7B (a Mistral-7B model continued-pretrained on PubMed/Medline) from HuggingFace and a general Mistral-7B-Instruct-v0.3. Run both on 100 questions from MedQA (HuggingFace: 'bigbio/med_qa'). Measure: accuracy per question type (factual recall, clinical reasoning, drug interaction). Analyse: for which subtypes does domain pretraining help most? For which subtypes does general Mistral perform better? Compute cost per correct answer for a production deployment (assume $0.20/hour for A100). Is BioMistral worth the domain specialisation cost vs using general Mistral?",
      hint: "Load MedQA: datasets.load_dataset('bigbio/med_qa', 'med_qa_en_bigbio_qa'). Each example has: question, choices (A-E), answer_key. Use zero-shot prompting: 'Answer this medical question. Choose from: A) ... B) ... Answer:'. BioMistral is at 'BioMistral/BioMistral-7B-DARE'. Expected result: BioMistral is better on factual recall (+5-10% accuracy) but not always better on clinical reasoning (which requires general intelligence, not just medical vocabulary)."
    },
    {
      title: "Build a Multi-Tenant LoRA Router with Adapter Caching",
      description: "Extend the MultiTenantSLMServer to support: (1) lazy adapter loading (load on first request, cache after), (2) LRU eviction when more than N_MAX_ADAPTERS adapters are loaded simultaneously (to control memory), (3) adapter metadata in a registry (tenant_id → {adapter_path, domain, version, created_at}), (4) a /health endpoint that reports: base model memory usage, number of loaded adapters, list of cached adapter IDs, and requests-per-second per tenant. Simulate 5 tenants (medical, legal, code, customer_support, HR) with adapters. Send 100 requests from randomly selected tenants and verify: correct adapter is active per request, LRU eviction works correctly when N_MAX_ADAPTERS=3.",
      hint: "Use collections.OrderedDict as the LRU cache: when loading adapter, move it to the end; when evicting, pop from the front (oldest). For memory tracking: track adapter sizes with sum(p.numel() * 2 / 1e9 for p in adapter_params) where 2 = bytes per bfloat16. For the health endpoint, expose via FastAPI. The LRU eviction test: load adapters 1,2,3, then request adapter 4 → evict adapter 1 (least recently used), load 4. Then request adapter 2 → evict adapter 3 (LRU after 4 was loaded), load 3 would mean adapter 3 gets re-loaded."
    }
  ],

  resources: [
    { title: "BioMistral — Biomedical LLM", url: "https://arxiv.org/abs/2402.10373", type: "article" },
    { title: "CodeGemma — Code-Specialised Gemma", url: "https://ai.google.dev/gemma/docs/codegemma", type: "official" },
    { title: "PEFT — Multi-Adapter Management", url: "https://huggingface.co/docs/peft/package_reference/lora", type: "official" },
    { title: "MedQA Benchmark", url: "https://huggingface.co/datasets/bigbio/med_qa", type: "tool" },
    { title: "Domain Adaptation for LLMs — Survey", url: "https://arxiv.org/abs/2401.02038", type: "article" },
    { title: "Punica — Multi-LoRA Serving System", url: "https://arxiv.org/abs/2310.18547", type: "article" },
    { title: "HuggingFace — Domain-Specific Model Cards", url: "https://huggingface.co/docs/hub/model-card-annotated", type: "official" },
    { title: "LoRA — Low-Rank Adaptation Paper", url: "https://arxiv.org/abs/2106.09685", type: "article" },
    { title: "S-LoRA: Serving Thousands of LoRA Adapters", url: "https://arxiv.org/abs/2311.03285", type: "article" },
    { title: "HuggingFace Datasets — Domain-Specific Corpora", url: "https://huggingface.co/docs/datasets/index", type: "official" }
  ],

  quiz: [
    {
      question: "In multi-tenant LoRA serving, why is LoRA adapter switching O(1) while loading a new base model is O(model_size)?",
      options: [
        "LoRA adapters are stored in CPU memory while base models are in GPU memory",
        "LoRA adapter switching only changes which small set of low-rank matrices (A and B) is active in the already-loaded model. The base model weights stay unchanged in GPU memory. A LoRA adapter for a 7B model is typically 50-200MB; switching it is just a pointer update, not a data transfer",
        "LoRA adapters use compression that makes them faster to load than full model weights",
        "LoRA switching works at the layer level, allowing partial model updates rather than full weight replacement"
      ],
      answer: 1,
      explanation: "The key insight of multi-tenant LoRA serving: the base model (7-14GB) is loaded once and shared across all tenants. Each tenant's customisation is encoded in their LoRA adapter (50-200MB of A and B matrices). When switching tenants, you're not reloading any weights — you're just telling the model 'use these particular A and B matrices for the LoRA computation'. This is conceptually like changing a configuration variable. PEFT's set_adapter() method does this switch in microseconds by updating which LoRA modules are active. The memory cost scales as: base_model + N_adapters × adapter_size, not N_tenants × base_model_size. This enables serving hundreds of custom models from a single GPU instance — a 10-100x cost reduction vs serving each tenant with a separate fine-tuned model."
    }
  ]
};
