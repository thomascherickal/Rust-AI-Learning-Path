// ═══════════════════════════════════════════════════════════════
// DAY 30 — LangChain, LlamaIndex & LiteLLM: LLM Orchestration Frameworks
// Phase 3, Week 6 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 30, phase: 3, week: 6,
  weekday: "Thursday",
  type: "lesson",
  title: "LangChain, LlamaIndex & LiteLLM: LLM Orchestration Frameworks",
  shortTitle: "LangChain & LlamaIndex",
  description: "Master the three pillars of LLM application development: LangChain for chains and agents, LlamaIndex for document indexing, and LiteLLM for model-agnostic routing across OpenAI, Anthropic, and local models.",
  topics: ["langchain", "llamaindex", "litellm", "chains", "runnables", "prompt-templates", "llm-routing"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Build LangChain LCEL (LangChain Expression Language) chains with pipe operator composition",
    "Use LlamaIndex to index documents, build a query engine, and retrieve context-aware answers",
    "Route LLM calls across providers (OpenAI, Anthropic, Ollama) with LiteLLM's unified API",
    "Implement prompt templates with ChatPromptTemplate and structured output parsing",
    "Add memory to conversational chains with ConversationBufferWindowMemory",
    "Monitor and trace LLM calls with LangSmith or local logging"
  ],

  theory: `<h3>The LLM Orchestration Landscape</h3>
<table class="comparison-table">
  <tr><th>Framework</th><th>Primary Use Case</th><th>Key Abstraction</th></tr>
  <tr><td>LangChain</td><td>Chains, agents, tool use</td><td>LCEL Runnable pipeline</td></tr>
  <tr><td>LlamaIndex</td><td>Document indexing + RAG</td><td>Index + QueryEngine</td></tr>
  <tr><td>LiteLLM</td><td>Multi-provider LLM routing</td><td>Unified completion() API</td></tr>
</table>

<h3>LangChain LCEL: Chains with the Pipe Operator</h3>
<pre><code class="language-python">from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser, JsonOutputParser
from langchain_openai import ChatOpenAI
from pydantic import BaseModel

# Simple chain: prompt | llm | parser
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

prompt = ChatPromptTemplate.from_messages([
    ("system", "You are an expert AI engineer. Answer concisely."),
    ("human", "{question}"),
])

chain = prompt | llm | StrOutputParser()
answer = chain.invoke({"question": "What is LoRA fine-tuning?"})
print(answer)

# Structured output chain
class ModelAnalysis(BaseModel):
    name: str
    params_billion: float
    use_case: str
    strengths: list[str]

json_chain = prompt | llm.with_structured_output(ModelAnalysis)
analysis = json_chain.invoke({"question": "Analyse the LLaMA-3 8B model."})
print(f"Model: {analysis.name}, Params: {analysis.params_billion}B")</code></pre>

<h3>Conversational Chain with Memory</h3>
<pre><code class="language-python">from langchain.memory import ConversationBufferWindowMemory
from langchain.chains import ConversationChain
from langchain_core.prompts import PromptTemplate

memory = ConversationBufferWindowMemory(k=10)  # Keep last 10 exchanges

conv_prompt = PromptTemplate(
    input_variables=["history", "input"],
    template='''You are a Rust + AI tutor. Be precise and technical.

Current conversation:
{history}
Human: {input}
AI:'''
)

conversation = ConversationChain(
    llm=ChatOpenAI(model="gpt-4o-mini"),
    prompt=conv_prompt,
    memory=memory,
    verbose=True,
)

print(conversation.predict(input="What is Tokio?"))
print(conversation.predict(input="How does it compare to async-std?"))
print(conversation.predict(input="Show me a code example"))  # LLM has context</code></pre>

<h3>LlamaIndex: Document Indexing and Query Engine</h3>
<pre><code class="language-python">from llama_index.core import VectorStoreIndex, SimpleDirectoryReader, Settings
from llama_index.llms.openai import OpenAI
from llama_index.embeddings.openai import OpenAIEmbedding

# Configure models
Settings.llm = OpenAI(model="gpt-4o-mini")
Settings.embed_model = OpenAIEmbedding(model="text-embedding-3-small")

# Load and index documents
documents = SimpleDirectoryReader("./docs").load_data()
index = VectorStoreIndex.from_documents(documents)

# Persist index to disk
index.storage_context.persist(persist_dir="./index_store")

# Query engine
query_engine = index.as_query_engine(similarity_top_k=3)
response = query_engine.query("How does Rust's ownership system prevent memory leaks?")
print(str(response))
print("
Sources:")
for node in response.source_nodes:
    print(f"  - {node.metadata.get('file_name')}: score={node.score:.3f}")</code></pre>

<h3>LiteLLM: Unified Multi-Provider API</h3>
<pre><code class="language-python">import litellm
from litellm import completion

# LiteLLM provides identical API across ALL providers
models = [
    "gpt-4o-mini",                # OpenAI
    "claude-3-haiku-20240307",    # Anthropic
    "ollama/llama3",              # Local Ollama
    "groq/llama-3.1-8b-instant",  # Groq (fast inference)
]

question = "Explain transformer attention in one sentence."

for model in models:
    try:
        resp = completion(
            model=model,
            messages=[{"role": "user", "content": question}],
            max_tokens=100,
        )
        print(f"[{model}]: {resp.choices[0].message.content}")
        print(f"  Tokens: {resp.usage.total_tokens}, Cost: \${litellm.completion_cost(resp):.5f}")
    except Exception as e:
        print(f"[{model}]: Error — {e}")

# Fallback: try models in order until one succeeds
from litellm import Router
router = Router(model_list=[
    {"model_name": "fast", "litellm_params": {"model": "groq/llama-3.1-8b-instant"}},
    {"model_name": "fast", "litellm_params": {"model": "gpt-4o-mini"}},
], fallbacks=[{"fast": ["gpt-4o-mini"]}])
resp = router.completion(model="fast", messages=[{"role":"user","content":"Hi"}])</code></pre>

<div class="info-box tip">💡 <strong>LCEL Streaming:</strong> Any LCEL chain supports streaming: <code>for chunk in chain.stream({"question": "..."}):
    print(chunk, end="", flush=True)</code>. This works transparently across all LangChain LLM providers without changing the chain definition.</div>`,

  resources: [
    { title: "LangChain Python Documentation", url: "https://python.langchain.com/docs/", type: "official" },
    { title: "LangChain Expression Language (LCEL)", url: "https://python.langchain.com/docs/expression_language/", type: "official" },
    { title: "LlamaIndex Documentation", url: "https://docs.llamaindex.ai/en/stable/", type: "official" },
    { title: "LiteLLM Documentation", url: "https://docs.litellm.ai/docs/", type: "official" },
    { title: "LangSmith \u2014 LLM Observability", url: "https://www.langchain.com/langsmith", type: "tool" },
    { title: "Ollama \u2014 Run LLMs Locally", url: "https://ollama.com/", type: "tool" },
    { title: "LangChain GitHub Repository", url: "https://github.com/langchain-ai/langchain", type: "github" },
    { title: "LlamaIndex GitHub Repository", url: "https://github.com/run-llama/llama_index", type: "github" },
    { title: "LiteLLM GitHub Repository", url: "https://github.com/BerriAI/litellm", type: "github" },
    { title: "Pydantic Documentation", url: "https://docs.pydantic.dev/latest/", type: "official" }
  ],

  exercises: [
    { title: "Build a code review chain", description: "Build a LangChain LCEL chain that: (1) takes a Python code snippet as input, (2) uses a system prompt saying you are a senior engineer, (3) returns a structured review with fields: bugs, suggestions, quality_score (1-10). Use with_structured_output() with a Pydantic model.", hint: "Define a CodeReview(BaseModel) with bugs: list[str], suggestions: list[str], quality_score: int. Pass it to llm.with_structured_output(CodeReview)." },
    { title: "Index and query your notes", description: "Take any folder of markdown or text files. Use LlamaIndex to create a VectorStoreIndex, persist it to disk, and build a query engine. Ask 3 different questions and print answers with source citations.", hint: "Use SimpleDirectoryReader with required_exts=['.md', '.txt']. After first run, load from persisted index with StorageContext.from_defaults(persist_dir=...)." }
  ],

  quiz: [
    { question: "What is LCEL's pipe operator `|` used for in LangChain?", options: ["It performs OR operations on booleans", "It composes Runnable objects into a sequential chain where each component's output feeds the next input", "It merges two prompts", "It enables parallel execution"], answer: 1, explanation: "LCEL's | operator creates a RunnableSequence. `prompt | llm | parser` means: invoke prompt, pass result to llm, pass result to parser. This makes chain composition declarative, readable, and type-safe." },
    { question: "What does LiteLLM's Router provide over direct API calls?", options: ["Faster responses", "Automatic fallback across providers, load balancing, and cost tracking with a single unified API signature", "GPU acceleration", "Local model hosting"], answer: 1, explanation: "LiteLLM Router abstracts away provider-specific APIs and handles failover automatically. If Groq is down, it falls back to OpenAI. This prevents single-provider outages from breaking your application." }
  ]
};
