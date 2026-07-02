// ═══════════════════════════════════════════════════════════════
// DAY 63 — Project: Production Prompt Pipeline
// Phase 5, Week 13 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 63, phase: 5, week: 13,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 26: Production Prompt Pipeline with LiteLLM + Guardrails",
  shortTitle: "Prompt Pipeline",
  description: "Build a production-grade prompt pipeline: LiteLLM unified gateway with fallback chains, Guardrails AI validation, prompt versioning with Git, rate limiting, and per-request cost tracking.",
  topics: ["litellm-gateway", "guardrails-ai", "prompt-versioning", "fallback-chains", "rate-limiting", "cost-tracking"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai", "llm"],

  project: {
    icon: "🧠",
    num: 26,
    title: "Production Prompt Pipeline",
    requirements: [
      "LiteLLM gateway routing across OpenAI, Anthropic, and a local Ollama model with priority-based fallback",
      "Guardrails AI validators: content safety, PII detection, output schema validation, hallucination detection",
      "Prompt template registry with Git-backed versioning and A/B testing support",
      "Per-user rate limiting (token budget per minute) with Redis-backed counters",
      "Cost tracking dashboard: real-time spend per user, per model, per prompt template",
      "Full observability: trace every request with Langfuse including prompt, response, tokens, latency, cost"
    ],
    deliverables: [
      "A FastAPI service exposing a /complete endpoint with auth, rate limiting, and cost tracking",
      "A CLI tool to register/update prompt templates and tag releases (v1.0, v1.1)",
      "An A/B test runner that splits traffic between two prompt template versions and reports statistical significance",
      "A Langfuse dashboard showing: requests/minute, cost/hour, top users by spend, error rate by provider",
      "A comprehensive test suite: unit tests for validators, integration tests for fallback chain, load test for rate limiting"
    ],
    steps: [
      "Install: pip install litellm guardrails-ai langfuse redis fastapi python-jose pydantic tiktoken pytest locust",
      "Configure LiteLLM with model list: gpt-4o-mini (primary), claude-3-haiku (fallback-1), ollama/llama3 (fallback-2, local)",
      "Build the FastAPI /complete endpoint with JWT auth middleware extracting user_id from the token",
      "Implement Redis-based token bucket rate limiter: 100K tokens/hour per user, respond 429 when exceeded",
      "Integrate Guardrails AI: SafeMessagingPolicy for content safety, PIIFilter for detecting names/emails/SSNs in output",
      "Build the prompt template registry: YAML files in a prompts/ directory, versioned with git tags",
      "Implement A/B test router: hash(user_id + experiment_id) % 100 < split_pct → variant A, else variant B",
      "Add Langfuse tracing: wrap every LiteLLM call with langfuse.trace(), logging prompt/response/tokens/cost",
      "Build the cost tracking DB: SQLite table (user_id, template_id, model, timestamp, input_tokens, output_tokens, cost_usd)",
      "Write tests: pytest for unit tests, locust for load testing the rate limiter at 100 concurrent users"
    ]
  },

  theory: `<h3>Why Production Prompt Pipelines Require Engineering Rigour</h3>
<p>A prompt engineering prototype running in a Jupyter notebook differs from a production prompt pipeline in the same way a script differs from a production API. Production LLM systems must handle: provider outages (fallback routing), rogue users exhausting your API budget (rate limiting), unsafe or PII-leaking outputs (guardrails), inability to reproduce bugs (prompt versioning), and invisibility into what's happening (observability). This project builds all of these.</p>

<h3>LiteLLM Router Configuration</h3>
<pre><code class="language-python">from litellm import Router

# Priority-based fallback router
router = Router(
    model_list=[
        # Primary: fast and cheap
        {
            "model_name": "primary",
            "litellm_params": {
                "model": "gpt-4o-mini",
                "api_key": "sk-...",
            },
            "model_info": {"id": "openai-gpt4o-mini"}
        },
        # Fallback 1: Anthropic
        {
            "model_name": "primary",  # Same model_name = automatic fallback
            "litellm_params": {
                "model": "claude-3-haiku-20240307",
                "api_key": "sk-ant-...",
            },
            "model_info": {"id": "anthropic-haiku"}
        },
        # Fallback 2: local Ollama (no API cost)
        {
            "model_name": "primary",
            "litellm_params": {
                "model": "ollama/llama3",
                "api_base": "http://localhost:11434",
            },
            "model_info": {"id": "local-llama3"}
        }
    ],
    fallbacks=[{"primary": ["primary"]}],   # Try all "primary" models in order
    allowed_fails=2,                         # Switch provider after 2 consecutive failures
    retry_after=60,                          # Re-enable failed provider after 60 seconds
)

response = router.completion(
    model="primary",
    messages=[{"role": "user", "content": "Hello!"}]
)
print(response.choices[0].message.content)
print(f"Used model: {response.model}")   # Shows which provider actually handled it</code></pre>

<h3>Guardrails AI Integration</h3>
<pre><code class="language-python">from guardrails import Guard
from guardrails.hub import ToxicLanguage, DetectPII, ValidJson

# Build a guard with multiple validators
guard = Guard().use_many(
    ToxicLanguage(threshold=0.5, validation_method="sentence", on_fail="fix"),
    DetectPII(pii_entities=["EMAIL_ADDRESS", "PHONE_NUMBER", "SSN"], on_fail="fix"),
)

def safe_complete(prompt: str, user_id: str) -> dict:
    """Make a completion with guardrails validation applied to the output."""
    raw_response = router.completion(
        model="primary",
        messages=[{"role": "user", "content": prompt}]
    )
    raw_text = raw_response.choices[0].message.content
    
    # Validate and fix the response
    validated = guard.validate(raw_text)
    
    return {
        "content":    validated.validated_output,
        "raw_content": raw_text,
        "was_fixed":  validated.validated_output != raw_text,
        "model_used": raw_response.model,
    }</code></pre>

<h3>Redis Rate Limiter (Token Bucket Algorithm)</h3>
<pre><code class="language-python">import redis
import time
import tiktoken

r = redis.Redis(host="localhost", port=6379, decode_responses=True)
enc = tiktoken.get_encoding("cl100k_base")

class TokenBucketRateLimiter:
    """
    Token bucket rate limiter using Redis atomic operations.
    Allows bursting up to max_tokens, refills at refill_rate tokens/second.
    """
    def __init__(self, max_tokens: int = 100_000, refill_rate: int = 28):
        # 100K tokens/hour ≈ 28 tokens/second
        self.max_tokens = max_tokens
        self.refill_rate = refill_rate   # tokens per second

    def check_and_consume(self, user_id: str, requested_tokens: int) -> tuple[bool, int]:
        """
        Returns (allowed: bool, remaining_tokens: int).
        Uses Lua script for atomicity — no race conditions.
        """
        lua_script = """
        local key = KEYS[1]
        local max_tokens = tonumber(ARGV[1])
        local refill_rate = tonumber(ARGV[2])
        local requested = tonumber(ARGV[3])
        local now = tonumber(ARGV[4])
        
        local data = redis.call('HMGET', key, 'tokens', 'last_refill')
        local tokens = tonumber(data[1]) or max_tokens
        local last_refill = tonumber(data[2]) or now
        
        -- Refill tokens based on elapsed time
        local elapsed = now - last_refill
        tokens = math.min(max_tokens, tokens + elapsed * refill_rate)
        
        if tokens >= requested then
            tokens = tokens - requested
            redis.call('HMSET', key, 'tokens', tokens, 'last_refill', now)
            redis.call('EXPIRE', key, 3600)
            return {1, math.floor(tokens)}
        else
            redis.call('HMSET', key, 'tokens', tokens, 'last_refill', now)
            return {0, math.floor(tokens)}
        end
        """
        result = r.eval(lua_script, 1, f"ratelimit:{user_id}",
                        self.max_tokens, self.refill_rate, requested_tokens, time.time())
        return bool(result[0]), int(result[1])

rate_limiter = TokenBucketRateLimiter()

def rate_limited_complete(user_id: str, prompt: str) -> dict:
    prompt_tokens = len(enc.encode(prompt))
    estimated_output = 500   # Conservative estimate
    total_estimated = prompt_tokens + estimated_output
    
    allowed, remaining = rate_limiter.check_and_consume(user_id, total_estimated)
    if not allowed:
        raise Exception(f"Rate limit exceeded. {remaining} tokens remaining. Try again later.")
    
    return safe_complete(prompt, user_id)</code></pre>`,

  exercises: [
    {
      title: "Implement the Full FastAPI /complete Endpoint",
      description: "Build the complete FastAPI service with all components integrated: JWT authentication middleware (use python-jose), LiteLLM router with 3 providers, Guardrails AI validators, Redis rate limiting, Langfuse tracing, and SQLite cost logging. The /complete endpoint accepts: {prompt: str, template_id: str | None, max_tokens: int}. It should: (1) authenticate the request, (2) look up the prompt template if template_id provided, (3) check rate limit, (4) make the LLM call with fallback, (5) validate output with Guardrails, (6) log to Langfuse and SQLite, (7) return {content, model_used, input_tokens, output_tokens, cost_usd, was_sanitized}.",
      hint: "Use FastAPI's Depends() for the auth middleware. The JWT payload should contain {user_id, tier} where tier determines the token budget. Use langfuse.trace(name='complete', input={'prompt': prompt, 'template_id': template_id}) as a context manager — everything inside automatically gets the trace_id. For the SQLite cost log, use aiosqlite for async DB access."
    },
    {
      title: "Build the Prompt Template Registry with A/B Testing",
      description: "Create a YAML-based prompt template registry in a prompts/ directory. Each template file (e.g. prompts/customer-support/v1.0.yaml) contains: name, version, system_prompt, user_prompt_template (with {variable} placeholders), model_preference, and metadata. Build a CLI (using Click) with commands: register (adds new version), list (shows all templates with versions), diff (shows changes between versions), activate (marks a version as production). Implement A/B testing: register two versions of a template, configure a 50/50 split, route 100 test requests through the split, and report which version has higher user satisfaction score (simulate with a score 1-5 appended to each response).",
      hint: "Store the registry index in prompts/registry.json. For version diffing, use the diff library (pip install diff-match-patch). For A/B routing: hash(user_id + template_name) % 100 gives a stable, per-user, per-template assignment (same user always gets same variant). Track outcomes in the SQLite DB with columns: experiment_id, user_id, variant, timestamp, outcome_score."
    }
  ],

  resources: [
    { title: "LiteLLM Router Documentation", url: "https://docs.litellm.ai/docs/routing", type: "official" },
    { title: "Guardrails AI Documentation", url: "https://docs.guardrailsai.com/", type: "official" },
    { title: "Langfuse Python SDK", url: "https://langfuse.com/docs/sdk/python", type: "official" },
    { title: "Redis Token Bucket Pattern", url: "https://redis.io/glossary/rate-limiting/", type: "article" },
    { title: "Promptfoo — Prompt Testing Framework", url: "https://www.promptfoo.dev/docs/", type: "tool" },
    { title: "FastAPI Security — OAuth2 + JWT", url: "https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/", type: "official" },
    { title: "Guardrails AI — GitHub Repository & Hub", url: "https://github.com/guardrails-ai/guardrails", type: "tool" },
    { title: "LiteLLM Fallbacks & Retries Documentation", url: "https://docs.litellm.ai/docs/routing#fallbacks", type: "official" },
    { title: "NeMo Guardrails — NVIDIA", url: "https://github.com/NVIDIA/NeMo-Guardrails", type: "tool" },
    { title: "LiteLLM Cost Tracking Documentation", url: "https://docs.litellm.ai/docs/proxy/cost_tracking", type: "official" }
  ],

  quiz: [
    {
      question: "In LiteLLM's router, what does it mean when multiple models share the same 'model_name' string?",
      options: [
        "They will all receive every request in parallel and the fastest response wins",
        "LiteLLM treats them as a fallback group — it tries the first one, and if it fails, automatically tries the next one with the same model_name",
        "They share a single API key and rate limit pool",
        "LiteLLM will load-balance requests equally across all models with the same name"
      ],
      answer: 1,
      explanation: "When multiple model configurations share the same model_name in LiteLLM's Router, they form a fallback group. LiteLLM tries the first defined model, and if it encounters an error (rate limit, outage, timeout), it automatically retries with the next model in the group. This is how you implement provider fallback: name all three configs 'primary' and LiteLLM will automatically cascade from OpenAI → Anthropic → local Ollama on failure. The allowed_fails parameter controls how many consecutive failures trigger a provider switch, and retry_after controls the cooldown before re-enabling a failed provider."
    },
    {
      question: "Why is a Lua script preferred over Python code for the Redis rate limiter implementation?",
      options: [
        "Lua scripts run faster than Python on the Redis server hardware",
        "Lua scripts execute atomically on the Redis server — the read, compute, and write operations happen as a single indivisible transaction with no race conditions between concurrent requests from different users",
        "Redis does not support Python for server-side scripting",
        "Lua scripts can store more data in Redis than Python redis client commands"
      ],
      answer: 1,
      explanation: "The token bucket algorithm requires: (1) read current token count, (2) compute refill, (3) check if tokens are available, (4) subtract requested tokens, (5) write updated count. Without atomicity, two concurrent requests for the same user_id can both read the same token count, both believe they have enough tokens, and both succeed — effectively bypassing the rate limit. Redis Lua scripts solve this: the entire script executes as a single atomic operation on the Redis server. No other command can execute between steps 1-5. This is the correct way to implement rate limiters, distributed locks, and any read-modify-write operation in Redis."
    }
  ]
};
