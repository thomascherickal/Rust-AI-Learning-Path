// ═══════════════════════════════════════════════════════════════
// DAY 61 — Lesson: LLM Engineering Foundations
// Phase 5, Week 13 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 61, phase: 5, week: 13,
  weekday: "Tuesday",
  type: "lesson",
  title: "LLM Engineering Foundations: Architecture, Tokenomics & API Design",
  shortTitle: "LLM Foundations",
  description: "Master LLM Engineering fundamentals: how large models differ architecturally from SLMs, tokenomics and cost modeling, context window management, and unified API design across OpenAI, Anthropic, and Gemini.",
  topics: ["llm-architecture", "tokenomics", "context-windows", "openai-api", "anthropic-api", "gemini-api", "api-design"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["python", "ai", "llm"],

  objectives: [
    "Explain how LLMs differ architecturally from SLMs in parameter count, training compute, context length, and emergent capability thresholds — and why these differences matter for engineering decisions",
    "Calculate the true cost of an LLM API call using input tokens, output tokens, and caching discounts for OpenAI, Anthropic, and Gemini pricing models",
    "Implement a unified LLM client abstraction that normalises the OpenAI, Anthropic, and Gemini APIs behind a single interface, with automatic fallback across providers",
    "Apply context window management strategies: sliding window truncation, priority-based trimming, and hierarchical summarisation to handle conversations longer than the model's context limit",
    "Build a token budget tracker that estimates cost before a call, enforces per-user spending limits, and logs actual spend per request for cost allocation",
    "Identify the three regimes of LLM capability — instruction following, reasoning, and agentic execution — and explain which model families excel in each"
  ],

  theory: `<h3>1. LLMs vs SLMs: What the Size Gap Actually Means</h3>
<p>A Small Language Model (SLM) like Phi-4-mini at 3.8B parameters and a Large Language Model like GPT-4 at an estimated 1.8T parameters are running the same core transformer architecture — self-attention, feed-forward layers, layer normalisation, residual connections. The difference is not qualitative architecture but <em>scale</em>: parameter count, training compute (FLOPs), and training data volume. The engineering implications are profound.</p>

<table class="comparison-table">
  <tr><th>Dimension</th><th>SLM (3B–14B)</th><th>LLM (70B–1T+)</th></tr>
  <tr><td>Hosting</td><td>Single GPU, local, edge</td><td>Multi-GPU cluster, API only</td></tr>
  <tr><td>Latency (P50)</td><td>50–200ms TTFT</td><td>200ms–2s TTFT (API)</td></tr>
  <tr><td>Cost (1M tokens)</td><td>$0.01–$0.15 (self-hosted)</td><td>$0.50–$15.00 (API)</td></tr>
  <tr><td>Context window</td><td>4K–128K tokens</td><td>32K–1M+ tokens</td></tr>
  <tr><td>Reasoning quality</td><td>Good for structured tasks</td><td>Strong multi-step reasoning</td></tr>
  <tr><td>Instruction following</td><td>Solid for common patterns</td><td>Excellent, handles nuance</td></tr>
  <tr><td>Data privacy</td><td>Can run fully on-premises</td><td>Data leaves your network (API)</td></tr>
</table>

<div class="info-box note"><strong>The capability threshold:</strong> Many capabilities emerge only above certain parameter scales — they are absent in smaller models and present in larger ones, not just weaker. Examples: reliable instruction following emerges around 7B; complex multi-step reasoning around 70B; self-correction and theory of mind around 100B+. This is why SLMs and LLMs serve genuinely different use cases rather than being points on a single continuum.</div>

<h3>2. Tokenomics: The Economics of LLM Calls</h3>
<p>All LLM API providers charge per token. Understanding tokenomics is fundamental to building cost-efficient systems. A token is approximately 4 characters or 0.75 words in English. The formula is: <strong>Total Cost = (Input Tokens × Input Price) + (Output Tokens × Output Price)</strong>.</p>

<pre><code class="language-python">import tiktoken
from anthropic import Anthropic
from openai import OpenAI

# ── Counting tokens BEFORE making the API call ──────────────────────────
# Never count words — always count tokens
def count_tokens_openai(text: str, model: str = "gpt-4o") -> int:
    """Count tokens for OpenAI models using tiktoken."""
    enc = tiktoken.encoding_for_model(model)
    return len(enc.encode(text))

def estimate_cost_openai(prompt: str, max_output_tokens: int = 500) -> dict:
    """Estimate the cost of an OpenAI GPT-4o call before making it."""
    input_tokens = count_tokens_openai(prompt)
    
    # GPT-4o pricing (as of 2025): $2.50/1M input, $10.00/1M output
    # Cached input tokens: $1.25/1M (50% discount for cache hits)
    input_cost  = (input_tokens / 1_000_000) * 2.50
    output_cost = (max_output_tokens / 1_000_000) * 10.00
    
    return {
        "input_tokens":    input_tokens,
        "max_output_tokens": max_output_tokens,
        "estimated_input_cost":  f"\${input_cost:.6f}",
        "estimated_output_cost": f"\${output_cost:.6f}",
        "estimated_total":       f"\${input_cost + output_cost:.6f}",
    }

# Pricing map across providers (per 1M tokens, as of mid-2025)
PRICING = {
    "gpt-4o":              {"input": 2.50,  "output": 10.00, "cache_input": 1.25},
    "gpt-4o-mini":         {"input": 0.15,  "output": 0.60,  "cache_input": 0.075},
    "claude-3-5-sonnet":   {"input": 3.00,  "output": 15.00, "cache_input": 0.30},
    "claude-3-haiku":      {"input": 0.25,  "output": 1.25,  "cache_input": 0.03},
    "gemini-1.5-pro":      {"input": 1.25,  "output": 5.00,  "cache_input": 0.3125},
    "gemini-1.5-flash":    {"input": 0.075, "output": 0.30,  "cache_input": 0.01875},
}

def compare_providers(prompt: str, expected_output_tokens: int = 300) -> None:
    """Compare estimated costs across providers for the same prompt."""
    input_tokens = count_tokens_openai(prompt)   # Approximate — tiktoken ≈ other tokenisers
    print(f"Input tokens (approx): {input_tokens}")
    print(f"{'Provider':<30} {'Input $':>10} {'Output $':>10} {'Total $':>10}")
    print("-" * 65)
    for model, prices in PRICING.items():
        inp = (input_tokens / 1e6) * prices["input"]
        out = (expected_output_tokens / 1e6) * prices["output"]
        print(f"{model:<30} {inp:>10.6f} {out:>10.6f} {inp + out:>10.6f}")

compare_providers("Explain quantum entanglement in 3 sentences.")
# gpt-4o-mini and gemini-1.5-flash are 15-30x cheaper than gpt-4o / claude-3-5-sonnet
# Choose model by capability requirement, not habit</code></pre>

<h3>3. Unified LLM Client: Abstracting Provider Differences</h3>
<p>Each LLM provider has a slightly different API surface: OpenAI uses <code>messages=[{"role": "user", "content": "..."}]</code>, Anthropic separates the system prompt as a top-level parameter, Gemini uses <code>parts</code>. Building a unified abstraction means your application code is provider-agnostic — you can switch providers, add fallbacks, or run A/B tests without touching business logic.</p>

<pre><code class="language-python">from dataclasses import dataclass
from typing import Optional
import openai
import anthropic
import google.generativeai as genai

@dataclass
class LLMResponse:
    content:       str
    model:         str
    provider:      str
    input_tokens:  int
    output_tokens: int
    cost_usd:      float

class UnifiedLLMClient:
    """
    Provider-agnostic LLM client with automatic fallback.
    Usage:
        client = UnifiedLLMClient(primary="gpt-4o", fallbacks=["claude-3-5-sonnet", "gemini-1.5-pro"])
        response = await client.complete(system="You are a helpful assistant.", user="Hello!")
    """
    def __init__(self, primary: str, fallbacks: list[str] | None = None):
        self.primary   = primary
        self.fallbacks = fallbacks or []
        self._openai   = openai.OpenAI()
        self._anthropic = anthropic.Anthropic()
        genai.configure(api_key="YOUR_GEMINI_KEY")

    def _openai_call(self, model: str, system: str, user: str, max_tokens: int) -> LLMResponse:
        resp = self._openai.chat.completions.create(
            model=model,
            messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
            max_tokens=max_tokens,
        )
        msg   = resp.choices[0].message.content
        usage = resp.usage
        prices = PRICING.get(model, {"input": 0, "output": 0})
        cost = (usage.prompt_tokens / 1e6) * prices["input"] + (usage.completion_tokens / 1e6) * prices["output"]
        return LLMResponse(msg, model, "openai", usage.prompt_tokens, usage.completion_tokens, cost)

    def _anthropic_call(self, model: str, system: str, user: str, max_tokens: int) -> LLMResponse:
        resp = self._anthropic.messages.create(
            model=model,
            system=system,
            messages=[{"role": "user", "content": user}],
            max_tokens=max_tokens,
        )
        msg   = resp.content[0].text
        usage = resp.usage
        prices = PRICING.get(model, {"input": 0, "output": 0})
        cost = (usage.input_tokens / 1e6) * prices["input"] + (usage.output_tokens / 1e6) * prices["output"]
        return LLMResponse(msg, model, "anthropic", usage.input_tokens, usage.output_tokens, cost)

    def complete(self, system: str, user: str, max_tokens: int = 500) -> LLMResponse:
        """Try primary model; fall back to alternatives on failure."""
        models_to_try = [self.primary] + self.fallbacks
        last_error = None
        for model in models_to_try:
            try:
                if any(x in model for x in ["gpt", "o1", "o3"]):
                    return self._openai_call(model, system, user, max_tokens)
                elif "claude" in model:
                    return self._anthropic_call(model, system, user, max_tokens)
                else:
                    raise ValueError(f"Unknown model: {model}")
            except Exception as e:
                print(f"[WARN] {model} failed: {e}. Trying next provider.")
                last_error = e
        raise RuntimeError(f"All providers failed. Last error: {last_error}")

# Usage
client = UnifiedLLMClient(primary="gpt-4o-mini", fallbacks=["claude-3-haiku", "gemini-1.5-flash"])
response = client.complete(
    system="You are a Rust expert. Give concise, accurate answers.",
    user="What is the difference between Box<T> and Rc<T> in Rust?",
)
print(f"[{response.provider}/{response.model}] Cost: \${response.cost_usd:.6f}")
print(response.content)</code></pre>

<h3>4. Context Window Management</h3>
<p>Every LLM has a maximum context length (in tokens) beyond which it cannot accept input. For long conversations, documents, or agentic workflows that accumulate history, you must actively manage what goes into the context window. Three complementary strategies:</p>

<pre><code class="language-python">from collections import deque

class ContextWindowManager:
    """Manages conversation history within a token budget."""
    def __init__(self, max_tokens: int = 4000, model: str = "gpt-4o"):
        self.max_tokens  = max_tokens
        self.model       = model
        self.messages: deque = deque()   # (role, content, token_count)
        self.system_tokens = 0

    def set_system(self, system_prompt: str) -> None:
        self.system_tokens = count_tokens_openai(system_prompt, self.model)

    def add_message(self, role: str, content: str) -> None:
        tokens = count_tokens_openai(content, self.model)
        self.messages.append((role, content, tokens))
        self._trim_to_budget()

    def _trim_to_budget(self) -> None:
        """Strategy 1: Sliding window — drop oldest non-system messages."""
        budget = self.max_tokens - self.system_tokens - 200  # 200 token safety margin
        current_tokens = sum(m[2] for m in self.messages)
        
        while current_tokens > budget and len(self.messages) > 1:
            # Always keep the latest user message; drop oldest
            oldest = self.messages.popleft()
            current_tokens -= oldest[2]

    def get_messages(self) -> list[dict]:
        return [{"role": r, "content": c} for r, c, _ in self.messages]

    def total_tokens(self) -> int:
        return self.system_tokens + sum(m[2] for m in self.messages)

# Strategy 2: Priority-based trimming — keep important messages
def priority_trim(messages: list[dict], max_tokens: int, model: str = "gpt-4o") -> list[dict]:
    """
    Assign priority scores and trim lowest-priority messages.
    Priority: system > latest user > latest assistant > earlier messages (oldest first).
    """
    scored = []
    n = len(messages)
    for i, msg in enumerate(messages):
        tokens = count_tokens_openai(msg["content"], model)
        # Recency score: later messages get higher priority
        recency_score = i / n
        role_score = {"system": 10, "user": 2, "assistant": 1}.get(msg["role"], 1)
        scored.append((role_score + recency_score, tokens, msg))
    
    # Sort by priority descending; greedily include until budget exhausted
    scored.sort(key=lambda x: x[0], reverse=True)
    result, total = [], 0
    for _, tokens, msg in scored:
        if total + tokens <= max_tokens:
            result.append(msg)
            total += tokens
    # Re-sort by original order for coherent conversation
    return [m for m in messages if m in result]</code></pre>`,

  exercises: [
    {
      title: "Build a Token Budget Tracker with Per-User Cost Limits",
      description: "Implement a TokenBudgetTracker class that: (1) accepts a per-user daily token budget (e.g. 100,000 tokens/day), (2) estimates cost before every LLM call using tiktoken, (3) raises a BudgetExceededError if the call would exceed the user's daily limit, (4) logs each call's actual token usage and cost to a SQLite database with columns (user_id, timestamp, model, input_tokens, output_tokens, cost_usd), and (5) provides a daily_spend(user_id) method returning total spend. Test with 5 simulated users making varying numbers of calls. Print a spend report sorted by cost descending.",
      hint: "Use tiktoken to count tokens before the call. Store budgets in a dict keyed by user_id. For the SQLite schema, use a single 'token_usage' table. The daily_spend query is: SELECT SUM(cost_usd) FROM token_usage WHERE user_id = ? AND timestamp >= ?. Use datetime.datetime.now().replace(hour=0, minute=0, second=0) for start-of-day."
    },
    {
      title: "Implement Sliding Window + Summarisation Context Management",
      description: "Build a ConversationManager that maintains a 4000-token context window using a hybrid strategy: (1) sliding window drops oldest messages when the window fills, but (2) before dropping messages, it calls the LLM to generate a 100-token 'conversation summary so far' which is injected as a system-level context note at the start of the messages list. This preserves long-term context that a pure sliding window would lose. Test with a 20-turn conversation that exceeds the window after turn 8. Verify that facts mentioned in turns 1-3 (before the window) are still accessible to the model in turn 15 via the summary.",
      hint: "The summary prompt should be: 'Summarise the following conversation in 3-5 bullet points, preserving key facts, decisions, and user preferences: [messages]'. Insert the summary as {'role': 'system', 'content': 'Previous context summary: ...'} at index 0 of the trimmed messages. This is the approach used in production chatbot systems like Intercom AI and HubSpot AI."
    },
    {
      title: "Compare Provider Latency and Cost on a Benchmark Set",
      description: "Create a benchmark of 10 diverse prompts spanning: factual Q&A, creative writing, code generation, math reasoning, and multi-step instructions. For each prompt, call gpt-4o-mini, claude-3-haiku, and gemini-1.5-flash. Measure: (1) time to first token (TTFT), (2) total latency, (3) actual token counts and cost. Store results in a pandas DataFrame and print: the cheapest provider per task type, the fastest provider per task type, and a heatmap of cost × quality (quality = manual 1-5 score). Which provider offers the best cost-quality ratio for each task type?",
      hint: "Measure TTFT by using streaming: openai.chat.completions.create(stream=True) and record time.perf_counter() on the first chunk. For Anthropic streaming: client.messages.stream(). Record start = time.perf_counter() before the call, first_token_time when you receive the first chunk, and end when the stream is complete. TTFT = first_token_time - start."
    }
  ],

  resources: [
    { title: "OpenAI API Reference — Chat Completions", url: "https://platform.openai.com/docs/api-reference/chat", type: "official" },
    { title: "Anthropic API Reference — Messages", url: "https://docs.anthropic.com/en/api/messages", type: "official" },
    { title: "Google Gemini API Documentation", url: "https://ai.google.dev/gemini-api/docs", type: "official" },
    { title: "tiktoken — OpenAI Token Counter", url: "https://github.com/openai/tiktoken", type: "tool" },
    { title: "LiteLLM — Universal LLM API", url: "https://docs.litellm.ai/", type: "official" },
    { title: "Chip Huyen — LLM Engineering (free blog post)", url: "https://huyenchip.com/2023/10/10/llm-engineering.html", type: "article" },
    { title: "OpenAI Cookbook — Practical API Examples", url: "https://github.com/openai/openai-cookbook", type: "tool" },
    { title: "Anthropic Cookbook — Claude API Examples", url: "https://github.com/anthropics/anthropic-cookbook", type: "tool" },
    { title: "The Illustrated Transformer", url: "https://jalammar.github.io/illustrated-transformer/", type: "article" },
    { title: "Attention Is All You Need (Vaswani et al. 2017)", url: "https://arxiv.org/abs/1706.03762", type: "article" }
  ],

  quiz: [
    {
      question: "A GPT-4o call uses 8,000 input tokens and 500 output tokens. At $2.50/1M input and $10.00/1M output, what is the total cost?",
      options: [
        "$0.025 — calculated as (8000 + 500) × $2.50 / 1M",
        "$0.025 input + $0.005 output = $0.025 total",
        "(8000/1M × $2.50) + (500/1M × $10.00) = $0.020 + $0.005 = $0.025",
        "$0.085 — calculated at the combined rate of $8.50/1M"
      ],
      answer: 2,
      explanation: "LLM pricing is asymmetric: input and output tokens have different prices. Input cost = 8000/1,000,000 × $2.50 = $0.0200. Output cost = 500/1,000,000 × $10.00 = $0.0050. Total = $0.0250. The key insight is that output tokens are typically 4-6x more expensive than input tokens because generating each output token requires a full forward pass, while processing input tokens is parallelised. At scale (10M calls/day), this asymmetry drives major architectural decisions: minimise output length, use structured output (JSON) to avoid verbose prose."
    },
    {
      question: "When a conversation exceeds the LLM's context window, what is the primary problem with simple truncation of the oldest messages?",
      options: [
        "It increases API latency because the model must re-read the truncated messages",
        "It permanently loses context that may be critical for coherent responses — facts, user preferences, and prior decisions established early in the conversation",
        "It causes the model to hallucinate because it sees fewer tokens than its context window supports",
        "It violates the OpenAI API terms of service which require full conversation history"
      ],
      answer: 1,
      explanation: "Simple truncation loses early conversation context permanently. If a user said 'I prefer Python over JavaScript' in message 2 and the conversation has 50 messages, truncating to the last 20 messages means the model no longer knows this preference. Production systems handle this with: (1) hierarchical summarisation — compress old messages into a summary injected at the top of the context, (2) memory systems — extract key facts to a vector database retrieved per-turn, or (3) priority-based trimming — keep messages that contain key decisions/preferences. LangChain's ConversationSummaryBufferMemory implements option 1."
    },
    {
      question: "Which LLM capability regime requires the largest parameter scale and cannot be reliably achieved with models under ~70B parameters?",
      options: [
        "Basic instruction following — following simple commands like 'translate this text to French'",
        "Multi-step chain-of-thought reasoning that self-corrects mid-solution and evaluates its own outputs",
        "Code completion for common languages like Python and JavaScript",
        "Sentiment classification and named entity recognition"
      ],
      answer: 1,
      explanation: "Complex multi-step reasoning with self-correction (e.g., solving a multi-constraint optimisation problem while identifying and correcting its own errors) is an emergent capability that appears most reliably in models above 70B parameters. Instruction following (option A) works well even at 7B. Code completion (option C) is strong at 7B-14B with code-specific training. Sentiment/NER (option D) work at even smaller scales. Self-corrective reasoning requires the model to maintain a hypothesis, apply constraints, identify contradictions, and backtrack — this appears to require the associative memory capacity that comes with large parameter counts."
    },
    {
      question: "Why is the unified LLM client abstraction (a single interface over OpenAI, Anthropic, Gemini) valuable in production systems?",
      options: [
        "It reduces API costs by batching calls from different providers into single HTTP requests",
        "It enables provider-agnostic application code: switching providers, adding fallbacks, and running A/B tests without changing business logic, while also enabling automatic failover when one provider has an outage",
        "It bypasses rate limits by distributing calls across multiple provider accounts",
        "It improves model quality by letting multiple providers collaborate on each response"
      ],
      answer: 1,
      explanation: "The unified abstraction decouples application logic from provider specifics. In practice this means: (1) when OpenAI has an outage (which happens), your system automatically falls back to Anthropic without code changes; (2) you can A/B test gpt-4o vs claude-3-5-sonnet on real traffic by changing one config parameter; (3) you can route different request types to different providers optimised for them (e.g. code generation to GPT-4o, long-document summarisation to Claude due to better 200K context handling); (4) future provider additions require implementing one new _provider_call() method, not rewriting application logic. LiteLLM is the production-standard library that implements this pattern."
    }
  ]
};
