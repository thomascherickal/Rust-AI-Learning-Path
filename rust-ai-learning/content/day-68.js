// ═══════════════════════════════════════════════════════════════
// DAY 68 — Lesson: Agentic AI Systems at Scale
// Phase 5, Week 14 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 68, phase: 5, week: 14,
  weekday: "Thursday",
  type: "lesson",
  title: "Agentic AI Systems at Scale: Multi-Agent Orchestration, Memory & Planning",
  shortTitle: "Agentic AI Systems",
  description: "Build production-grade multi-agent systems: orchestrator-worker patterns, long-horizon planning, hierarchical memory, tool use, and agent debugging with trace visualization.",
  topics: ["multi-agent", "orchestrator-worker", "react-agent", "tool-use", "long-horizon-planning", "agent-memory", "autogen"],
  estimatedTime: "4 hours",
  difficulty: "expert",
  techPills: ["python", "ai", "llm"],

  objectives: [
    "Implement the ReAct (Reasoning + Acting) agent loop from scratch: observe → think → act → observe cycle with tool execution",
    "Build a multi-agent orchestrator-worker system: a planner agent decomposes goals into subtasks, worker agents execute them in parallel, a critic agent validates results",
    "Design a hierarchical memory system: sensory buffer (last 5 turns), working memory (current task context), episodic memory (past task outcomes, vector DB), semantic memory (domain facts, knowledge graph)",
    "Apply the Plan-and-Execute pattern for long-horizon tasks: generate a complete plan before execution, revise the plan when execution results reveal unexpected outcomes",
    "Debug agent failures with trace visualization: build a tree view of agent actions and their outcomes to identify where agents go wrong",
    "Implement agent safety: budget limits (max steps, max cost), tool allowlisting, output validation before acting on agent decisions"
  ],

  theory: `<h3>1. The ReAct Agent Loop</h3>
<p>ReAct (Yao et al. 2022) formalises the agent loop as Thought → Action → Observation cycles. The key insight: interleaving reasoning (Thought) with action (Action) allows the agent to adapt its plan based on real-world feedback, rather than executing a fixed plan blindly.</p>

<pre><code class="language-python">from openai import OpenAI
import json, re
from typing import Callable

client = OpenAI()

class ReActAgent:
    """
    A minimal ReAct agent that interleaves reasoning and tool execution.
    Thought: "I should look up the current price of Bitcoin"
    Action: {"tool": "web_search", "query": "Bitcoin price today"}
    Observation: "Bitcoin is currently trading at $67,432"
    Thought: "Now I can answer the question"
    Final Answer: "Bitcoin is currently $67,432"
    """
    def __init__(self, tools: dict[str, Callable], max_steps: int = 10):
        self.tools     = tools
        self.max_steps = max_steps
        self.system_prompt = self._build_system_prompt()
    
    def _build_system_prompt(self) -> str:
        tool_desc = "\n".join(
            f"- {name}: {fn.__doc__ or 'No description'}"
            for name, fn in self.tools.items()
        )
        return f"""You are a ReAct agent. For each step, output:
Thought: [your reasoning about what to do next]
Action: {{"tool": "tool_name", "args": {{...}}}}

Or when you have the final answer:
Thought: [your reasoning]
Final Answer: [your answer]

Available tools:
{tool_desc}

Always use tools to look up information rather than relying on memory."""
    
    def run(self, user_goal: str) -> str:
        messages = [
            {"role": "system", "content": self.system_prompt},
            {"role": "user",   "content": user_goal},
        ]
        
        for step in range(self.max_steps):
            response = client.chat.completions.create(
                model="gpt-4o",
                messages=messages,
                stop=["Observation:"],   # Stop before observation so we can inject tool results
            ).choices[0].message.content
            
            messages.append({"role": "assistant", "content": response})
            
            # Check for final answer
            if "Final Answer:" in response:
                return response.split("Final Answer:")[-1].strip()
            
            # Parse and execute action
            action_match = re.search(r'Action:\s*(\{.*?\})', response, re.DOTALL)
            if not action_match:
                return f"Agent error: could not parse action in step {step}"
            
            try:
                action = json.loads(action_match.group(1))
                tool_name = action["tool"]
                tool_args = action.get("args", {})
                
                if tool_name not in self.tools:
                    observation = f"Error: tool '{tool_name}' not found. Available: {list(self.tools.keys())}"
                else:
                    observation = self.tools[tool_name](**tool_args)
            except Exception as e:
                observation = f"Tool execution error: {e}"
            
            messages.append({"role": "user", "content": f"Observation: {observation}"})
        
        return "Max steps reached without final answer."

# ── Tool definitions ────────────────────────────────────────────────────────
def web_search(query: str) -> str:
    """Search the web for real-time information."""
    # Production: use Tavily, SerpAPI, or Brave Search API
    return f"[Simulated search results for: {query}]"

def python_repl(code: str) -> str:
    """Execute Python code and return stdout. Use for calculations and data processing."""
    import subprocess
    result = subprocess.run(["python3", "-c", code], capture_output=True, text=True, timeout=10)
    return result.stdout or result.stderr

def read_file(path: str) -> str:
    """Read the contents of a file."""
    try:
        with open(path) as f:
            return f.read()[:2000]   # Limit to 2000 chars
    except Exception as e:
        return f"Error reading file: {e}"

agent = ReActAgent(
    tools={"web_search": web_search, "python_repl": python_repl, "read_file": read_file},
    max_steps=8,
)
result = agent.run("Calculate the compound interest on $10,000 at 5% annual rate over 10 years.")
print(result)</code></pre>

<h3>2. Multi-Agent Orchestrator-Worker Pattern</h3>
<pre><code class="language-python">import asyncio
from dataclasses import dataclass
from typing import Any

@dataclass
class Task:
    id:          str
    description: str
    dependencies: list[str]   # Task IDs that must complete before this one
    status:      str = "pending"   # pending | running | done | failed
    result:      Any = None

class OrchestratorAgent:
    """
    Planner agent that decomposes a goal into tasks and assigns them to workers.
    
    Architecture:
    Goal → Orchestrator → [Task1, Task2, Task3] → Worker1, Worker2, Worker3
                       ↑                                            ↓
                  Critic validates ←←←←←←←← results ←←←←←←←←←←←←←
    """
    def __init__(self, model: str = "gpt-4o"):
        self.model = model
    
    async def plan(self, goal: str) -> list[Task]:
        """Decompose a goal into a dependency-ordered task list."""
        response = client.chat.completions.create(
            model=self.model,
            response_format={"type": "json_object"},
            messages=[{
                "role": "user",
                "content": f"""Decompose this goal into a list of subtasks with dependencies.
Goal: {goal}

Return JSON: {{"tasks": [{{"id": "t1", "description": str, "dependencies": []}}]}}
Rules:
- Each task should be completable by a single LLM agent with web search and python_repl tools
- Specify dependencies as a list of task IDs that must complete first
- Maximum 6 tasks
- Tasks without dependencies can run in parallel"""
            }],
        ).choices[0].message.content
        
        import json
        tasks_data = json.loads(response)["tasks"]
        return [Task(**t) for t in tasks_data]
    
    async def execute_plan(self, goal: str) -> dict:
        tasks = await self.plan(goal)
        results = {}
        
        # Execute tasks respecting dependencies (topological order)
        pending = list(tasks)
        while pending:
            # Find tasks whose dependencies are all complete
            ready = [t for t in pending if all(dep in results for dep in t.dependencies)]
            
            if not ready:
                failed = [t.id for t in pending]
                raise RuntimeError(f"Dependency deadlock for tasks: {failed}")
            
            # Execute ready tasks in parallel
            async def execute_task(task: Task) -> tuple[str, str]:
                worker = WorkerAgent(tools={"web_search": web_search, "python_repl": python_repl})
                # Provide context from completed dependencies
                context = {dep: results[dep] for dep in task.dependencies}
                result = await worker.execute(task.description, context=context)
                return task.id, result
            
            task_results = await asyncio.gather(*[execute_task(t) for t in ready])
            for task_id, result in task_results:
                results[task_id] = result
                pending = [t for t in pending if t.id != task_id]
        
        # Critic validates the final assembled result
        critic = CriticAgent()
        final_answer = await critic.validate_and_synthesize(goal, results)
        return {"goal": goal, "tasks": results, "final_answer": final_answer}

class WorkerAgent:
    def __init__(self, tools: dict): self.agent = ReActAgent(tools=tools)
    async def execute(self, task: str, context: dict) -> str:
        context_str = "\n".join(f"{k}: {v}" for k, v in context.items())
        prompt = f"{task}\n\nContext from previous tasks:\n{context_str}" if context else task
        return self.agent.run(prompt)

class CriticAgent:
    async def validate_and_synthesize(self, goal: str, task_results: dict) -> str:
        task_summary = "\n".join(f"Task {k}: {v[:200]}" for k, v in task_results.items())
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": 
                f"Goal: {goal}\n\nTask results:\n{task_summary}\n\nSynthesize a final answer. Flag any inconsistencies."}]
        ).choices[0].message.content
        return response</code></pre>

<h3>3. Hierarchical Memory System</h3>
<pre><code class="language-python">from collections import deque
import chromadb

class HierarchicalMemory:
    """
    4-level memory architecture mirroring cognitive memory systems.
    """
    def __init__(self):
        # Level 1: Sensory buffer — last 5 turns (current conversation)
        self.sensory_buffer: deque = deque(maxlen=5)
        
        # Level 2: Working memory — current task context (actively maintained)
        self.working_memory: dict = {}
        
        # Level 3: Episodic memory — past task outcomes (vector DB, retrieved by similarity)
        self.episodic_db = chromadb.Client().create_collection("episodes")
        
        # Level 4: Semantic memory — domain facts (structured knowledge)
        self.semantic_memory: dict = {}
    
    def observe(self, role: str, content: str) -> None:
        """Add to sensory buffer."""
        self.sensory_buffer.append({"role": role, "content": content})
    
    def remember_episode(self, task: str, outcome: str, embedding: list[float]) -> None:
        """Store a completed task outcome in episodic memory."""
        import uuid
        self.episodic_db.add(
            documents=[f"Task: {task}\nOutcome: {outcome}"],
            embeddings=[embedding],
            ids=[str(uuid.uuid4())],
        )
    
    def recall_similar_episodes(self, query: str, n: int = 3) -> list[str]:
        """Retrieve similar past task outcomes from episodic memory."""
        query_emb = client.embeddings.create(
            model="text-embedding-3-small", input=query
        ).data[0].embedding
        results = self.episodic_db.query(query_embeddings=[query_emb], n_results=n)
        return results["documents"][0] if results["documents"] else []
    
    def build_context(self, current_query: str) -> str:
        """Build context from all memory levels for the current query."""
        recent  = list(self.sensory_buffer)
        working = "\n".join(f"{k}: {v}" for k, v in self.working_memory.items())
        similar_episodes = self.recall_similar_episodes(current_query)
        
        return f"""Recent conversation: {recent}
Working memory: {working}
Similar past tasks: {similar_episodes}"""</code></pre>`,

  exercises: [
    {
      title: "Implement Plan-and-Execute Agent with Dynamic Replanning",
      description: "Build a PlanAndExecuteAgent that: (1) generates a complete 4-6 step plan before taking any action, (2) executes each step with a ReAct agent, (3) after each step, passes the plan + step result to a 'Replanner' LLM that decides whether to continue with the current plan or revise it given unexpected results, (4) logs: original plan, each step's result, any plan revisions, and the final answer. Test with the goal: 'Research the top 3 Python web frameworks by GitHub stars, compare their performance benchmarks, and write a 200-word recommendation for a startup building a high-traffic API.' The plan should include: research → fetch benchmarks → compare → synthesise. Verify that if step 2 fails (no benchmarks found), the replanner revises to use an alternative approach.",
      hint: "Replanner prompt: 'Original plan: {plan}. Completed steps: {completed}. Current step result: {result}. The remaining plan is: {remaining_plan}. Should we: (A) continue with the next step as planned, (B) revise the remaining plan given this result, or (C) declare the goal complete? Respond with JSON: {\"action\": \"A\"|\"B\"|\"C\", \"revised_plan\": [...] if B}'."
    },
    {
      title: "Build an Agent Debugger with Trace Visualization",
      description: "Extend the ReActAgent to record every step as a trace tree: {step_id, thought, action, observation, parent_step_id, latency_ms, token_count, cost_usd}. After the agent completes, render the trace as an ASCII tree: root → step1 → step2 → ... with each node showing: step type (think/act/observe), abbreviated content, and key metrics. Also build a 'failure analysis' function that: given a failed run (agent returned an error or wrong answer), identifies the first step where the trace diverges from the expected path and prints a diagnosis. Test with: a successful run and a deliberately broken tool (one tool always returns an error) — verify that failure analysis correctly identifies the broken tool as the root cause.",
      hint: "Store trace as a list of TraceNode objects: @dataclass TraceNode with fields above. For ASCII tree: use the 'rich' library's Tree class (pip install rich) which renders beautiful tree structures in terminals. For failure analysis: compare step observations against a pattern library (e.g., 'Error:' in observation → tool failure, 'I cannot' in thought → capability limit, 'Final Answer:' too early → premature termination)."
    }
  ],

  resources: [
    { title: "ReAct: Synergizing Reasoning and Acting in LLMs", url: "https://arxiv.org/abs/2210.03629", type: "article" },
    { title: "AutoGen — Microsoft Multi-Agent Framework", url: "https://microsoft.github.io/autogen/", type: "official" },
    { title: "LangGraph — Stateful Multi-Actor Applications", url: "https://langchain-ai.github.io/langgraph/", type: "official" },
    { title: "CrewAI — Role-Playing Multi-Agent Framework", url: "https://docs.crewai.com/", type: "official" },
    { title: "Cognitive Architectures for Language Agents (CoALA)", url: "https://arxiv.org/abs/2309.02427", type: "article" },
    { title: "Plan-and-Solve Prompting (Wang et al.)", url: "https://arxiv.org/abs/2305.04091", type: "article" },
    { title: "Reflexion: Language Agents with Verbal Reinforcement Learning", url: "https://arxiv.org/abs/2303.11366", type: "article" },
    { title: "Tree of Thoughts: Deliberate Problem Solving with LLMs", url: "https://arxiv.org/abs/2305.10601", type: "article" },
    { title: "LlamaIndex Agents Documentation", url: "https://docs.llamaindex.ai/en/stable/module_guides/deploying/agents/", type: "official" },
    { title: "OpenAI Cookbook — Multi-Agent Orchestration", url: "https://cookbook.openai.com/examples/orchestrating_agents", type: "official" }
  ],

  quiz: [
    {
      question: "In the ReAct agent loop, why does the agent stop generation before 'Observation:' rather than letting it generate a simulated observation?",
      options: [
        "Stopping before Observation reduces token usage and API costs",
        "The stop sequence forces the agent to pause so real tool execution results can be injected — if the agent generated its own observation, it would be hallucinating tool results rather than using actual external information",
        "The model cannot reliably predict tool outputs, so stopping is a workaround for model limitations",
        "The Observation step requires a different model (the tool router) to generate"
      ],
      answer: 1,
      explanation: "This is the architectural core of ReAct. If you let the model continue past 'Observation:', it would generate what it thinks the tool should return — effectively hallucinating the tool's output based on its training data. The whole point of tool use is to ground the agent in real-world information (current search results, actual file contents, real API responses) rather than the model's parametric memory. The stop sequence ['Observation:'] creates the boundary where control returns to the Python orchestrator, which executes the real tool and injects the actual result back into the conversation. This interleaving of model reasoning with real-world action is what makes ReAct agents capable of tasks like looking up current stock prices or reading your actual files."
    },
    {
      question: "In the hierarchical memory architecture, what is the key difference between episodic memory and semantic memory?",
      options: [
        "Episodic memory is stored in a vector database; semantic memory is stored in a relational database",
        "Episodic memory stores specific past experiences (this task, on this date, had this outcome) retrieved by similarity to the current situation; semantic memory stores general, context-independent facts about the domain that apply regardless of specific past interactions",
        "Episodic memory is shared across all agent instances; semantic memory is private to each agent",
        "Episodic memory stores the current conversation; semantic memory stores all past conversations"
      ],
      answer: 1,
      explanation: "The distinction mirrors cognitive psychology's memory taxonomy. Episodic memory is autobiographical: 'Last Tuesday, when I tried to deploy the Docker container, the GPU memory error occurred because the image had the wrong CUDA version.' This is retrieved by similarity to the current situation ('I'm getting a Docker GPU error') and helps the agent avoid repeating past mistakes. Semantic memory is declarative and general: 'CUDA 11.8 is compatible with PyTorch 2.0; CUDA 12.x is compatible with PyTorch 2.1+.' This knowledge is always applicable, regardless of specific past interactions. In practice: episodic memory is often a vector DB (ChromaDB, Pinecone) of past task logs; semantic memory is structured data like a knowledge graph or configuration database that the agent can query."
    }
  ]
};
