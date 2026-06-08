export default {
  day: 27, date: "2026-07-14", phase: 2, week: 6, weekday: "Tuesday",
  type: "lesson", title: "AI Engineering: LLM Prompting, Chains & Agents",
  shortTitle: "LLM Chains & Agents", difficulty: "intermediate",
  estimatedTime: "3.5 hours", techPills: ["python", "ai"],
  topics: ["prompt-engineering", "chains", "agents", "tool-use", "langchain", "structured-output"],
  description: "Master modern prompt engineering and build LLM-powered agents that reason, use tools, and handle complex multi-step tasks.",
  objectives: [
    "Apply advanced prompting: few-shot, chain-of-thought, ReAct, role prompting",
    "Build LCEL chains for complex data flow",
    "Create agents with tool use using LangChain's agent framework",
    "Extract structured data from LLM outputs using Pydantic",
    "Handle errors and fallbacks in LLM chains",
    "Understand token budgeting and context window management"
  ],
  theory: `
<h3>Prompt Engineering Techniques</h3>
<pre><code class="language-python">from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate, FewShotChatMessagePromptTemplate
from langchain_core.output_parsers import StrOutputParser, JsonOutputParser
from langchain_core.pydantic_v1 import BaseModel, Field
from langchain_core.runnables import RunnableLambda, RunnableParallel
from typing import Literal

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# ── 1. Few-Shot Prompting ─────────────────────────────────────
examples = [
    {"input": "The movie was terrible", "output": "negative"},
    {"input": "Absolutely loved every minute!", "output": "positive"},
    {"input": "It was okay, nothing special", "output": "neutral"},
]

few_shot_prompt = FewShotChatMessagePromptTemplate(
    examples=examples,
    example_prompt=ChatPromptTemplate.from_messages([("human", "{input}"), ("ai", "{output}")]),
)

sentiment_chain = (
    ChatPromptTemplate.from_messages([
        ("system", "Classify sentiment. Reply with one word: positive, negative, or neutral."),
        few_shot_prompt,
        ("human", "{text}"),
    ])
    | llm | StrOutputParser()
)

print(sentiment_chain.invoke({"text": "This product exceeded my expectations!"}))

# ── 2. Chain-of-Thought (CoT) ─────────────────────────────────
cot_prompt = ChatPromptTemplate.from_messages([("system", """
You are a careful reasoning assistant. Think step by step:
1. Analyze the problem
2. Break it into sub-problems
3. Solve each sub-problem
4. Combine for final answer
Always show your reasoning before the answer.
"""), ("human", "{problem}")])

cot_chain = cot_prompt | llm | StrOutputParser()

# ── 3. Structured Output with Pydantic ───────────────────────
class CodeReview(BaseModel):
    has_bugs: bool = Field(description="Whether bugs were found")
    severity: Literal["low", "medium", "high", "critical"] = Field(description="Bug severity")
    bugs: list[str] = Field(description="List of specific bugs found")
    suggestions: list[str] = Field(description="Improvement suggestions")
    score: int = Field(description="Code quality score 0-10", ge=0, le=10)

parser = JsonOutputParser(pydantic_object=CodeReview)
review_chain = (
    ChatPromptTemplate.from_messages([
        ("system", "You are a senior code reviewer. Return JSON only."),
        ("human", "Review this code:\n{code}\n\n{format_instructions}"),
    ]).partial(format_instructions=parser.get_format_instructions())
    | llm | parser
)

result = review_chain.invoke({"code": "def add(a, b):\n    return a + b + 1  # BUG"})
print(f"Has bugs: {result['has_bugs']}, Score: {result['score']}/10")
</code></pre>

<h3>Building an Agent with Tools</h3>
<pre><code class="language-python">from langchain.agents import create_react_agent, AgentExecutor
from langchain.tools import tool
from langchain import hub
import requests, json, math

# ── Define Tools ───────────────────────────────────────────────
@tool
def calculate(expression: str) -> str:
    """Evaluate a mathematical expression. Input: math expression string."""
    try:
        # Safe eval — only math operations
        result = eval(expression, {"__builtins__": {}}, vars(math))
        return str(result)
    except Exception as e:
        return f"Error: {e}"

@tool
def search_web(query: str) -> str:
    """Search the web for current information. Input: search query string."""
    # In production: use SerpAPI, Tavily, or Brave Search API
    # Mock for demo:
    return f"Search results for '{query}': [Result 1] [Result 2] [Result 3]"

@tool
def get_weather(city: str) -> str:
    """Get current weather for a city. Input: city name."""
    try:
        r = requests.get(f"https://wttr.in/{city}?format=3", timeout=5)
        return r.text
    except Exception:
        return f"Could not get weather for {city}"

tools = [calculate, search_web, get_weather]

# ── Create Agent ───────────────────────────────────────────────
# ReAct: Reason + Act — the most reliable agent pattern
react_prompt = hub.pull("hwchase17/react")  # Community ReAct prompt template

agent = create_react_agent(llm=llm, tools=tools, prompt=react_prompt)

agent_executor = AgentExecutor(
    agent=agent,
    tools=tools,
    verbose=True,          # Print reasoning steps
    max_iterations=5,      # Safety limit
    handle_parsing_errors=True,
    return_intermediate_steps=True,
)

result = agent_executor.invoke({
    "input": "What is the square root of 2024? Also, what's the weather in Mumbai?"
})
print(f"Final answer: {result['output']}")
</code></pre>
  `,
  resources: [
    { title: "Prompt Engineering Guide", url: "https://www.promptingguide.ai/", type: "article" },
    { title: "LangChain LCEL Documentation", url: "https://python.langchain.com/docs/concepts/lcel/", type: "official" },
    { title: "LangChain Agents Guide", url: "https://python.langchain.com/docs/concepts/agents/", type: "official" },
    { title: "ReAct Paper (Yao et al.)", url: "https://arxiv.org/abs/2210.03629", type: "article" },
    { title: "OpenAI Function Calling", url: "https://platform.openai.com/docs/guides/function-calling", type: "official" }
  ],
  exercises: [
    { title: "Build a Code Review Agent", description: "Create an agent with 3 tools: (1) run_python(code) — execute code in a sandbox, (2) search_docs(query) — search Python/Rust documentation, (3) check_style(code) — run flake8. Give it a buggy Python script and let it diagnose and fix it.", hint: "Use subprocess.run() for safe code execution. Add a timeout to prevent infinite loops." },
    { title: "Structured Entity Extraction", description: "Build a pipeline that takes any news article URL and extracts: company names, people, dates, financial figures, and sentiment. Use Pydantic for structure. Test on 5 different tech news articles.", hint: "from langchain_community.document_loaders import WebBaseLoader. Define NewsArticle(BaseModel) with relevant fields." }
  ],
  aiCode: `
<pre><code class="language-python"># AI-generated: Self-critique chain (model reviews its own output)
from langchain_core.runnables import RunnableBranch

initial_chain = ChatPromptTemplate.from_messages([
    ("system", "You are a helpful assistant."),
    ("human", "{question}")
]) | llm | StrOutputParser()

critique_chain = ChatPromptTemplate.from_messages([
    ("system", "Critique the following answer for accuracy, completeness, and clarity. Score 0-10."),
    ("human", "Question: {question}\nAnswer: {answer}\n\nCritique and score:"),
]) | llm | StrOutputParser()

refinement_chain = ChatPromptTemplate.from_messages([
    ("system", "Improve this answer based on the critique."),
    ("human", "Original: {answer}\nCritique: {critique}\nImproved answer:"),
]) | llm | StrOutputParser()

def self_refine(inputs):
    answer   = initial_chain.invoke({"question": inputs["question"]})
    critique = critique_chain.invoke({"question": inputs["question"], "answer": answer})
    final    = refinement_chain.invoke({"answer": answer, "critique": critique})
    return {"answer": final, "critique": critique, "original": answer}
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Self-Critique:</strong>
  <ol>
    <li>This runs 3 LLM calls per question — what's the latency/cost tradeoff? When is it worth it?</li>
    <li>The critique chain has no structure — how would you make it score reliability more objectively?</li>
    <li>What is "Constitutional AI" and how does it relate to this self-critique pattern?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "What is the key difference between an LLM 'chain' and an LLM 'agent'?",
    options: [
      "Chains use GPT-4, agents use open-source models",
      "A chain executes a fixed, predetermined sequence of steps. An agent dynamically decides which tools to call and in what order based on the task and intermediate results.",
      "Agents are always better — chains are just simpler agents",
      "Chains support streaming output, agents do not"
    ],
    answer: 1,
    explanation: "A chain is like a function: input → fixed steps → output. An agent is like a loop: observe → reason → act → observe → reason → act until done. Agents are more powerful but less predictable — they can get stuck in loops or make unexpected tool calls. Use chains when the workflow is known; use agents for open-ended tasks."
  }]
};
