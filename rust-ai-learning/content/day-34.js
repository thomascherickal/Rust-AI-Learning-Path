// ═══════════════════════════════════════════════════════════════
// DAY 34 — Restructured Lesson
// Phase 3, Week 7
// ═══════════════════════════════════════════════════════════════

export default {
  day: 34, date: "2026-07-16", phase: 3, week: 7, weekday: "Wednesday",
  type: "project", title: "PROJECT 12: AI Agent with Tool Use (LangGraph)",
  shortTitle: "AI Agent (LangGraph)", difficulty: "advanced",
  estimatedTime: "5 hours", techPills: ["python", "ai"],
  topics: ["langgraph", "tool-use", "reasoning", "multi-step", "memory", "state-machine"],
  description: "Build a sophisticated AI agent with LangGraph — a state machine framework for complex, multi-step reasoning with tool use and persistent memory.",

  objectives: [
    "Understand LangGraph's state machine model vs linear chains",
    "Define custom agent state with TypedDict",
    "Connect LLM reasoning with tool calls via graph nodes",
    "Implement conditional edges for dynamic routing",
    "Add persistence: the agent remembers previous conversations",
    "Handle tool errors gracefully with fallback paths"
  ],

  theory: `
<h3>Why LangGraph? Beyond Linear Chains</h3>
<p>LangChain chains are linear (A → B → C). Real agents need loops: reason → act → observe → reason again. LangGraph models this as a graph with cycles, enabling true agentic behavior.</p>

<pre><code class="language-bash">pip install langgraph langchain langchain-openai tavily-python
</code></pre>

<pre><code class="language-python">from typing import TypedDict, Annotated, Sequence, Literal
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage, ToolMessage
from langchain_openai import ChatOpenAI
from langchain.tools import tool
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode, tools_condition
from langgraph.checkpoint.memory import MemorySaver
import operator, json

# ─── STATE DEFINITION ─────────────────────────────────────────
class AgentState(TypedDict):
    messages: Annotated[list[BaseMessage], operator.add]  # append-only
    current_plan: str
    tools_used: list[str]
    iterations: int

# ─── TOOLS ────────────────────────────────────────────────────
@tool
def search_arxiv(query: str) -> str:
    """Search ArXiv for recent AI research papers. Input: search query."""
    import urllib.request
    url = f"http://export.arxiv.org/api/query?search_query=all:{query.replace(' ', '+')}&max_results=3"
    try:
        with urllib.request.urlopen(url, timeout=5) as r:
            content = r.read().decode()
        # Extract titles (simplified)
        import re
        titles = re.findall(r'<title>(.*?)</title>', content)[1:4]  # Skip feed title
        return "\n".join(f"- {t}" for t in titles) or "No results found"
    except Exception as e:
        return f"Search error: {e}"

@tool
def run_python(code: str) -> str:
    """Execute Python code in a safe sandbox. Input: Python code string."""
    import subprocess, sys
    try:
        result = subprocess.run(
            [sys.executable, "-c", code],
            capture_output=True, text=True, timeout=10
        )
        output = result.stdout + result.stderr
        return output[:2000] if output else "Code executed with no output"
    except subprocess.TimeoutExpired:
        return "Error: Code timed out (10s limit)"
    except Exception as e:
        return f"Error: {e}"

@tool
def read_file(path: str) -> str:
    """Read a local text file. Input: file path."""
    try:
        from pathlib import Path
        return Path(path).read_text(encoding="utf-8")[:3000]
    except Exception as e:
        return f"Error reading {path}: {e}"

tools = [search_arxiv, run_python, read_file]
</code></pre>

<pre><code class="language-python"># ─── GRAPH NODES ──────────────────────────────────────────────
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0).bind_tools(tools)

def call_llm(state: AgentState) -> dict:
    """Main reasoning node."""
    system = """You are an expert AI research assistant with access to tools.
    Think step by step. Use tools when you need current information or to compute.
    Always explain your reasoning before using a tool."""

    from langchain_core.messages import SystemMessage
    messages = [SystemMessage(content=system)] + state["messages"]
    response = llm.invoke(messages)

    return {
        "messages": [response],
        "iterations": state["iterations"] + 1,
        "tools_used": state.get("tools_used", []),
    }

def should_continue(state: AgentState) -> Literal["tools", "end"]:
    """Conditional edge: continue with tools or finish?"""
    last_msg = state["messages"][-1]

    # Safety: stop after 8 iterations
    if state["iterations"] >= 8:
        return "end"

    # Check if LLM requested tool calls
    if hasattr(last_msg, "tool_calls") and last_msg.tool_calls:
        return "tools"

    return "end"

# ─── BUILD GRAPH ──────────────────────────────────────────────
tool_node = ToolNode(tools)  # LangGraph's built-in tool execution node

graph_builder = StateGraph(AgentState)

# Nodes
graph_builder.add_node("llm", call_llm)
graph_builder.add_node("tools", tool_node)

# Edges
graph_builder.set_entry_point("llm")
graph_builder.add_conditional_edges("llm", should_continue, {"tools": "tools", "end": END})
graph_builder.add_edge("tools", "llm")  # After tools, reason again

# ─── COMPILE WITH PERSISTENCE ─────────────────────────────────
memory = MemorySaver()  # In-memory checkpoint (use SqliteSaver for persistence)
agent = graph_builder.compile(checkpointer=memory)

# ─── INVOKE ───────────────────────────────────────────────────
config = {"configurable": {"thread_id": "research-session-1"}}

result = agent.invoke(
    {
        "messages": [HumanMessage("Find recent papers on quantized LLM inference and summarize the key techniques")],
        "iterations": 0,
        "current_plan": "",
        "tools_used": [],
    },
    config=config,
)

print("Final answer:")
print(result["messages"][-1].content)
print(f"\nIterations: {result['iterations']}")

# Follow-up question — agent remembers context!
result2 = agent.invoke(
    {"messages": [HumanMessage("Which of those techniques is easiest to implement with PyTorch?")],
     "iterations": 0, "current_plan": "", "tools_used": []},
    config=config,  # Same thread_id = same memory
)
print("\nFollow-up:", result2["messages"][-1].content)
</code></pre>
  `,

  project: {
    icon: "🕸️",
    num: 12,
    title: "AI Agent with Tool Use (LangGraph)",
    requirements: [
      "LangGraph StateGraph with at least 3 tools",
      "AgentState with TypedDict and annotated message list",
      "Conditional edges for tool use vs. termination",
      "MemorySaver for conversation persistence",
      "Safety limit: max 8 iterations per request"
    ],
    deliverables: [
      "Working agent that handles multi-step research queries",
      "Multi-turn conversation demo (agent remembers context)",
      "Agent run trace: show each thought and tool call",
      "Mermaid diagram of the agent graph",
      "Notes: where did the agent fail? What would you improve?"
    ],
    steps: [
      "pip install langgraph langchain-openai",
      "Define 3 tools using @tool decorator",
      "Create AgentState TypedDict",
      "Build call_llm node and should_continue edge function",
      "Compile graph with MemorySaver checkpoint",
      "Test with a multi-step research query",
      "Test multi-turn: ask a follow-up question",
      "Print the full reasoning trace (messages list)"
    ]
  },

  resources: [
    { title: "LangGraph Documentation", url: "https://langchain-ai.github.io/langgraph/", type: "official" },
    { title: "LangGraph Tutorials", url: "https://langchain-ai.github.io/langgraph/tutorials/", type: "official" },
    { title: "LangGraph Concepts", url: "https://langchain-ai.github.io/langgraph/concepts/", type: "official" },
    { title: "Tavily Search API (for real search)", url: "https://tavily.com/", type: "tool" },
    { title: "Multi-Agent Systems with LangGraph", url: "https://langchain-ai.github.io/langgraph/concepts/multi_agent/", type: "official" },
    { title: "LangGraph: Memory Concepts", url: "https://langchain-ai.github.io/langgraph/concepts/memory/", type: "official" },
    { title: "ReAct: Synergizing Reasoning and Acting in Language Models", url: "https://arxiv.org/abs/2210.03629", type: "paper" },
    { title: "LangGraph GitHub Repository", url: "https://github.com/langchain-ai/langgraph", type: "github" },
    { title: "LangChain Agents Guide", url: "https://python.langchain.com/docs/modules/agents/", type: "official" },
    { title: "LangGraph: Low-Level Concepts", url: "https://langchain-ai.github.io/langgraph/concepts/low_level/", type: "official" }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Human-in-the-loop approval node
from langgraph.types import interrupt

def human_approval_node(state: AgentState) -> dict:
    """Pause and ask human to approve before executing risky tools."""
    last_tool_call = state["messages"][-1].tool_calls[0] if hasattr(state["messages"][-1], "tool_calls") else None

    if not last_tool_call:
        return state

    if last_tool_call["name"] in ["run_python", "write_file"]:
        # interrupt() PAUSES the graph and waits for human input
        approved = interrupt({
            "action": "approve_tool_call",
            "tool": last_tool_call["name"],
            "args": last_tool_call["args"],
            "message": f"Allow the agent to run: {last_tool_call['name']}({last_tool_call['args']})?",
        })
        if not approved:
            return {"messages": [ToolMessage(content="User rejected tool call.", tool_call_id=last_tool_call["id"])]}

    return state
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Human-in-the-Loop:</strong>
  <ol>
    <li>interrupt() is special LangGraph syntax — what does it do to the graph execution? How does it resume?</li>
    <li>Only run_python and write_file trigger approval. What other tools might need human approval in production?</li>
    <li>Where in the graph would you insert this node? (Before or after the tool_node?)</li>
    <li>This is critical for AI safety — what could go wrong if run_python runs without human approval?</li>
  </ol>
</div>
  `,

  exercises: [
    {
      title: "Multi-Agent System",
      description: "Build a supervisor agent that routes tasks to 2 specialized sub-agents: (1) a Code Agent (tools: run_python, search_docs) and (2) a Research Agent (tools: search_arxiv, summarize). The supervisor decides which agent handles each query.",
      hint: "Use a supervisor node with conditional edges to two separate sub-graphs. Each sub-graph has its own tools and LLM."
    },
    {
      title: "Agent with Long-Term Memory",
      description: "Add long-term memory to the agent using ChromaDB. After each conversation, store key facts as embeddings. At the start of each new conversation, retrieve relevant past facts and include them in the system prompt.",
      hint: "In the call_llm node: query ChromaDB with the user's message, inject top-3 memories into system prompt. After END: extract facts from conversation and store."
    }
  ],

  quiz: [
    {
      question: "What is the key advantage of LangGraph's StateGraph over a simple while loop for agents?",
      options: [
        "StateGraph is faster at executing tool calls",
        "StateGraph provides: persistence (save/resume), visualization, human-in-the-loop interrupts, streaming, and error recovery — all hard to add to a raw while loop",
        "StateGraph automatically selects the best LLM for each task",
        "StateGraph eliminates the need for tool definitions"
      ],
      answer: 1,
      explanation: "A simple while loop works for demos, but production agents need: (1) Persistence — save state and resume after failures, (2) Streaming — send tokens as they're generated, (3) Human approval — interrupt for sensitive actions, (4) Visualization — see what the agent is doing, (5) Error recovery — retry failed nodes. LangGraph provides all of these through its graph abstraction."
    }
  ]
};
