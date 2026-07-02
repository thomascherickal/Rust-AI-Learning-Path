// ═══════════════════════════════════════════════════════════════
// DAY 33 — AI Agents with Tool Use: LangGraph & LangChain Agents
// Phase 3, Week 7 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 33, phase: 3, week: 7,
  weekday: "Tuesday",
  type: "lesson",
  title: "AI Agents with Tool Use: LangGraph & LangChain Agents",
  shortTitle: "AI Agents & Tool Use",
  description: "Build autonomous AI agents that reason, plan, and use tools: implement ReAct agents with LangChain, build stateful multi-step agents with LangGraph, and handle tool errors gracefully.",
  topics: ["langgraph", "agents", "tool-use", "react", "function-calling", "state-machine", "orchestration"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Explain the ReAct (Reason + Act) agent loop and how LLMs decide which tools to call",
    "Define custom tools with @tool decorator and integrate them into a LangChain agent",
    "Build a stateful multi-step agent with LangGraph: define graph nodes, edges, and conditional routing",
    "Implement tool error handling, retries, and agent self-correction",
    "Add human-in-the-loop checkpoints to pause agent execution for approval",
    "Monitor agent execution with LangSmith traces and debug tool call sequences"
  ],

  theory: `<h3>The Agent Loop: Reason → Act → Observe → Repeat</h3>
<pre><code class="language-bash">User: "Find the top 3 Rust crates for ML and their star counts"

Agent thought: I need to search the web for Rust ML crates.
Agent action:  web_search("top Rust ML crates 2024")
Observation:   "1. Burn (star: 7.2K), 2. Candle (5.8K), 3. linfa (3.1K)..."
Agent thought: I have the information needed.
Agent final:   "The top 3 Rust ML crates are: 1. Burn (7.2K ⭐), 2. Candle (5.8K ⭐), 3. linfa (3.1K ⭐)"</code></pre>

<h3>Defining Custom Tools</h3>
<pre><code class="language-python">from langchain_core.tools import tool
from langchain_community.tools import DuckDuckGoSearchRun
import subprocess, json

@tool
def run_python(code: str) -&gt; str:
    # Execute Python code and return stdout. Use for calculations and data processing.
    try:
        result = subprocess.run(
            ["python3", "-c", code],
            capture_output=True, text=True, timeout=10
        )
        return result.stdout or result.stderr
    except subprocess.TimeoutExpired:
        return "Error: Code execution timed out (10s limit)"

@tool
def get_crate_info(crate_name: str) -&gt; str:
    # Look up a Rust crate stats on crates.io. Returns downloads and description.
    import urllib.request
    try:
        url = f"https://crates.io/api/v1/crates/{crate_name}"
        req = urllib.request.Request(url, headers={"User-Agent": "rust-ai-course/1.0"})
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read())
        crate = data["crate"]
        return f"{crate.get('name', crate_name)}: {crate.get('downloads', 0):,} downloads. {crate.get('description', '')}"
    except Exception as e:
        return f"Error fetching {crate_name}: {e}"

search = DuckDuckGoSearchRun()
tools = [run_python, get_crate_info, search]</code></pre>

<h3>LangChain ReAct Agent with Tool Binding</h3>
<pre><code class="language-python">from langchain_openai import ChatOpenAI
from langchain.agents import create_react_agent, AgentExecutor
from langchain_core.prompts import PromptTemplate

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# Bind tools to the LLM (function calling)
llm_with_tools = llm.bind_tools(tools)

REACT_PROMPT = PromptTemplate.from_template('''You are a helpful AI assistant with access to tools.
Use tools to answer questions accurately. Think step by step.

Available tools:
{tools}

Tool names: {tool_names}

Format:
Thought: [your reasoning]
Action: [tool_name]
Action Input: [tool input]
Observation: [tool result]
... (repeat as needed)
Thought: I have all the information
Final Answer: [answer]

Question: {input}
Thought: {agent_scratchpad}''')

agent = create_react_agent(llm, tools, REACT_PROMPT)
executor = AgentExecutor(
    agent=agent, tools=tools,
    max_iterations=10,
    handle_parsing_errors=True,
    verbose=True,
)

result = executor.invoke({"input": "What are the download counts for polars, candle, and burn crates?"})
print(result["output"])</code></pre>

<h3>LangGraph: Stateful Agent with Conditional Routing</h3>
<pre><code class="language-python">from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from typing import TypedDict, Annotated
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage
import operator

class AgentState(TypedDict):
    messages: Annotated[list[BaseMessage], operator.add]
    iteration: int

def should_continue(state: AgentState) -&gt; str:
    last = state["messages"][-1]
    if hasattr(last, "tool_calls") and last.tool_calls:
        return "tools"
    return END

def call_model(state: AgentState) -&gt; dict:
    msgs = state["messages"]
    response = llm_with_tools.invoke(msgs)
    return {"messages": [response], "iteration": state.get("iteration", 0) + 1}

# Build the graph
graph = StateGraph(AgentState)
graph.add_node("agent", call_model)
graph.add_node("tools", ToolNode(tools))
graph.set_entry_point("agent")
graph.add_conditional_edges("agent", should_continue, {"tools": "tools", END: END})
graph.add_edge("tools", "agent")  # After tools, go back to agent

app = graph.compile()

# Stream execution
for event in app.stream({"messages": [HumanMessage("Get polars crate info and calculate its weekly avg downloads")], "iteration": 0}):
    for node, data in event.items():
        print(f"[{node}] {data['messages'][-1].content[:100] if data.get('messages') else ''}")</code></pre>

<div class="info-box important">⚠️ <strong>Agent Safety:</strong> Agents with code execution tools can run arbitrary code. In production, always sandbox execution (Docker with resource limits, restricted filesystem), validate tool inputs, and add rate limiting. Never give agents access to production databases without read-only constraints.</div>`,

  resources: [
    { title: "LangGraph Documentation", url: "https://langchain-ai.github.io/langgraph/", type: "official" },
    { title: "LangChain Agents Guide", url: "https://python.langchain.com/docs/modules/agents/", type: "official" },
    { title: "LangGraph How-To Guides", url: "https://langchain-ai.github.io/langgraph/how-tos/", type: "official" },
    { title: "ReAct: Synergizing Reasoning and Acting in Language Models", url: "https://arxiv.org/abs/2210.03629", type: "paper" },
    { title: "LangSmith \u2014 Agent Tracing", url: "https://smith.langchain.com/", type: "tool" },
    { title: "OpenAI Function Calling Guide", url: "https://platform.openai.com/docs/guides/function-calling", type: "official" },
    { title: "LangGraph: Persistence Concepts", url: "https://langchain-ai.github.io/langgraph/concepts/persistence/", type: "official" },
    { title: "LangChain Tool Calling Concepts", url: "https://python.langchain.com/docs/concepts/tool_calling/", type: "official" },
    { title: "Toolformer Paper (Schick et al. 2023)", url: "https://arxiv.org/abs/2302.04761", type: "paper" },
    { title: "LangGraph GitHub Repository", url: "https://github.com/langchain-ai/langgraph", type: "github" }
  ],

  exercises: [
    { title: "Build a research agent", description: "Build a ReAct agent with three tools: (1) web_search, (2) run_python (for calculations), (3) write_file (saves text to disk). Give it this task: 'Research the top 5 Rust ML frameworks, calculate their average GitHub stars, and save a summary report to research.md'.", hint: "Use DuckDuckGoSearchRun for search. For write_file, implement an @tool that uses pathlib.Path.write_text(). Chain: search \u2192 calculate \u2192 write." },
    { title: "Add human-in-the-loop", description: "Modify the LangGraph agent to add a human approval node before tool execution. The agent should: (1) call the model, (2) show proposed tool calls to the user, (3) ask Y/N, (4) proceed only if approved. Use LangGraph's interrupt mechanism.", hint: "Use graph.compile(interrupt_before=['tools']). After streaming to the interrupt point, call app.update_state(config, {'approved': True}) to resume." }
  ],

  quiz: [
    { question: "In the ReAct framework, what does 'Act' refer to?", options: ["Writing Python code", "Calling an external tool (API, search, code executor) based on the model's reasoning", "Sending a message to the user", "Training the model"], answer: 1, explanation: "ReAct alternates Reasoning (thinking about what to do next) with Acting (calling tools to gather information). The observation from the tool feeds back into the next reasoning step, creating an autonomous feedback loop." },
    { question: "What is the purpose of `StateGraph` in LangGraph?", options: ["It stores embeddings", "It defines a directed graph of agent nodes and edges, maintaining typed state that flows through the graph during agent execution", "It visualises the agent's reasoning", "It trains the LLM"], answer: 1, explanation: "LangGraph's StateGraph represents agent logic as a graph of functions (nodes) connected by directed edges. The typed State object accumulates information (messages, tool results, intermediate data) as it passes through each node." }
  ]
};
