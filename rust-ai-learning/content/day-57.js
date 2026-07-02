// ═══════════════════════════════════════════════════════════════
// DAY 57 — LESSON: AI Design Patterns: Prompt Engineering, RAG & Agentic Patterns
// Phase 4, Week 12 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 57, phase: 4, week: 12,
  weekday: "Tuesday",
  type: "lesson",
  title: "AI Design Patterns: Prompt Engineering, RAG & Agentic Patterns",
  shortTitle: "AI Design Patterns",
  description: "Master production AI design patterns: Prompt Chaining, Router, Fallback, LLM Ensemble, Self-Critique, Retrieval-Augmented patterns, Guardrails, and Structured Output — the engineering patterns that transform unreliable LLM calls into dependable production systems.",
  topics: ["prompt-chaining", "router-pattern", "fallback-pattern", "ensemble-llm", "self-critique", "rag-patterns", "guardrails", "structured-output"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Understand why AI design patterns are necessary: LLM non-determinism, cost variability, and the need for reliability in production systems",
    "Implement Prompt Chaining using LangChain Expression Language (LCEL) to decompose complex tasks into a reliable pipeline of LLM calls",
    "Build a Router pattern that classifies user intent and dispatches to specialist models or prompts using LiteLLM's router configuration",
    "Configure LiteLLM Fallback chains so primary model failures transparently fall back to secondary models without code changes",
    "Implement the Self-Critique (Constitutional AI) pattern: generate, critique, and revise in a structured loop",
    "Distinguish naive RAG from advanced RAG techniques (HyDE, query rewriting, re-ranking) and implement HyDE from scratch",
    "Apply Guardrails for both input validation (PII detection, topic filtering) and output validation (format enforcement, hallucination detection)",
    "Use the instructor library with Pydantic models to enforce structured output from any LLM"
  ],

  theory: `<h3>Why AI Design Patterns Exist</h3>
<p>A single LLM call is non-deterministic, occasionally fails, can hallucinate, costs money proportional to token count, and produces unstructured text. None of these properties are acceptable in production software. AI design patterns are engineering solutions to these exact problems — they wrap unreliable LLM calls in deterministic, observable, cost-controlled structures.</p>

<p>The patterns in this lesson were synthesised from patterns observed at scale across companies deploying LLMs in production. They map to familiar software engineering patterns: Prompt Chaining is a pipeline, Router is a strategy pattern, Fallback is a circuit breaker, Ensemble is voting, Self-Critique is a feedback loop, RAG is cache-augmented retrieval, Guardrails is input/output validation, and Structured Output is schema enforcement.</p>

<h3>Pattern 1: Prompt Chaining</h3>
<p>Prompt Chaining breaks a complex task into a sequence of simpler LLM calls, where each call's output feeds the next. This improves quality (smaller focused prompts outperform one mega-prompt), enables intermediate validation, and makes debugging tractable (you can inspect each step's output).</p>

<pre><code class="language-python"># LangChain Expression Language (LCEL) prompt chain
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.3)

# Step 1: Extract key facts from a document
extract_prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a precise fact extractor. Extract the 3 most important facts."),
    ("human", "Document: {document}")
])

# Step 2: Write a summary using the extracted facts
summarise_prompt = ChatPromptTemplate.from_messages([
    ("system", "Write a one-paragraph executive summary using these facts."),
    ("human", "Facts: {facts}")
])

# Step 3: Generate a tweet from the summary
tweet_prompt = ChatPromptTemplate.from_messages([
    ("system", "Write a compelling tweet (≤280 chars) from this summary. No hashtags."),
    ("human", "Summary: {summary}")
])

parser = StrOutputParser()

# LCEL chain: each | operator pipes output to the next step
chain = (
    extract_prompt | llm | parser
    | (lambda facts: {"facts": facts})
    | summarise_prompt | llm | parser
    | (lambda summary: {"summary": summary})
    | tweet_prompt | llm | parser
)

result = chain.invoke({"document": "Your long document here..."})
print(result)  # A ready-to-post tweet</code></pre>

<h3>Pattern 2: Router Pattern</h3>
<p>The Router pattern classifies incoming requests and dispatches them to the most appropriate LLM or prompt. This enables cost optimisation (simple queries go to cheap models, complex queries go to expensive ones) and quality optimisation (domain-specific prompts outperform generic ones).</p>

<pre><code class="language-python"># LiteLLM Router — multi-model routing with load balancing
from litellm import Router

router = Router(
    model_list=[
        # Fast, cheap model for simple queries
        {"model_name": "fast-model",
         "litellm_params": {"model": "gpt-4o-mini", "api_key": "...", "rpm": 500}},
        # Capable model for code queries
        {"model_name": "code-model",
         "litellm_params": {"model": "claude-haiku-4-5", "api_key": "...", "rpm": 100}},
        # Powerful model for complex reasoning
        {"model_name": "reasoning-model",
         "litellm_params": {"model": "gpt-4o", "api_key": "...", "rpm": 60}},
    ]
)

def classify_query(query: str) -> str:
    """Lightweight classification using keyword heuristics or a cheap LLM call"""
    query_lower = query.lower()
    if any(kw in query_lower for kw in ["def ", "function", "class ", "import", "bug", "error"]):
        return "code-model"
    elif any(kw in query_lower for kw in ["analyse", "compare", "strategy", "plan", "design"]):
        return "reasoning-model"
    else:
        return "fast-model"

def routed_completion(query: str) -> str:
    model_name = classify_query(query)
    response = router.completion(
        model=model_name,
        messages=[{"role": "user", "content": query}]
    )
    return response.choices[0].message.content</code></pre>

<h3>Pattern 3: Fallback Pattern</h3>
<p>The Fallback pattern ensures availability: if the primary model fails (rate limit, timeout, API outage), the request automatically retries with a backup model. LiteLLM handles this transparently without any application code changes.</p>

<pre><code class="language-python"># LiteLLM fallback configuration
import litellm
from litellm import completion

# Configure fallbacks globally
litellm.set_verbose = False

response = completion(
    model="gpt-4o",           # Primary model
    messages=[{"role": "user", "content": "Explain transformers"}],
    fallbacks=["claude-3-5-haiku-20241022", "gpt-4o-mini"],  # Fallback chain
    timeout=10,               # Fail fast on primary, try fallback
    num_retries=2,            # Retry primary twice before fallback
)
# If gpt-4o returns a 429 or times out, litellm transparently calls
# claude-haiku, then gpt-4o-mini, returning the first successful response</code></pre>

<h3>Pattern 4: LLM Ensemble</h3>
<p>Ensemble methods run the same query through multiple models and aggregate answers. For factual questions, majority voting across 3 models significantly reduces hallucination rates. For generation tasks, a judge LLM scores the outputs and picks the best one.</p>

<pre><code class="language-python">from concurrent.futures import ThreadPoolExecutor
from collections import Counter
import litellm

ENSEMBLE_MODELS = ["gpt-4o-mini", "claude-3-5-haiku-20241022", "gemini/gemini-1.5-flash"]

def ensemble_majority_vote(question: str) -> dict:
    """Run question through 3 models, return the majority answer"""
    def call_model(model):
        resp = litellm.completion(
            model=model, temperature=0,
            messages=[{"role": "user", "content": question}]
        )
        return resp.choices[0].message.content.strip()

    # Call all models in parallel
    with ThreadPoolExecutor(max_workers=3) as executor:
        answers = list(executor.map(call_model, ENSEMBLE_MODELS))

    # Majority vote (works best for closed-ended answers)
    vote_counts = Counter(answers)
    majority_answer, count = vote_counts.most_common(1)[0]
    return {"answer": majority_answer, "votes": count,
            "total": len(answers), "all_answers": answers}</code></pre>

<h3>Pattern 5: Self-Critique (Constitutional AI)</h3>
<p>Self-Critique implements a generate → critique → revise loop. The model critiques its own output against a set of principles (accuracy, tone, safety), then produces a revised version. This pattern, inspired by Anthropic's Constitutional AI paper, significantly reduces harmful outputs and improves factual accuracy.</p>

<pre><code class="language-python">def self_critique(task: str, principles: list[str]) -> dict:
    """Generate output, critique it, then revise. Returns all iterations."""
    principles_text = "\n".join(f"- {p}" for p in principles)

    # Step 1: Generate initial response
    initial = litellm.completion(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": task}]
    ).choices[0].message.content

    # Step 2: Critique against principles
    critique = litellm.completion(
        model="gpt-4o-mini",
        messages=[
            {"role": "user", "content": task},
            {"role": "assistant", "content": initial},
            {"role": "user", "content":
             f"Critique the above response against these principles:\n{principles_text}\n"
             "Be specific about what violates each principle and what should change."}
        ]
    ).choices[0].message.content

    # Step 3: Revise based on critique
    revised = litellm.completion(
        model="gpt-4o-mini",
        messages=[
            {"role": "user", "content": task},
            {"role": "assistant", "content": initial},
            {"role": "user", "content": f"Critique:\n{critique}\n\nNow write an improved version."},
        ]
    ).choices[0].message.content

    return {"initial": initial, "critique": critique, "revised": revised}

# Example usage
result = self_critique(
    task="Write a marketing email for our new productivity app",
    principles=["No misleading claims", "No urgency manipulation", "Be specific about features"]
)</code></pre>

<h3>Pattern 6: Advanced RAG Patterns</h3>
<p>Naive RAG embeds the user query and retrieves the top-k nearest chunks. This fails when the query is too short, uses different terminology than the documents, or is ambiguous. Advanced RAG techniques address these failure modes.</p>

<p><strong>HyDE (Hypothetical Document Embeddings)</strong>: Instead of embedding the query, generate a hypothetical answer to the query, embed that, and retrieve documents similar to the hypothetical answer. Since the hypothetical answer uses the same vocabulary as real documents, retrieval quality improves dramatically for short or ambiguous queries.</p>

<pre><code class="language-python">from openai import OpenAI
import numpy as np

client = OpenAI()

def hyde_retrieve(query: str, document_embeddings: list, documents: list, top_k: int = 3):
    """HyDE: embed a hypothetical answer instead of the raw query"""
    # Step 1: Generate a hypothetical document that would answer the query
    hypothetical_doc = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user",
                   "content": f"Write a short expert answer to: {query}"}]
    ).choices[0].message.content

    # Step 2: Embed the hypothetical answer (not the original query)
    query_embedding = client.embeddings.create(
        model="text-embedding-3-small",
        input=hypothetical_doc
    ).data[0].embedding

    # Step 3: Retrieve real documents similar to the hypothetical answer
    query_vec = np.array(query_embedding)
    scores = [np.dot(query_vec, np.array(doc_emb)) for doc_emb in document_embeddings]
    top_indices = np.argsort(scores)[-top_k:][::-1]
    return [documents[i] for i in top_indices]</code></pre>

<h3>Pattern 7: Guardrails — Input and Output Validation</h3>
<p>Guardrails enforce safety and quality contracts at the boundaries of your LLM system. Input guardrails block or sanitise problematic requests before they reach the model; output guardrails validate and correct model responses before they reach users.</p>

<pre><code class="language-python"># Using Guardrails AI for structured validation
import guardrails as gd
from guardrails.hub import DetectPII, ToxicLanguage

# Input guardrail: detect PII before sending to LLM
input_guard = gd.Guard().use(DetectPII(
    pii_entities=["EMAIL_ADDRESS", "PHONE_NUMBER", "CREDIT_CARD"],
    on_fail="exception"  # Raise an error if PII detected
))

# Output guardrail: enforce JSON format and check toxicity
output_guard = gd.Guard().use(ToxicLanguage(threshold=0.5, on_fail="refrain"))

def safe_completion(user_input: str) -> str:
    # Validate input
    try:
        validated_input, *_ = input_guard.validate(user_input)
    except Exception as e:
        return f"Input rejected: {e}"

    # Generate response
    response = litellm.completion(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": validated_input}]
    ).choices[0].message.content

    # Validate output
    validated_output, *_ = output_guard.validate(response)
    return validated_output or "[Response filtered by safety guardrail]"</code></pre>

<h3>Pattern 8: Structured Output with instructor</h3>
<p>The instructor library patches any OpenAI-compatible client to enforce Pydantic model output through function calling. This eliminates JSON parsing errors and hallucinated field names, making LLM output as reliable as a typed API response.</p>

<pre><code class="language-python">import instructor
from openai import OpenAI
from pydantic import BaseModel, Field
from typing import List

# Patch the OpenAI client with instructor
client = instructor.from_openai(OpenAI())

class ResearchSummary(BaseModel):
    topic: str = Field(description="Main topic of the research")
    key_findings: List[str] = Field(description="3-5 key findings", min_length=3, max_length=5)
    confidence: float = Field(description="Confidence score 0-1", ge=0.0, le=1.0)
    recommended_action: str = Field(description="What a decision-maker should do next")

# instructor guarantees the response matches ResearchSummary exactly
summary = client.chat.completions.create(
    model="gpt-4o-mini",
    response_model=ResearchSummary,  # instructor magic — enforces Pydantic model
    messages=[{"role": "user",
               "content": "Summarise recent findings on transformer efficiency methods"}]
)
# summary is a validated ResearchSummary instance — not a string
print(summary.key_findings)  # List[str], guaranteed
print(summary.confidence)    # float between 0 and 1, guaranteed</code></pre>`,

  exercises: [
    {
      title: "Implement Self-Critique for Marketing Email Quality",
      description: "Write a self_critique_email() function that: (1) uses GPT-4o-mini to write a marketing email for a fictional SaaS product, (2) critiques the email against three principles — no false urgency ('Act now!'), no unverifiable claims ('best in class'), and clear value proposition — and (3) revises it based on the critique. Compare the initial and revised versions side by side. Measure the token count of each step using tiktoken.",
      hint: "Use the self_critique() function pattern from the theory. Encode principles explicitly: 'Critique this email against these principles: [1] No false urgency phrases... [2] No unverifiable superlative claims... [3] Value proposition must reference a specific measurable benefit'. Print a token usage summary at the end using response.usage.total_tokens."
    },
    {
      title: "Build a Three-Track Query Router",
      description: "Implement a router that classifies incoming questions as 'code', 'math', or 'general' and routes to different system prompts (not different models — use GPT-4o-mini for all to save cost). Code track: add a system prompt emphasising type hints, docstrings, error handling. Math track: add a system prompt emphasising step-by-step working, LaTeX notation, verification. General track: concise factual response. Test with 5 queries from each category and verify routing accuracy.",
      hint: "Use a lightweight classification call: completion(model='gpt-4o-mini', messages=[{role:'user', content:f'Classify as code/math/general: {query}. Reply with just one word.'}]). This is a meta-LLM call that classifies before routing. Cache classifications in a dict to avoid re-classifying the same query."
    },
    {
      title: "Implement RAG with HyDE",
      description: "Build a RAG pipeline using HyDE instead of naive query embedding. Use 10 short paragraphs about ML topics as your document corpus (create them with LLM or use fixed text). Embed all documents with text-embedding-3-small. Then, for a query like 'How do transformers handle long sequences?', compare retrieval quality between: (A) embedding the raw query and (B) HyDE — generating a hypothetical answer and embedding that. Print the top-3 retrieved documents for both approaches and note which is more relevant.",
      hint: "Use chromadb for simple in-memory vector storage: collection.add(documents=docs, ids=[str(i) for i in range(len(docs))]). For HyDE, the hypothetical answer generation uses ~150 tokens — document this overhead in your output. The improvement is most visible on short, ambiguous queries."
    }
  ],

  resources: [
    { title: "LangChain Expression Language (LCEL) Docs", url: "https://python.langchain.com/docs/expression_language/", type: "official" },
    { title: "LiteLLM Router Documentation", url: "https://docs.litellm.ai/docs/routing", type: "official" },
    { title: "Guardrails AI Documentation", url: "https://docs.guardrailsai.com/", type: "official" },
    { title: "instructor Library — Structured LLM Output", url: "https://python.useinstructor.com/", type: "tool" },
    { title: "Prompt Engineering Guide — DAIR.AI", url: "https://www.promptingguide.ai/", type: "article" },
    { title: "Anthropic Constitutional AI Paper", url: "https://arxiv.org/abs/2212.08073", type: "paper" },
    { title: "LlamaIndex Advanced RAG Guide", url: "https://docs.llamaindex.ai/en/stable/optimizing/advanced_retrieval/", type: "official" },
    { title: "ReAct: Synergizing Reasoning and Acting in Language Models (arXiv)", url: "https://arxiv.org/abs/2210.03629", type: "paper" },
    { title: "Chain-of-Thought Prompting Elicits Reasoning (arXiv)", url: "https://arxiv.org/abs/2201.11903", type: "paper" },
    { title: "OpenAI Cookbook — Prompting Techniques (GitHub)", url: "https://github.com/openai/openai-cookbook", type: "tool" }
  ],

  quiz: [
    {
      question: "In the Self-Critique (Constitutional AI) pattern, what are the correct three steps in order?",
      options: [
        "Critique → Generate → Revise",
        "Generate → Revise → Critique",
        "Generate → Critique → Revise",
        "Critique → Revise → Generate"
      ],
      answer: 2,
      explanation: "The Self-Critique pattern always follows Generate → Critique → Revise. The model first produces an initial response (Generate), then evaluates that response against a set of principles (Critique), and finally produces an improved version addressing the critique (Revise). Starting with Critique or ending with Critique would make no sense — you can only critique something that exists, and the final output should always be the revised version."
    },
    {
      question: "What is the key difference between the Router pattern and the Fallback pattern?",
      options: [
        "Router selects the best model based on query type proactively; Fallback selects an alternative model reactively when the primary model fails",
        "Router is only used with OpenAI models; Fallback works with any provider",
        "Router runs multiple models in parallel; Fallback runs them sequentially",
        "Router is a LangChain concept; Fallback is a LiteLLM concept and they cannot be combined"
      ],
      answer: 0,
      explanation: "Router is a proactive dispatch decision: before any model is called, classify the request and choose the appropriate model or prompt. Fallback is a reactive error recovery mechanism: call the primary model, and if it fails (timeout, rate limit, error), automatically try the next model in the fallback chain. They serve different purposes and are often used together in production systems."
    },
    {
      question: "What problem does HyDE (Hypothetical Document Embeddings) solve compared to naive RAG?",
      options: [
        "HyDE compresses documents to reduce storage costs before embedding",
        "HyDE eliminates the need for a vector database by generating answers directly",
        "HyDE improves retrieval by embedding a generated hypothetical answer (which uses document vocabulary) instead of the raw short query, bridging the vocabulary gap between queries and documents",
        "HyDE adds a re-ranking step after retrieval to filter irrelevant documents"
      ],
      answer: 2,
      explanation: "Naive RAG embeds the user's short query and finds similar document chunks. Problem: queries use different vocabulary than documents (query: 'how do models remember things', document: 'attention mechanisms maintain context representations'). HyDE fixes this by first generating a hypothetical answer to the query — a longer text that naturally uses the same technical vocabulary as the real documents. Embedding this hypothetical answer finds much more relevant documents."
    },
    {
      question: "In the Guardrails pattern, what is the difference between input guardrails and output guardrails?",
      options: [
        "Input guardrails use regex; output guardrails use LLM-based evaluation",
        "Input guardrails validate and filter user requests before they reach the LLM; output guardrails validate and filter LLM responses before they reach the user",
        "Input guardrails are applied by the user; output guardrails are applied by the LLM provider",
        "There is no meaningful difference — both perform the same validation at different times"
      ],
      answer: 1,
      explanation: "Input guardrails protect the LLM and your system from malicious or policy-violating input: PII detection prevents sending private data to third-party APIs, topic filtering prevents prompt injection, rate limiting prevents abuse. Output guardrails protect users and downstream systems from problematic LLM responses: hallucination detection, format validation, toxicity filtering, and schema enforcement all happen after the LLM generates a response but before it's returned to the caller."
    }
  ]
};
