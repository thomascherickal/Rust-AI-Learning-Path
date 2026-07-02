// ═══════════════════════════════════════════════════════════════
// DAY 100 — PROJECT 38: Capstone — Production-Grade Autonomous Agent Platform
// Phase 9, Week 20 | Friday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 100, phase: 9, week: 20,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 38: Capstone — Production-Grade Autonomous Agent Platform",
  shortTitle: "Agent Platform Capstone",
  description: "Synthesise Days 91-99 into a deployable agent platform: multi-agent orchestration, persistent memory, tool registry, tracing/observability, an evaluation harness, and a Dockerised deployment.",
  topics: ["agent-platform", "multi-agent-orchestration", "memory-store", "eval-harness", "observability", "deployment"],
  estimatedTime: "5 hours",
  difficulty: "expert",
  techPills: ["python", "ai", "docker"],

  objectives: [
    "Architect a single cohesive platform that integrates orchestration, memory, tools, tracing, evaluation, and deployment from across Phase 9",
    "Implement a multi-agent orchestrator that routes tasks to specialist sub-agents and aggregates their results",
    "Wire in a persistent memory store (episodic + semantic) so the platform retains context and lessons across sessions",
    "Build a tool registry supporting both static tools and dynamically synthesized ones, with sandboxed execution",
    "Integrate full trajectory tracing and your Day 97 evaluation harness so every production run is observable and regression-tested",
    "Containerize and deploy the entire platform with Docker Compose, including a health check and a minimal operations runbook"
  ],

  theory: `<h3>Phase 9 Synthesis: What You've Built</h3>
<p>Over Days 91-99 you built the individual capabilities that make up modern agentic AI systems. The capstone's job is not to learn anything fundamentally new — it's to <strong>integrate</strong> everything into one coherent, deployable system, which is the actual job of an AI engineer building agent products in production.</p>

<table class="comparison-table">
  <tr><th>Phase 9 Day</th><th>Capability</th><th>Role in the Capstone Platform</th></tr>
  <tr><td>91-95 (multi-agent, memory, tools)</td><td>Orchestration, planning, persistent memory, tool use</td><td>The core reasoning/execution engine of every agent in the platform</td></tr>
  <tr><td>96</td><td>Trajectory tracing, benchmarks, failure taxonomy</td><td>Observability layer wrapping every agent run</td></tr>
  <tr><td>97</td><td>LLM-as-judge evaluation harness, regression suite</td><td>The platform's CI/regression gate before any deploy</td></tr>
  <tr><td>98</td><td>Reflexion, Tree-of-Thought, critic agents, voting</td><td>Optional "reliability mode" for high-stakes tasks</td></tr>
  <tr><td>99</td><td>Agentic RAG, browser/computer-use, tool synthesis</td><td>Extended tool surface for real-world information gathering</td></tr>
</table>

<h3>Platform Architecture</h3>
<pre><code class="language-text">                        ┌─────────────────────────┐
  User / API request -->│      Orchestrator        │
                        │  (routes task -> agent)  │
                        └───────────┬─────────────┘
                                    │
          ┌─────────────────────────┼─────────────────────────┐
          │                         │                          │
   ┌──────▼──────┐          ┌───────▼───────┐          ┌───────▼───────┐
   │ Research     │          │ Coding         │          │ Ops/Browser   │
   │ Agent (RAG)  │          │ Agent          │          │ Agent         │
   └──────┬──────┘          └───────┬───────┘          └───────┬───────┘
          │                         │                          │
          └─────────────┬───────────┴─────────────┬────────────┘
                         │                         │
                 ┌───────▼────────┐        ┌───────▼────────┐
                 │ Tool Registry   │        │ Memory Store    │
                 │ (static +       │        │ (episodic +     │
                 │  synthesized,   │        │  semantic,      │
                 │  sandboxed)     │        │  vector-backed) │
                 └────────────────┘        └────────────────┘
                         │                         │
                 ┌───────▼─────────────────────────▼────────┐
                 │   Tracing (Langfuse) + Eval Harness        │
                 │   (Day 96/97) — every run scored & logged  │
                 └────────────────────────────────────────────┘</code></pre>

<h3>1. The Orchestrator</h3>
<p>The orchestrator is a lightweight router: given an incoming task, it classifies which specialist agent(s) should handle it and, for multi-part tasks, decomposes and dispatches sub-tasks, then aggregates results.</p>
<pre><code class="language-python">from enum import Enum

class AgentType(str, Enum):
    RESEARCH = "research"   # agentic RAG over docs + web fallback
    CODING = "coding"       # writes/executes/tests code
    OPS = "ops"             # browser/computer-use for external actions

class Orchestrator:
    def __init__(self, agents: dict[AgentType, "BaseAgent"], memory, tracer):
        self.agents = agents
        self.memory = memory
        self.tracer = tracer

    def handle(self, task: str, session_id: str) -> dict:
        with self.tracer.span("orchestrator_run", input={"task": task}) as span:
            history = self.memory.get_session_context(session_id)
            plan = self.route(task, history)

            results = []
            for sub in plan.sub_tasks:
                agent = self.agents[sub.agent_type]
                result = agent.run(sub.description, context=history)
                results.append(result)
                self.memory.record_episode(session_id, sub.description, result)

            final = self.aggregate(task, results)
            span.update(output={"final": final, "n_subtasks": len(plan.sub_tasks)})
            return final

    def route(self, task: str, history) -> "Plan":
        # LLM call: classify task into 1+ sub-tasks each tagged with an AgentType
        ...</code></pre>

<h3>2. Persistent Memory Store</h3>
<p>The platform needs two memory kinds: <strong>episodic</strong> memory (what happened in this and past sessions — a log of task/result pairs, and any Reflexion-style lessons learned) and <strong>semantic</strong> memory (a vector store of facts/documents the research agent retrieves from).</p>
<pre><code class="language-python">import chromadb
from datetime import datetime

class MemoryStore:
    def __init__(self, persist_dir="./memory_db"):
        self.client = chromadb.PersistentClient(path=persist_dir)
        self.episodic = self.client.get_or_create_collection("episodic")
        self.semantic = self.client.get_or_create_collection("semantic")

    def record_episode(self, session_id: str, task: str, result: dict):
        self.episodic.add(
            documents=[f"Task: {task}\\nResult: {result.get('summary', '')}"],
            metadatas=[{"session_id": session_id, "timestamp": datetime.utcnow().isoformat()}],
            ids=[f"{session_id}-{datetime.utcnow().timestamp()}"],
        )

    def get_session_context(self, session_id: str, k: int = 5) -> list[str]:
        results = self.episodic.query(
            query_texts=[""], where={"session_id": session_id}, n_results=k
        )
        return results["documents"][0] if results["documents"] else []

    def record_lesson(self, task_category: str, lesson: str):
        self.episodic.add(
            documents=[f"Lesson for {task_category}: {lesson}"],
            metadatas=[{"type": "lesson", "category": task_category}],
            ids=[f"lesson-{datetime.utcnow().timestamp()}"],
        )</code></pre>

<h3>3. Tool Registry with Sandboxed Synthesis</h3>
<pre><code class="language-python">class ToolRegistry:
    def __init__(self):
        self._static: dict[str, callable] = {}

    def register(self, name: str, fn: callable):
        self._static[name] = fn

    def get(self, name: str):
        return self._static.get(name)

    def synthesize_tool(self, llm, name: str, description: str) -> callable:
        # See Day 99: generate code in a sandboxed subprocess/container, never inline exec()
        code = llm.run(f"Write a Python function \`{name}(input_data: str) -> str\` that: {description}. Stdlib only.")
        validated = run_in_sandbox_and_validate(code)   # container, no network, timeout, test cases
        if validated:
            self._static[name] = make_sandboxed_callable(code)
            return self._static[name]
        raise ValueError(f"Synthesized tool '{name}' failed validation")

registry = ToolRegistry()
registry.register("web_search", web_search_tool)
registry.register("calculator", calculator_tool)
registry.register("file_read", file_read_tool)
registry.register("browser_navigate", browser_agent_tool)  # Day 99 Playwright agent as a tool</code></pre>

<h3>4. Tracing + Evaluation Gate Wired into Deployment</h3>
<p>Every orchestrator run is traced (Day 96) and, before any new agent/prompt version is deployed, it must pass the Day 97 regression harness. This is the same principle as CI for traditional software, applied to agent behaviour.</p>
<pre><code class="language-python"># deploy.sh (conceptual)
# 1. Run the regression harness against the new agent version
# 2. Only build/push the Docker image if success rate >= threshold
python run_eval.py --agent-version "$NEW_VERSION" --run-id "pre-deploy-$NEW_VERSION" \\
  && python check_gate.py --run-id "pre-deploy-$NEW_VERSION" --threshold 0.85 \\
  && docker build -t agent-platform:"$NEW_VERSION" . \\
  && docker compose up -d</code></pre>

<h3>5. Dockerized Deployment</h3>
<pre><code class="language-yaml"># docker-compose.yml
version: "3.9"
services:
  agent-platform:
    build: .
    ports: ["8000:8000"]
    environment:
      - OPENAI_API_KEY=\${OPENAI_API_KEY}
      - LANGFUSE_PUBLIC_KEY=\${LANGFUSE_PUBLIC_KEY}
      - LANGFUSE_SECRET_KEY=\${LANGFUSE_SECRET_KEY}
    volumes:
      - memory_data:/app/memory_db
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 5s
      retries: 3
    deploy:
      resources:
        limits: { memory: 2G, cpus: "1.5" }

  sandbox-runner:
    image: python:3.11-slim
    network_mode: none
    command: ["sleep", "infinity"]   # attached to on-demand for tool synthesis execution

  dashboard:
    build: ./dashboard
    ports: ["8501:8501"]
    depends_on: [agent-platform]

volumes:
  memory_data:</code></pre>

<h3>Operations Runbook (Minimum Viable)</h3>
<ul>
  <li><strong>Health check:</strong> <code>GET /health</code> returns orchestrator + memory-store + tracer connectivity status</li>
  <li><strong>Rollback:</strong> keep the last 3 Docker image tags; rollback = redeploy previous tag, no data migration needed since memory is version-independent</li>
  <li><strong>Alerting:</strong> success rate from the live-traffic sampled eval (Day 96) drops below threshold for 3 consecutive windows → page on-call</li>
  <li><strong>Cost guardrail:</strong> per-session token/cost cap enforced at the orchestrator level, independent of any individual agent's behaviour</li>
</ul>

<div class="info-box important">⚠️ <strong>This capstone is intentionally an integration exercise, not a from-scratch build.</strong> Reuse your Day 91-99 code directly wherever possible — the goal is proving you can assemble previously-built, independently-tested components into one system that is observable, regression-tested, and deployable, which is the core skill separating "I built an agent demo" from "I can ship an agent platform."</div>`,

  project: {
    icon: "🚀",
    num: 38,
    title: "Capstone — Production-Grade Autonomous Agent Platform",
    requirements: [
      "A multi-agent orchestrator routing tasks to at least 3 specialist agents (research/agentic-RAG, coding, ops/browser)",
      "A persistent memory store (vector-backed) supporting both episodic session history and semantic document retrieval",
      "A tool registry supporting static tools plus at least one sandboxed dynamically-synthesized tool path",
      "Full trajectory tracing (Langfuse or equivalent) on every orchestrator run, plus your Day 97 evaluation harness wired in as a pre-deploy regression gate",
      "A Docker Compose deployment with a health check endpoint, resource limits, and a documented rollback procedure",
      "A written operations runbook covering health checks, alerting thresholds, cost guardrails, and rollback steps"
    ],
    deliverables: [
      "platform/orchestrator.py — task routing and multi-agent dispatch logic",
      "platform/memory.py — episodic + semantic memory store implementation",
      "platform/tools/ — static tool implementations plus the sandboxed synthesis pathway",
      "platform/eval/ — your adapted Day 97 harness with a regression suite covering all 3 specialist agent types",
      "docker-compose.yml + Dockerfile — full deployment configuration with health checks and resource limits",
      "RUNBOOK.md — operations documentation: health checks, alert thresholds, rollback, cost guardrails",
      "A demo recording or transcript of 5 end-to-end tasks each routed to a different agent type, with the corresponding trace visualisations"
    ],
    steps: [
      "Sketch the orchestrator's routing logic: define your 3 specialist AgentType categories and their task classification prompt",
      "Port your Day 93/94-style multi-agent and memory code into a unified MemoryStore with episodic + semantic collections",
      "Port your Day 99 agentic RAG agent, a coding agent (write/execute/test), and a browser/ops agent as the 3 specialists",
      "Wire the Day 99 sandboxed tool-synthesis pathway into the ToolRegistry as an on-demand fallback",
      "Add Langfuse tracing at the orchestrator, agent, and tool-call levels",
      "Port and extend your Day 97 evaluation harness with tasks spanning all 3 agent types; set a regression threshold",
      "Write the Dockerfile, docker-compose.yml, and a /health endpoint; verify `docker compose up` boots the full stack",
      "Write RUNBOOK.md and run the full pre-deploy pipeline: eval gate -> build -> compose up -> smoke test 5 tasks end-to-end"
    ]
  },

  exercises: [
    {
      title: "End-to-End Smoke Test Across All Three Agent Types",
      description: "After deploying the full stack with Docker Compose, run 5 tasks through the live orchestrator: at least one that should route to research/RAG, one to coding, and one to the ops/browser agent. Pull the corresponding traces from Langfuse (or your tracer) and confirm the routing decision, sub-agent execution, and memory writes all appear correctly in the trace tree.",
      hint: "If a task routes to the wrong specialist, inspect the orchestrator's classification prompt output directly rather than guessing — log the raw routing decision JSON before dispatch so misrouting is immediately diagnosable from the trace."
    },
    {
      title: "Simulate and Recover From a Regression",
      description: "Intentionally introduce a regression (e.g., weaken the coding agent's system prompt or remove a tool) and run your pre-deploy pipeline. Confirm the eval gate correctly blocks the deploy. Then perform a rollback to the previous Docker image tag and verify the platform recovers to its prior success rate without any memory-store data loss.",
      hint: "Because the memory store is a separate persistent volume from the application image, a rollback should not require any data migration — this is the point of decoupling state from the deployable artifact. Verify this explicitly rather than assuming it."
    }
  ],

  resources: [
    { title: "Langfuse Docs — Tracing", url: "https://langfuse.com/docs/tracing", type: "official" },
    { title: "LangGraph Docs — Multi-Agent Systems", url: "https://langchain-ai.github.io/langgraph/concepts/multi_agent/", type: "official" },
    { title: "ChromaDB Documentation", url: "https://docs.trychroma.com/", type: "official" },
    { title: "Docker Compose Documentation", url: "https://docs.docker.com/compose/", type: "official" },
    { title: "Docker Docs — Resource Constraints for Containers", url: "https://docs.docker.com/config/containers/resource_constraints/", type: "official" },
    { title: "GAIA Benchmark Paper — Mialon et al., 2023", url: "https://arxiv.org/abs/2311.12983", type: "article" },
    { title: "AgentBench Paper — Liu et al., 2023", url: "https://arxiv.org/abs/2308.03688", type: "article" },
    { title: "A Survey on Evaluation of LLM-based Agents", url: "https://arxiv.org/abs/2503.16416", type: "article" },
    { title: "Anthropic — Building Effective Agents", url: "https://www.anthropic.com/research/building-effective-agents", type: "official" },
    { title: "The Twelve-Factor App (deployment/operations principles)", url: "https://12factor.net/", type: "article" }
  ],

  quiz: [
    {
      question: "In the capstone platform's design, why is the memory store deployed as a separate persistent Docker volume rather than being baked into the application image alongside the orchestrator code?",
      options: [
        "Docker does not allow application code and data to be in the same image under any circumstances",
        "Decoupling state (memory) from the deployable artifact (application image) means a rollback to a previous image version does not lose or require migrating persisted memory data, and new deploys don't need to re-seed memory from scratch",
        "It has no practical benefit, it's simply a stylistic convention",
        "Persistent volumes are required for Docker Compose to function at all"
      ],
      answer: 1,
      explanation: "Separating stateful data (memory store) from the stateless deployable artifact (application code/image) is a standard production practice: it means deploys, rollbacks, and version upgrades of the application logic don't touch persisted data, and the memory store survives across many application version changes without migration steps."
    },
    {
      question: "The capstone wires the Day 97 evaluation harness in as a pre-deploy gate rather than only running it after deployment in production. What is the primary benefit of gating before deploy?",
      options: [
        "Pre-deploy gating is purely a formality with no functional benefit over post-deploy monitoring",
        "It catches regressions on a controlled, version-controlled regression suite before real users are exposed to a degraded agent, whereas post-deploy monitoring only detects problems after they've already affected production traffic",
        "Post-deploy monitoring is unnecessary once a pre-deploy gate exists",
        "Pre-deploy gates replace the need for any tracing in production"
      ],
      answer: 1,
      explanation: "A pre-deploy regression gate shifts detection left: it catches a broken agent version against a known, stable test suite before it ever serves real users, whereas post-deploy monitoring is inherently reactive — by the time it detects a problem, real traffic has already been affected. Production platforms use both: pre-deploy gates to prevent known regressions, and post-deploy tracing/sampling to catch issues the fixed regression suite didn't anticipate."
    }
  ]
};
