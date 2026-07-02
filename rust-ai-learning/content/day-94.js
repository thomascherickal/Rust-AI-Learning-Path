// ═══════════════════════════════════════════════════════════════
// DAY 94 — Multi-Agent Orchestration: CrewAI, AutoGen & Swarm Patterns
// Phase 9, Week 19 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 94, phase: 9, week: 19,
  weekday: "Thursday",
  type: "lesson",
  title: "Day 94: Multi-Agent Orchestration — CrewAI, AutoGen & Swarm Patterns",
  shortTitle: "Multi-Agent Orchestration",
  description: "Coordinate teams of specialised agents: role-based crews with CrewAI, conversable agents with AutoGen, supervisor/worker hierarchies, and lightweight handoff patterns for agent swarms.",
  topics: ["crewai", "autogen", "swarm-pattern", "role-based-agents", "agent-handoffs", "supervisor-pattern"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Explain why multi-agent systems outperform single monolithic agents on complex, multi-skill tasks",
    "Build a role-based agent crew with CrewAI (sequential and hierarchical processes)",
    "Build a conversable multi-agent system with AutoGen's GroupChat pattern",
    "Compare the supervisor/worker pattern against a peer-to-peer swarm/handoff pattern",
    "Design explicit handoff protocols so agents transfer control and context cleanly",
    "Identify when multi-agent adds value versus when it merely adds cost and coordination overhead"
  ],

  theory: `<h3>Why Multiple Agents Instead of One Bigger Prompt?</h3>
<p>A single agent juggling "research this, then write code, then review the code, then edit the copy" tends to blur roles: context from one sub-task leaks into and confuses another, and a single system prompt trying to cover all skills produces mediocre results at each. Multi-agent orchestration assigns each role its own <strong>system prompt, tool set, and context window</strong>, closer to how a human team divides labor — a researcher doesn't also need to know how to format the final slide deck.</p>

<table class="comparison-table">
  <tr><th>Single Agent</th><th>Multi-Agent Crew</th></tr>
  <tr><td>One system prompt covering all skills</td><td>Each agent has a focused, role-specific system prompt</td></tr>
  <tr><td>One shared context window accumulates everything</td><td>Each agent's context stays scoped to its sub-task</td></tr>
  <tr><td>Hard to parallelize sub-tasks</td><td>Independent agents can run concurrently</td></tr>
  <tr><td>Cheaper, simpler, fewer moving parts to debug</td><td>Higher token cost and coordination complexity</td></tr>
  <tr><td>Good for: single well-defined tasks</td><td>Good for: tasks with clearly separable specialist roles</td></tr>
</table>

<div class="info-box important">⚠️ <strong>Multi-agent is not free.</strong> Every agent-to-agent handoff costs tokens (re-explaining context) and adds a failure surface (miscommunication between agents). Only split into multiple agents when the roles are genuinely distinct — splitting a simple task into 4 "agents" usually just adds latency and cost with no quality gain.</div>

<h3>1. CrewAI: Role-Based Crews</h3>
<p>CrewAI organizes agents around <strong>roles</strong> (e.g. Researcher, Writer, Editor), each with a goal, backstory, and tool set, coordinated by a <strong>process</strong> — sequential (each agent's output feeds the next) or hierarchical (a manager agent delegates and reviews).</p>

<pre><code class="language-python">from crewai import Agent, Task, Crew, Process
from crewai_tools import SerperDevTool

search_tool = SerperDevTool()

researcher = Agent(
    role="Senior Research Analyst",
    goal="Find accurate, up-to-date information on the given topic",
    backstory="You are a meticulous researcher who always cites sources.",
    tools=[search_tool],
    verbose=True,
)

writer = Agent(
    role="Technical Writer",
    goal="Turn research findings into a clear, well-structured article",
    backstory="You write for engineers who value precision over flourish.",
    verbose=True,
)

editor = Agent(
    role="Editor",
    goal="Catch factual inconsistencies and improve clarity",
    backstory="You are a strict editor who rejects unsupported claims.",
    verbose=True,
)

research_task = Task(
    description="Research the current state of {topic}. Include specific facts and figures.",
    expected_output="A bullet list of 8-10 researched facts with sources.",
    agent=researcher,
)

write_task = Task(
    description="Write a 500-word article on {topic} using the research findings.",
    expected_output="A well-structured 500-word markdown article.",
    agent=writer,
    context=[research_task],
)

edit_task = Task(
    description="Review the article for factual accuracy against the research and improve clarity.",
    expected_output="The final, edited markdown article.",
    agent=editor,
    context=[research_task, write_task],
)

crew = Crew(
    agents=[researcher, writer, editor],
    tasks=[research_task, write_task, edit_task],
    process=Process.sequential,
)

result = crew.kickoff(inputs={"topic": "on-device LLM inference in 2026"})
print(result)</code></pre>

<h3>2. Hierarchical Process: Supervisor Delegation</h3>
<pre><code class="language-python">manager = Agent(
    role="Project Manager",
    goal="Coordinate the research, writing, and editing agents to produce a final article",
    backstory="You delegate work and only step in when quality is insufficient.",
    allow_delegation=True,
)

crew = Crew(
    agents=[researcher, writer, editor],
    tasks=[research_task, write_task, edit_task],
    process=Process.hierarchical,
    manager_agent=manager,   # manager dynamically assigns and re-assigns tasks
)</code></pre>

<h3>3. AutoGen: Conversable Agents and GroupChat</h3>
<p>AutoGen models agents as participants in a <strong>conversation</strong> rather than a fixed pipeline. Agents (including a special <code>UserProxyAgent</code> that can execute code or ask for human input) exchange messages in a shared chat, and a <code>GroupChatManager</code> decides who speaks next — enabling more dynamic, back-and-forth collaboration than a strict sequential pipeline.</p>

<pre><code class="language-python">from autogen import AssistantAgent, UserProxyAgent, GroupChat, GroupChatManager

config_list = [{"model": "gpt-4o", "api_key": "..."}]

coder = AssistantAgent(
    name="Coder",
    system_message="You write correct, tested Python code. Explain your reasoning briefly.",
    llm_config={"config_list": config_list},
)

reviewer = AssistantAgent(
    name="Reviewer",
    system_message="You review code for bugs, style, and edge cases. Be specific and terse.",
    llm_config={"config_list": config_list},
)

executor = UserProxyAgent(
    name="Executor",
    human_input_mode="NEVER",
    code_execution_config={"work_dir": "coding", "use_docker": True},  # sandboxed execution
)

groupchat = GroupChat(agents=[coder, reviewer, executor], messages=[], max_round=12)
manager = GroupChatManager(groupchat=groupchat, llm_config={"config_list": config_list})

executor.initiate_chat(
    manager,
    message="Write a Python function to deduplicate a list while preserving order, "
            "have it reviewed, then execute the tests.",
)</code></pre>

<h3>4. Swarm / Handoff Pattern</h3>
<p>The swarm pattern (popularized by OpenAI's experimental Swarm framework and formalized in the Agents SDK's handoff mechanism) uses lightweight, stateless <strong>handoffs</strong>: any agent can transfer control to another agent by returning a special handoff object, passing along shared context. There is no central manager — control simply moves to whichever agent is best suited for the current sub-task, similar to a customer service call being transferred between departments.</p>

<pre><code class="language-python"># Conceptual swarm-style handoff (framework-agnostic pseudocode)
def triage_agent(message, context):
    if "billing" in message.lower():
        return Handoff(to=billing_agent, context=context)
    if "technical" in message.lower():
        return Handoff(to=tech_support_agent, context=context)
    return respond_directly(message, context)

def billing_agent(message, context):
    # Has its own tools (refund_api, invoice_lookup) and system prompt
    if needs_technical_help(message):
        return Handoff(to=tech_support_agent, context=context)
    return resolve_billing_issue(message, context)</code></pre>

<h3>Orchestration Pattern Comparison</h3>
<table class="comparison-table">
  <tr><th>Pattern</th><th>Control Flow</th><th>Best For</th><th>Framework Examples</th></tr>
  <tr><td>Sequential pipeline</td><td>Fixed order: A → B → C</td><td>Well-defined multi-stage workflows (research → write → edit)</td><td>CrewAI Process.sequential, LangChain chains</td></tr>
  <tr><td>Supervisor/hierarchical</td><td>Manager dynamically assigns and re-assigns tasks to workers</td><td>Tasks needing dynamic re-planning or quality gating</td><td>CrewAI Process.hierarchical, LangGraph supervisor pattern</td></tr>
  <tr><td>Conversable / GroupChat</td><td>Agents converse freely; a chat manager picks next speaker</td><td>Iterative collaboration (code + review + test cycles)</td><td>AutoGen GroupChat</td></tr>
  <tr><td>Swarm / handoff</td><td>Any agent can hand off control to any other; no central manager</td><td>Customer-support style triage, loosely coupled specialist agents</td><td>OpenAI Swarm, OpenAI Agents SDK handoffs</td></tr>
</table>

<h3>Shared State and Context Passing</h3>
<p>Regardless of pattern, the hardest engineering problem in multi-agent systems is <strong>what context to pass at each handoff</strong>. Passing too little forces the receiving agent to re-derive information (wasteful, error-prone); passing too much bloats every agent's context window with irrelevant history. The common solution is a structured shared-state object (not raw conversation history) that each agent reads from and writes specific fields to — this is the approach used in LangGraph's typed state graphs and is the foundation for Day 95's handoff project.</p>`,

  exercises: [
    {
      title: "Build a 3-Agent CrewAI Sequential Pipeline",
      description: "Implement the researcher → writer → editor CrewAI pipeline above on a topic of your choice. Run it twice: once as Process.sequential, once as Process.hierarchical with a manager agent. Compare the final article quality and the total number of LLM calls/tokens used in each mode.",
      hint: "Hierarchical mode typically uses more tokens (the manager makes extra delegation/review calls) but can catch and correct a bad intermediate output that sequential mode would just pass through unchanged. Note any case where hierarchical mode actually changed the outcome."
    },
    {
      title: "Build an AutoGen Coder/Reviewer/Executor Loop",
      description: "Implement the AutoGen GroupChat example above with a real coding task (e.g. 'implement and test a binary search function with edge cases'). Observe the conversation transcript: does the Reviewer agent catch real bugs the Coder introduces? Try deliberately weakening the Coder's system prompt to introduce an off-by-one error and confirm the Reviewer catches it.",
      hint: "Set max_round high enough (10-15) that the reviewer and coder can go back and forth at least twice before the executor runs final tests. Use use_docker=True or an equivalent sandbox for code_execution_config — never disable sandboxing for code execution."
    },
    {
      title: "Design a Handoff Protocol for a Support Triage Swarm",
      description: "Design (in code or pseudocode) a 3-agent swarm: a Triage agent, a Billing agent, and a Technical Support agent. Define the exact shared-state schema passed on every handoff (e.g. {conversation_history, customer_id, issue_category, resolved: bool}). Write 5 test conversations and trace which agent handles each and why.",
      hint: "The key design decision is what NOT to pass — e.g. should the Technical Support agent see the full billing conversation history, or just a one-line summary ('customer's refund was already processed')? Justify your choice in terms of context window cost vs information loss."
    }
  ],

  resources: [
    { title: "CrewAI Documentation", url: "https://docs.crewai.com/", type: "official" },
    { title: "AutoGen Documentation", url: "https://microsoft.github.io/autogen/", type: "official" },
    { title: "AutoGen — Multi-Agent Conversation Framework (Wu et al., 2023)", url: "https://arxiv.org/abs/2308.08155", type: "article" },
    { title: "OpenAI Swarm — Official GitHub Repository (educational multi-agent framework)", url: "https://github.com/openai/swarm", type: "docs" },
    { title: "OpenAI Agents SDK — Handoffs Documentation", url: "https://openai.github.io/openai-agents-python/handoffs/", type: "official" },
    { title: "LangGraph — Multi-Agent Systems Concepts", url: "https://langchain-ai.github.io/langgraph/concepts/multi_agent/", type: "official" },
    { title: "CrewAI — Official GitHub Repository", url: "https://github.com/crewAIInc/crewAI", type: "docs" },
    { title: "AutoGen — Official GitHub Repository", url: "https://github.com/microsoft/autogen", type: "docs" },
    { title: "Anthropic — Building Effective Agents (Orchestrator-Workers section)", url: "https://www.anthropic.com/research/building-effective-agents", type: "official" },
    { title: "LangGraph — Supervisor Multi-Agent Tutorial", url: "https://langchain-ai.github.io/langgraph/tutorials/multi_agent/agent_supervisor/", type: "official" }
  ],

  quiz: [
    {
      question: "A team is building an agent to 'answer customer emails'. The task is a single well-defined classification + response step with no distinct specialist skills required. Should they use a multi-agent crew (researcher/writer/editor roles) or a single agent?",
      options: [
        "Always use multi-agent — more agents always produces higher-quality output",
        "A single agent is more appropriate here — the task doesn't have genuinely separable specialist roles, so splitting it into multiple agents would add token cost, latency, and coordination failure surface without a quality benefit",
        "It doesn't matter, they cost the same either way",
        "Multi-agent should only be used for coding tasks, never for text tasks"
      ],
      answer: 1,
      explanation: "Multi-agent orchestration pays off when a task decomposes into genuinely distinct specialist roles (e.g. research vs. writing vs. editing, each benefiting from a focused system prompt and scoped context). A single well-defined classification+response task doesn't have that structure, so introducing multiple agents would only add overhead — extra handoff tokens, more failure points, higher latency — without improving quality."
    },
    {
      question: "What is the key structural difference between CrewAI's Process.hierarchical pattern and the swarm/handoff pattern?",
      options: [
        "Hierarchical mode uses more expensive models than swarm mode",
        "In hierarchical mode a manager agent centrally assigns and reviews work across all worker agents, while in swarm/handoff mode there is no central manager — any agent can transfer control directly to any other agent it deems appropriate",
        "Swarm mode cannot use tools, only hierarchical mode can",
        "They are identical patterns with different names"
      ],
      answer: 1,
      explanation: "Hierarchical orchestration is centralized: a manager/supervisor agent decides which worker handles which task and can review/re-assign work. Swarm/handoff orchestration is decentralized: control passes directly between peer agents via explicit handoff calls, with no single agent maintaining overall coordination authority — closer to a call being transferred between departments than a manager assigning tasks."
    }
  ]
};
