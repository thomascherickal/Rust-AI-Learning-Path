// ═══════════════════════════════════════════════════════════════
// DAY 98 — Advanced Agent Patterns: Reflection, Self-Correction & Tree-of-Thought Planning
// Phase 9, Week 20 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 98, phase: 9, week: 20,
  weekday: "Wednesday",
  type: "lesson",
  title: "Day 98: Advanced Agent Patterns: Reflection, Self-Correction & Tree-of-Thought Planning",
  shortTitle: "Advanced Agent Patterns",
  description: "Master advanced reasoning patterns: Reflexion-style self-correction loops, Tree-of-Thought planning with backtracking, critic agents, and voting ensembles for higher-reliability decisions.",
  topics: ["reflexion", "self-correction", "tree-of-thought", "monte-carlo-planning", "critic-agent", "voting-ensembles"],
  estimatedTime: "4 hours",
  difficulty: "expert",
  techPills: ["python", "ai"],

  objectives: [
    "Explain the limitations of single-pass ReAct agents that motivate reflection and self-correction patterns",
    "Implement a Reflexion-style loop where an agent critiques its own failed attempt and stores a verbal lesson for the next try",
    "Implement Tree-of-Thought planning: branching into multiple candidate reasoning paths, evaluating them, and backtracking",
    "Design a separate critic agent that reviews an actor agent's output before it is finalized",
    "Build a voting ensemble that samples multiple independent trajectories and aggregates via majority vote or best-of-n scoring",
    "Reason about the cost/latency/reliability tradeoffs of each pattern and when each is worth the extra compute"
  ],

  theory: `<h3>Beyond Single-Pass ReAct</h3>
<p>A standard ReAct agent (Thought → Action → Observation, looped) is a single continuous attempt: once it commits to a plan, it rarely reconsiders earlier decisions except by reacting to the very next observation. This works well for short, low-ambiguity tasks, but breaks down on tasks that require exploring alternatives, recovering from a bad early choice, or where a single sampled reasoning path has a meaningful chance of being wrong. The patterns in this lesson add a layer of <strong>meta-cognition</strong>: the agent (or a system around it) evaluates its own reasoning and revises course.</p>

<h3>1. Reflexion: Verbal Reinforcement Learning</h3>
<p>Reflexion (Shinn et al., 2023) reframes learning-from-failure without any gradient updates. After a failed attempt, the agent generates a natural-language <strong>self-reflection</strong> — a critique of what went wrong and what to do differently — which is stored in an episodic memory buffer and injected into the next attempt's context.</p>

<pre><code class="language-python">class ReflexionAgent:
    def __init__(self, actor_llm, evaluator, max_trials=3):
        self.actor_llm = actor_llm
        self.evaluator = evaluator      # returns (success: bool, feedback: str)
        self.max_trials = max_trials
        self.memory: list[str] = []      # accumulated self-reflections

    def run(self, task: str):
        for trial in range(self.max_trials):
            trajectory = self.act(task, reflections=self.memory)
            success, feedback = self.evaluator(task, trajectory)
            if success:
                return trajectory
            reflection = self.reflect(task, trajectory, feedback)
            self.memory.append(reflection)
        return trajectory  # return best-effort final attempt

    def act(self, task, reflections):
        context = "\\n".join(f"Lesson from attempt {i+1}: {r}" for i, r in enumerate(reflections))
        prompt = f"{context}\\n\\nTask: {task}\\nSolve it, applying the lessons above."
        return self.actor_llm.run(prompt)

    def reflect(self, task, trajectory, feedback):
        prompt = f"""Task: {task}
Your attempt: {trajectory}
Outcome/feedback: {feedback}

In 2-3 sentences, diagnose specifically what went wrong and state a concrete
strategy change for the next attempt. Be specific, not generic."""
        return self.actor_llm.run(prompt)</code></pre>

<p>The key design decision is the <strong>evaluator</strong>: for coding tasks it can be a unit test suite (deterministic, ideal); for open-ended tasks it must be an LLM-judge or human feedback. Reflexion's reported gains on HumanEval and ALFWorld came primarily from tasks with cheap, reliable evaluators — the pattern is weaker when the evaluator itself is noisy.</p>

<h3>2. Tree-of-Thought: Branching and Backtracking</h3>
<p>Tree-of-Thought (Yao et al., 2023) generalises chain-of-thought from a single linear path into a search tree: at each step, the agent generates several candidate "thoughts" (partial solutions), a value function scores each, and a search strategy (breadth-first, depth-first, or best-first) decides which branches to expand versus prune.</p>

<pre><code class="language-python">from dataclasses import dataclass

@dataclass
class ThoughtNode:
    state: str
    parent: "ThoughtNode | None"
    depth: int
    value: float = 0.0

def generate_thoughts(llm, node: ThoughtNode, task: str, k: int = 3) -> list[ThoughtNode]:
    prompt = f"""Task: {task}
Current partial solution state: {node.state}
Propose {k} distinct next steps to continue toward a solution.
Return each as a short standalone statement, one per line."""
    candidates = llm.run(prompt).strip().split("\\n")[:k]
    return [ThoughtNode(state=node.state + "\\n" + c, parent=node, depth=node.depth + 1) for c in candidates]

def evaluate_thought(llm, node: ThoughtNode, task: str) -> float:
    prompt = f"""Task: {task}
Partial solution: {node.state}
Rate how promising this partial solution is toward solving the task, 0.0-1.0.
Return only the number."""
    return float(llm.run(prompt).strip())

def tree_of_thought_search(llm, task: str, max_depth=4, beam_width=3) -> ThoughtNode:
    root = ThoughtNode(state="", parent=None, depth=0)
    frontier = [root]
    for depth in range(max_depth):
        candidates = []
        for node in frontier:
            children = generate_thoughts(llm, node, task, k=beam_width)
            for child in children:
                child.value = evaluate_thought(llm, child, task)
            candidates.extend(children)
        # Beam search: keep only the top-k highest-value branches, discard the rest (backtracking)
        frontier = sorted(candidates, key=lambda n: -n.value)[:beam_width]
    return max(frontier, key=lambda n: n.value)</code></pre>

<p>This is meaningfully more expensive than linear CoT — generating and scoring <code>beam_width × max_depth</code> candidate thoughts multiplies token cost roughly linearly with beam width and depth. Reserve it for tasks where a wrong early commitment is costly and hard to recover from (planning-heavy puzzles, multi-constraint scheduling, complex code architecture decisions), not for routine tool-calling tasks.</p>

<h3>3. Critic Agents: Separating Generation from Review</h3>
<p>A critic agent is a second LLM call (often with a different prompt, sometimes a different/stronger model) whose sole job is to review the actor's output before it is returned to the user or accepted into the trajectory. This mirrors human code review: the generator and the reviewer have different incentives and blind spots, so decoupling them catches errors that self-review within a single continuous generation would miss.</p>

<pre><code class="language-python">CRITIC_PROMPT = """You are a rigorous critic reviewing another AI's proposed answer.
Task: {task}
Proposed answer: {answer}
Supporting evidence/tool outputs: {evidence}

Check specifically for: (1) unsupported claims not backed by the evidence,
(2) logical errors, (3) whether the answer actually addresses the task asked.
Respond with JSON: {{"approved": true/false, "issues": ["..."], "revised_answer": "..." or null}}"""

def actor_critic_loop(actor_llm, critic_llm, task: str, evidence: str, max_rounds=2):
    answer = actor_llm.run(task)
    for _ in range(max_rounds):
        review = critic_llm.run(CRITIC_PROMPT.format(task=task, answer=answer, evidence=evidence))
        result = json.loads(review)
        if result["approved"]:
            return answer
        answer = result["revised_answer"] or actor_llm.run(
            f"{task}\\nYour previous answer had issues: {result['issues']}. Revise it."
        )
    return answer</code></pre>

<h3>4. Voting Ensembles: Self-Consistency at the Trajectory Level</h3>
<p>The cheapest reliability gain is often simple sampling: run the same task N times independently (temperature > 0) and aggregate. For tasks with a discrete/checkable final answer, take a majority vote (self-consistency, Wang et al., 2022). For open-ended answers, use an LLM-judge to pick the best of N or synthesize a consensus answer.</p>

<pre><code class="language-python">from collections import Counter

def self_consistency_vote(agent, task: str, n: int = 5) -> str:
    answers = [agent.run(task, temperature=0.7) for _ in range(n)]
    normalized = [a.strip().lower() for a in answers]
    winner, count = Counter(normalized).most_common(1)[0]
    return next(a for a, na in zip(answers, normalized) if na == winner)  # original casing

def best_of_n_with_judge(agent, judge_llm, task: str, n: int = 5) -> str:
    answers = [agent.run(task, temperature=0.8) for _ in range(n)]
    prompt = f"Task: {task}\\nCandidate answers:\\n" + "\\n".join(
        f"{i+1}. {a}" for i, a in enumerate(answers)
    ) + "\\nWhich candidate number is best? Return only the number."
    idx = int(judge_llm.run(prompt).strip()) - 1
    return answers[idx]</code></pre>

<h3>Choosing a Pattern: Cost vs. Reliability</h3>
<table class="comparison-table">
  <tr><th>Pattern</th><th>Relative Cost</th><th>Best For</th><th>Weakness</th></tr>
  <tr><td>Single-pass ReAct</td><td>1x (baseline)</td><td>Simple, low-ambiguity tasks with cheap tool feedback</td><td>No recovery from bad early commitments</td></tr>
  <tr><td>Reflexion</td><td>2-4x (multiple trials)</td><td>Tasks with a cheap, reliable evaluator (unit tests, code execution)</td><td>Weak when the evaluator/feedback itself is unreliable</td></tr>
  <tr><td>Tree-of-Thought</td><td>5-20x (beam × depth)</td><td>Planning-heavy tasks where an early wrong branch is costly</td><td>Expensive; scoring function quality bounds overall gains</td></tr>
  <tr><td>Critic agent</td><td>~2x (one extra pass)</td><td>High-stakes single answers where hallucination risk is high</td><td>Critic can share the actor's blind spots if same model/prompt family</td></tr>
  <tr><td>Voting ensemble</td><td>Nx (N samples)</td><td>Tasks with a checkable/discrete correct answer</td><td>Doesn't help if errors are correlated across samples, not independent</td></tr>
</table>

<div class="info-box important">⚠️ <strong>These patterns are not mutually exclusive but they do compound cost multiplicatively.</strong> A Tree-of-Thought search with a critic reviewing every leaf and 5-way voting at the top could easily cost 100x a single ReAct pass. Always measure whether the reliability gain (via your evaluation harness from Day 97) justifies the added latency and token spend for your specific task distribution — advanced patterns are worth it for high-stakes, low-volume tasks, and rarely worth it for high-volume, low-stakes ones.</div>`,

  exercises: [
    {
      title: "Implement Reflexion for a Coding Task Agent",
      description: "Build an agent that attempts to solve small coding katas (e.g., 'write a function that returns the nth Fibonacci number iteratively') using an LLM. Wire in a unit-test evaluator as the Reflexion feedback signal, allow up to 3 trials, and log each self-reflection. Run it on 10 katas of increasing difficulty and report how many succeeded on trial 1 vs required trial 2/3.",
      hint: "Make the evaluator run the generated code against pytest and return the actual assertion error message as feedback — Reflexion works best when the feedback is specific ('AssertionError: expected 13, got 8') rather than a vague pass/fail."
    },
    {
      title: "Compare ReAct vs Tree-of-Thought on a Planning Puzzle",
      description: "Pick a small constraint-satisfaction puzzle (e.g., a 4x4 Sudoku, or the classic 'Game of 24' — combine 4 numbers with +-*/ to reach 24). Implement both a single-pass ReAct/CoT solver and the Tree-of-Thought beam search from the theory section. Run each on 10 puzzle instances, report success rate and total LLM calls used, and discuss the cost/reliability tradeoff you observe.",
      hint: "Game of 24 is the task actually used in the original Tree-of-Thought paper — you can sanity check your implementation's success rate against the paper's reported ~74% for ToT vs ~4% for standard CoT prompting with GPT-4."
    },
    {
      title: "Build a Critic-Gated Answer Pipeline",
      description: "Take any RAG or tool-using agent from earlier in the course and add a critic-agent gate before the final answer is returned. The critic should check for unsupported claims against the retrieved evidence. Test it on 10 questions where you've deliberately included 2-3 designed to tempt hallucination (e.g., asking about a detail not present in any retrieved document) and confirm the critic catches and revises those cases.",
      hint: "Use a different model or at minimum a substantially different system prompt for the critic than the actor — a critic sharing the exact same prompt and model as the actor is much more likely to approve its own mistakes."
    }
  ],

  resources: [
    { title: "Reflexion: Language Agents with Verbal Reinforcement Learning — Shinn et al., 2023", url: "https://arxiv.org/abs/2303.11366", type: "article" },
    { title: "Tree of Thoughts: Deliberate Problem Solving with Large Language Models — Yao et al., 2023", url: "https://arxiv.org/abs/2305.10601", type: "article" },
    { title: "Self-Consistency Improves Chain of Thought Reasoning — Wang et al., 2022", url: "https://arxiv.org/abs/2203.11171", type: "article" },
    { title: "ReAct: Synergizing Reasoning and Acting in Language Models", url: "https://arxiv.org/abs/2210.03629", type: "article" },
    { title: "Tree of Thoughts — Official GitHub Repository", url: "https://github.com/princeton-nlp/tree-of-thought-llm", type: "github" },
    { title: "Reflexion — Official GitHub Repository", url: "https://github.com/noahshinn/reflexion", type: "github" },
    { title: "Constitutional AI: Harmlessness from AI Feedback (critic/self-critique roots)", url: "https://arxiv.org/abs/2212.08073", type: "article" },
    { title: "Self-Refine: Iterative Refinement with Self-Feedback", url: "https://arxiv.org/abs/2303.17651", type: "article" },
    { title: "LangGraph Docs — Building Agentic Loops with Reflection", url: "https://langchain-ai.github.io/langgraph/tutorials/reflection/reflection/", type: "official" },
    { title: "Language Agent Tree Search (LATS) Paper — Zhou et al., 2023", url: "https://arxiv.org/abs/2310.04406", type: "article" }
  ],

  quiz: [
    {
      question: "Reflexion's reported performance gains are strongest on tasks like HumanEval coding problems and weaker on open-ended, subjective tasks. What explains this difference?",
      options: [
        "Reflexion only works with code, by design",
        "HumanEval-style tasks have a cheap, deterministic evaluator (unit tests) that gives specific, reliable feedback, whereas open-ended tasks depend on a noisier LLM-judge evaluator — and Reflexion's self-correction is only as good as the feedback signal it learns from",
        "Open-ended tasks are inherently unsolvable by any LLM",
        "Coding tasks have shorter trajectories, which is unrelated to the evaluator"
      ],
      answer: 1,
      explanation: "Reflexion's self-reflection step is only useful if the feedback it reflects on is accurate and specific. Deterministic evaluators like unit tests give unambiguous signal ('this exact assertion failed'), letting the model generate a precise, actionable lesson. When the evaluator is itself an uncertain LLM-judge, the reflections can be based on incorrect feedback, limiting the pattern's benefit."
    },
    {
      question: "A team adds Tree-of-Thought search, a critic-agent gate, and 5-way voting all on top of the same production agent, expecting the reliability gains to add up cleanly. What is the key risk they are likely underweighting?",
      options: [
        "None — combining reliability techniques always produces proportional gains with no downside",
        "The techniques compound in token/latency cost multiplicatively (potentially 50-100x baseline), and the actual reliability gain must be measured against this cost using an evaluation harness rather than assumed, since diminishing returns and correlated errors across samples can limit the benefit",
        "Tree-of-Thought and voting ensembles are mutually exclusive and cannot be combined at all",
        "Critic agents always make agents slower without any benefit"
      ],
      answer: 1,
      explanation: "Each pattern adds its own multiplier to cost and latency, and these multiply together when stacked. Meanwhile the reliability gains are not guaranteed to be additive — if the critic and actor share systematic blind spots, or if independently-sampled trajectories tend to fail in correlated ways, the marginal reliability benefit of stacking further techniques can be small relative to the added cost. This is exactly why Day 96/97's evaluation harness matters: measure before committing to expensive patterns in production."
    }
  ]
};
