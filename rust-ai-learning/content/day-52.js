export default {
  day: 52, date: "2026-08-18", phase: 3, week: 11, weekday: "Tuesday",
  type: "lesson", title: "Advanced AI Engineering: Multi-Agent Orchestration",
  shortTitle: "Multi-Agent Systems", difficulty: "expert",
  estimatedTime: "4 hours", techPills: ["python", "ai"],
  topics: ["multi-agent", "orchestration", "crewai", "autogen", "agent-communication", "workflows"],
  description: "Design and build multi-agent AI systems where specialized agents collaborate on complex tasks using CrewAI and AutoGen frameworks.",

  objectives: [
    "Understand the multi-agent architecture pattern and when to use it",
    "Build a CrewAI crew with specialized agents and defined roles",
    "Orchestrate complex workflows with task dependencies in CrewAI",
    "Create conversable agents with Microsoft AutoGen",
    "Implement agent memory, tool use, and inter-agent communication",
    "Design robust multi-agent systems with error handling and observability"
  ],

  theory: `
<h3>Multi-Agent Systems: Why and When</h3>
<p>A single LLM context has limits. Multi-agent systems overcome this by decomposing complex tasks across specialized agents that each focus on one domain, then synthesize results — like a team of experts vs. one generalist.</p>

<pre><code class="language-bash">pip install crewai crewai-tools pyautogen langchain-openai</code></pre>

<h3>CrewAI: Role-Based Agent Orchestration</h3>
<pre><code class="language-python">from crewai import Agent, Task, Crew, Process
from crewai_tools import SerperDevTool, FileWriterTool
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.1)

# ── Define Specialized Agents ──────────────────────────────────
researcher = Agent(
    role="Senior Research Analyst",
    goal="Find accurate, up-to-date technical information on AI topics",
    backstory=(
        "You are an expert AI researcher with 10 years of experience. "
        "You excel at finding authoritative sources and synthesizing complex information."
    ),
    tools=[SerperDevTool()],
    llm=llm,
    verbose=True,
    max_iter=5,          # Prevent runaway loops
    memory=True,         # Remember context across tasks
)

writer = Agent(
    role="Technical Writer",
    goal="Transform research into clear, developer-friendly documentation",
    backstory=(
        "You write technical content that developers love: precise, with real code examples, "
        "no fluff. You turn dense research into actionable guides."
    ),
    tools=[FileWriterTool()],
    llm=llm,
    verbose=True,
    memory=True,
)

reviewer = Agent(
    role="Senior Engineer Reviewer",
    goal="Ensure technical accuracy and code quality in all documentation",
    backstory=(
        "You are a principal engineer who reviews everything critically. "
        "You catch errors, suggest improvements, and ensure code examples actually work."
    ),
    llm=llm,
    verbose=True,
    allow_delegation=True,   # Can delegate sub-tasks back to other agents
)
</code></pre>

<pre><code class="language-python"># ── Define Tasks with Dependencies ────────────────────────────
research_task = Task(
    description=(
        "Research the latest developments in {topic}. Find: "
        "1) Key papers published in the last 6 months, "
        "2) Production use cases from major companies, "
        "3) Common pitfalls and how to avoid them. "
        "Produce a structured research brief."
    ),
    expected_output="A 500-word research brief with bullet points and source URLs.",
    agent=researcher,
    output_file="research_brief.md",
)

writing_task = Task(
    description=(
        "Using the research brief, write a comprehensive developer tutorial on {topic}. "
        "Include: working code examples, step-by-step instructions, a troubleshooting section. "
        "Target audience: senior engineers new to this topic."
    ),
    expected_output="A 1500-word technical tutorial with runnable code examples.",
    agent=writer,
    context=[research_task],   # Receives research_task output as context
    output_file="tutorial.md",
)

review_task = Task(
    description=(
        "Review the tutorial for technical accuracy. Check: "
        "1) All code examples run without errors, "
        "2) Technical claims are accurate per the research brief, "
        "3) No missing steps. Provide a revised final version."
    ),
    expected_output="Final, polished tutorial with review notes and corrections applied.",
    agent=reviewer,
    context=[research_task, writing_task],
)

# ── Assemble and Run the Crew ──────────────────────────────────
crew = Crew(
    agents=[researcher, writer, reviewer],
    tasks=[research_task, writing_task, review_task],
    process=Process.sequential,   # Tasks run in order; use Process.hierarchical for manager
    verbose=True,
    memory=True,                  # Shared crew memory
    embedder={
        "provider": "openai",
        "config": {"model": "text-embedding-3-small"}
    }
)

result = crew.kickoff(inputs={"topic": "Retrieval-Augmented Generation with FAISS"})
print(result.raw)
print(f"\\nTokens used: {result.token_usage}")
</code></pre>

<h3>Hierarchical Process: Manager Agent</h3>
<pre><code class="language-python">from crewai import Crew, Process, Agent

# Manager doesn't need tools — it orchestrates
manager = Agent(
    role="Project Manager",
    goal="Decompose complex projects and delegate to specialists optimally",
    backstory="You are a tech lead who knows when to delegate and how to synthesize results.",
    llm=llm,
    allow_delegation=True,
)

crew = Crew(
    agents=[researcher, writer, reviewer],
    tasks=[research_task, writing_task, review_task],
    process=Process.hierarchical,
    manager_agent=manager,       # Manager decides task order and delegation
    verbose=True,
)
</code></pre>

<h3>Microsoft AutoGen: Conversable Agents</h3>
<pre><code class="language-python">import autogen

config_list = [{"model": "gpt-4o-mini", "api_key": "YOUR_KEY"}]
llm_config = {"config_list": config_list, "temperature": 0.1, "seed": 42}

# ── Core AutoGen Pattern: AssistantAgent + UserProxyAgent ──────
assistant = autogen.AssistantAgent(
    name="AI_Engineer",
    system_message=(
        "You are an expert AI engineer. Write clean Python code. "
        "Always add error handling. Explain your design decisions."
    ),
    llm_config=llm_config,
)

# UserProxy executes code locally (dangerous without sandboxing — use Docker)
user_proxy = autogen.UserProxyAgent(
    name="Developer",
    human_input_mode="NEVER",   # Fully autonomous
    max_consecutive_auto_reply=10,
    is_termination_msg=lambda x: "TASK_COMPLETE" in x.get("content", ""),
    code_execution_config={
        "work_dir": "autogen_workspace",
        "use_docker": False,    # Set True in production!
    },
)

user_proxy.initiate_chat(
    assistant,
    message="Build a Python function that chunks text into overlapping windows for RAG. Test it with a 500-word sample.",
)
</code></pre>

<pre><code class="language-python"># ── Group Chat: Multiple Specialized Agents Discussing ─────────
code_agent = autogen.AssistantAgent(
    name="Coder",
    system_message="Write Python code. No explanations — just clean code.",
    llm_config=llm_config,
)

critic_agent = autogen.AssistantAgent(
    name="Critic",
    system_message="Find bugs and edge cases in code. Be specific. Suggest fixes.",
    llm_config=llm_config,
)

docs_agent = autogen.AssistantAgent(
    name="DocWriter",
    system_message="Write docstrings and README sections for code. Be concise.",
    llm_config=llm_config,
)

group_chat = autogen.GroupChat(
    agents=[user_proxy, code_agent, critic_agent, docs_agent],
    messages=[],
    max_round=12,
    speaker_selection_method="auto",  # LLM decides who speaks next
)

manager = autogen.GroupChatManager(
    groupchat=group_chat,
    llm_config=llm_config,
)

user_proxy.initiate_chat(
    manager,
    message="Build and document a retry decorator with exponential backoff. Code → Review → Docs.",
)
</code></pre>

<h3>Custom Tool Use in CrewAI</h3>
<pre><code class="language-python">from crewai.tools import BaseTool
from pydantic import BaseModel, Field
import httpx

class WebFetchInput(BaseModel):
    url: str = Field(description="URL to fetch")

class WebFetchTool(BaseTool):
    name: str = "web_fetch"
    description: str = "Fetch the content of a URL. Use for reading documentation or papers."
    args_schema: type[BaseModel] = WebFetchInput

    def _run(self, url: str) -> str:
        try:
            resp = httpx.get(url, timeout=10, follow_redirects=True)
            resp.raise_for_status()
            # Return first 2000 chars — context limit awareness
            return resp.text[:2000]
        except Exception as e:
            return f"Error fetching {url}: {e}"

# Attach to agent
researcher_with_fetch = Agent(
    role="Deep Researcher",
    goal="Read actual documentation and papers, not just summaries",
    backstory="You always read the primary source before synthesizing.",
    tools=[WebFetchTool(), SerperDevTool()],
    llm=llm,
)
</code></pre>
  `,

  exercises: [
    {
      title: "Code Review Multi-Agent Pipeline",
      description: "Build a 3-agent CrewAI crew that reviews Python code: Agent 1 (SecurityAnalyst) scans for OWASP vulnerabilities, Agent 2 (PerformanceEngineer) identifies bottlenecks, Agent 3 (SeniorDev) synthesizes both reports into prioritized action items. Test on a 100-line Flask endpoint that has intentional vulnerabilities.",
      hint: "Use Process.sequential with context passing. The synthesizer agent gets context=[security_task, perf_task]. Each agent's backstory shapes HOW it analyzes — be specific."
    },
    {
      title: "AutoGen Pair Programming Bot",
      description: "Create an AutoGen group chat with 3 agents: Planner (breaks tasks into steps), Coder (writes code per step), Tester (writes pytest tests for each function). Wire them so Tester's failures loop back to Coder for fixes. Implement a stopping condition: done when all tests pass.",
      hint: "Set is_termination_msg to check for 'All tests passed'. Use max_consecutive_auto_reply=15. The Tester agent should run tests with subprocess and report exit codes."
    }
  ],

  resources: [
    { title: "CrewAI Documentation", url: "https://docs.crewai.com/", type: "official" },
    { title: "AutoGen Documentation", url: "https://microsoft.github.io/autogen/", type: "official" },
    { title: "CrewAI GitHub", url: "https://github.com/joaomdmoura/crewAI", type: "official" },
    { title: "AutoGen Examples", url: "https://github.com/microsoft/autogen/tree/main/notebook", type: "article" },
    { title: "Multi-Agent Design Patterns", url: "https://www.anthropic.com/research/building-effective-agents", type: "article" }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Self-healing agent with retry and introspection
from crewai import Agent, Task, Crew
from crewai.tools import BaseTool
import json

class SelfEvalTool(BaseTool):
    name: str = "self_evaluate"
    description: str = "Evaluate your own output quality on a 1-10 scale with reasoning."

    def _run(self, output: str, criteria: str) -> str:
        # In production this calls another LLM judge
        return json.dumps({"score": 8, "feedback": "Good but missing error handling", "passed": True})

validator = Agent(
    role="Output Validator",
    goal="Ensure every output meets quality standards before delivery",
    backstory="You are obsessively quality-focused. Nothing ships without passing your review.",
    tools=[SelfEvalTool()],
    llm=llm,
    max_retry_limit=3,     # Auto-retries task if output fails validation
)
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Self-Healing Agent:</strong>
  <ol>
    <li>max_retry_limit=3 — what triggers a retry? What happens if all 3 retries fail?</li>
    <li>SelfEvalTool calls "another LLM judge" in production — what's the problem with using the same model to judge its own output?</li>
    <li>The criteria parameter isn't passed from Task context — how would you wire task-specific evaluation criteria to this tool?</li>
    <li>What's the difference between CrewAI's Process.sequential and Process.hierarchical in terms of failure recovery?</li>
  </ol>
</div>
  `,

  quiz: [{
    question: "When should you use a multi-agent system instead of a single LLM with a long prompt?",
    options: [
      "Always — multi-agent systems are always better than single prompts",
      "When the task genuinely decomposes into distinct specialist roles that benefit from independent reasoning, when parallel execution saves time, or when a single context window is insufficient. Single-agent is better for simple, short tasks — multi-agent overhead (latency, cost, complexity) only pays off on genuinely complex workflows.",
      "Only when you have more than 1000 tokens of context",
      "Multi-agent is only for code generation tasks"
    ],
    answer: 1,
    explanation: "The multi-agent pattern shines when: (1) tasks naturally decompose (research → write → review), (2) parallel execution speeds things up, (3) specialist 'roles' meaningfully improve quality via different system prompts, (4) the task exceeds context limits. For simple Q&A or short tasks, multi-agent adds latency, cost, and failure modes without benefit. Always start with a single agent and scale up when you hit a clear ceiling."
  }]
};
