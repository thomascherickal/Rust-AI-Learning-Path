// ═══════════════════════════════════════════════════════════════
// DAY 92 — Agent Memory Systems: Short-Term, Long-Term & Episodic Memory
// Phase 9, Week 19 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 92, phase: 9, week: 19,
  weekday: "Tuesday",
  type: "lesson",
  title: "Day 92: Agent Memory Systems — Short-Term, Long-Term & Episodic Memory",
  shortTitle: "Agent Memory Systems",
  description: "Design agent memory architectures: working memory buffers, episodic memory for past trajectories, long-term vector memory, and memory consolidation/summarisation strategies for long-running agents.",
  topics: ["working-memory", "episodic-memory", "long-term-memory", "vector-memory", "memory-consolidation", "context-compression"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["python", "ai"],

  objectives: [
    "Distinguish working memory, episodic memory, and long-term (semantic) memory in agent systems",
    "Implement a sliding-window working memory buffer with token-budget awareness",
    "Build an episodic memory store that logs past task trajectories for reuse in future planning",
    "Implement long-term vector memory using embeddings for cross-session knowledge retention",
    "Apply memory consolidation strategies: recursive summarization and importance-weighted retention",
    "Diagnose and mitigate context window exhaustion in long-running agent loops"
  ],

  theory: `<h3>Why Agents Need More Than a Context Window</h3>
<p>A single LLM call has no memory beyond its context window. An agent that runs for hundreds of steps, across many sessions, or that needs to recall "what worked last time" needs an explicit memory architecture layered on top of the raw context window. This mirrors cognitive science's distinction between working memory, episodic memory, and semantic (long-term) memory — a framework popularized in agent design by Park et al.'s "Generative Agents" and widely adopted in production frameworks.</p>

<table class="comparison-table">
  <tr><th>Memory Type</th><th>Analogy</th><th>Lifetime</th><th>Typical Implementation</th></tr>
  <tr><td>Working memory</td><td>What you're actively thinking about right now</td><td>Single task / single session</td><td>Sliding window of recent messages within the context window</td></tr>
  <tr><td>Episodic memory</td><td>Specific past experiences ("last Tuesday I fixed a bug like this")</td><td>Across sessions, tied to specific events</td><td>Log of past trajectories, retrievable by similarity or recency</td></tr>
  <tr><td>Long-term / semantic memory</td><td>General facts and learned knowledge</td><td>Persistent, accumulates over time</td><td>Vector database of extracted facts/summaries, or fine-tuned weights</td></tr>
</table>

<h3>1. Working Memory: The Sliding Window</h3>
<p>The simplest memory mechanism is keeping the last N messages or the last K tool-call/observation pairs in context. The key engineering problem is a <strong>token budget</strong>: as an agent takes more steps, the accumulated transcript grows and eventually exceeds the model's context window (or becomes so long that relevant information is "lost in the middle").</p>

<pre><code class="language-python">import tiktoken

encoder = tiktoken.get_encoding("cl100k_base")

def count_tokens(text: str) -> int:
    return len(encoder.encode(text))

class WorkingMemory:
    def __init__(self, max_tokens: int = 4000):
        self.max_tokens = max_tokens
        self.turns: list[dict] = []

    def add(self, role: str, content: str):
        self.turns.append({"role": role, "content": content})
        self._trim()

    def _trim(self):
        # Always keep the system/goal message (index 0); trim oldest turns after it
        while self._total_tokens() > self.max_tokens and len(self.turns) > 1:
            self.turns.pop(1)

    def _total_tokens(self) -> int:
        return sum(count_tokens(t["content"]) for t in self.turns)

    def as_messages(self) -> list[dict]:
        return self.turns</code></pre>

<div class="info-box important">⚠️ <strong>Naive truncation loses information.</strong> Simply dropping the oldest turns can discard a critical early observation (e.g. a tool result the agent still needs). Production systems combine truncation with summarization (below) so dropped detail is compressed rather than deleted outright.</div>

<h3>2. Recursive Summarization for Context Compression</h3>
<p>Instead of discarding old turns, periodically summarize them into a compact running summary, then replace the raw turns with the summary. This keeps the token budget bounded while retaining the gist of everything that happened.</p>

<pre><code class="language-python">def consolidate(memory: WorkingMemory, llm_call, keep_recent: int = 4):
    if len(memory.turns) <= keep_recent + 1:
        return  # not enough history to consolidate yet

    system_msg = memory.turns[0]
    old_turns = memory.turns[1:-keep_recent]
    recent_turns = memory.turns[-keep_recent:]

    old_text = "\\n".join(f"{t['role']}: {t['content']}" for t in old_turns)
    summary = llm_call(
        f"Summarize the following agent transcript into a dense, factual "
        f"paragraph. Preserve concrete facts, decisions, and tool results. "
        f"Discard filler reasoning.\\n\\n{old_text}"
    )

    memory.turns = [system_msg, {"role": "system", "content": f"[Earlier context summary]: {summary}"}] + recent_turns</code></pre>

<h3>3. Episodic Memory: Learning From Past Trajectories</h3>
<p>Episodic memory stores complete past task attempts — the goal, the sequence of actions, and the outcome — so a future agent run can retrieve similar past episodes and reuse successful strategies (or avoid previously failed ones). This is the mechanism behind Reflexion-style self-improvement across attempts, generalized across tasks rather than just retries of the same task.</p>

<pre><code class="language-python">import chromadb

episodic_db = chromadb.PersistentClient(path="./episodic_memory").get_or_create_collection("episodes")

def store_episode(task: str, trajectory: str, outcome: str, success: bool):
    episodic_db.add(
        documents=[trajectory],
        metadatas=[{"task": task, "outcome": outcome, "success": success}],
        ids=[f"ep-{episodic_db.count()}"],
    )

def retrieve_similar_episodes(task: str, k: int = 3, successful_only: bool = True):
    where = {"success": True} if successful_only else None
    results = episodic_db.query(query_texts=[task], n_results=k, where=where)
    return results["documents"][0]

def build_episodic_context(task: str) -> str:
    episodes = retrieve_similar_episodes(task)
    if not episodes:
        return ""
    formatted = "\\n---\\n".join(episodes)
    return f"Relevant past experience (use as guidance, not as a script to blindly copy):\\n{formatted}"</code></pre>

<h3>4. Long-Term / Semantic Memory: Vector Knowledge Store</h3>
<p>Semantic memory accumulates durable facts learned across many episodes — e.g. "the client's API rate limit is 100 req/min" or "this codebase uses pytest, not unittest". Unlike episodic memory (specific events), semantic memory stores generalized, deduplicated facts, typically extracted from episodes via an LLM summarization pass and stored in a vector database keyed by embedding similarity.</p>

<pre><code class="language-python">def extract_facts(trajectory: str, llm_call) -> list[str]:
    response = llm_call(
        "Extract durable, reusable facts from this agent trajectory that would "
        "be useful in future unrelated tasks (e.g. API constraints, user "
        "preferences, environment details). Return one fact per line. If none, "
        "return an empty response.\\n\\n" + trajectory
    )
    return [line.strip("- ").strip() for line in response.splitlines() if line.strip()]

def consolidate_to_long_term(trajectory: str, llm_call, semantic_db):
    facts = extract_facts(trajectory, llm_call)
    for fact in facts:
        semantic_db.add(documents=[fact], ids=[f"fact-{semantic_db.count()}"])</code></pre>

<h3>Memory Architecture Comparison</h3>
<table class="comparison-table">
  <tr><th>Approach</th><th>Retrieval Cost</th><th>Precision</th><th>Best For</th></tr>
  <tr><td>Full transcript in context</td><td>Free (already in context)</td><td>Perfect within window</td><td>Short tasks (&lt; 20 steps)</td></tr>
  <tr><td>Sliding window + summarization</td><td>Low (one extra LLM call periodically)</td><td>Lossy for old details</td><td>Long single-session tasks</td></tr>
  <tr><td>Episodic vector memory</td><td>One embedding query per task start</td><td>High for similar past tasks</td><td>Repeated task types across sessions</td></tr>
  <tr><td>Semantic vector memory</td><td>One embedding query per relevant sub-topic</td><td>High for durable facts</td><td>Cross-session personalization, environment facts</td></tr>
</table>

<h3>Importance-Weighted Retention</h3>
<p>Not all memories deserve equal retention. Generative Agents (Park et al., 2023) scores each memory on <strong>recency</strong>, <strong>importance</strong> (an LLM-rated 1-10 score of how significant the event is), and <strong>relevance</strong> (embedding similarity to the current situation), then retrieves memories ranked by a weighted combination of the three. This prevents low-value memories (e.g. "checked the weather") from crowding out high-value ones (e.g. "user explicitly said they prefer concise answers") purely because they're more recent.</p>

<pre><code class="language-python">def memory_score(memory_item, query_embedding, now, weights=(1.0, 1.0, 1.0)):
    recency = math.exp(-decay_rate * (now - memory_item.last_accessed))
    importance = memory_item.importance_score / 10.0
    relevance = cosine_similarity(memory_item.embedding, query_embedding)
    w_r, w_i, w_rel = weights
    return w_r * recency + w_i * importance + w_rel * relevance</code></pre>`,

  exercises: [
    {
      title: "Build a Token-Budgeted Working Memory with Summarization Fallback",
      description: "Implement the WorkingMemory + consolidate() pattern above and wire it into your Day 91 ReAct agent. Run a task that requires 20+ steps and verify: (a) the agent never exceeds your configured token budget, (b) after consolidation, the agent can still correctly answer a question about something that happened in an early, now-summarized turn.",
      hint: "Test the 'still remembers the gist' property directly: ask a question whose answer depends only on information from turns 1-5, after the agent has taken 20+ steps and those turns have been summarized away. If it fails, your summarization prompt is dropping too much detail."
    },
    {
      title: "Implement Episodic Memory Retrieval and Measure Its Effect",
      description: "Build the episodic memory store above. Run the same category of task (e.g. 'debug a failing pytest suite') 10 times without episodic memory, then 10 times with episodic retrieval enabled (retrieving similar past successful episodes as context). Measure success rate and average steps-to-completion in both conditions.",
      hint: "Keep the 10 tasks similar enough that episodes actually transfer (e.g. all Python debugging tasks) but with different specific bugs, so you're testing strategy transfer, not literal answer memorization."
    },
    {
      title: "Add Importance-Weighted Retention to a Long-Running Agent",
      description: "Extend your episodic or semantic memory store with recency, importance (LLM-scored 1-10), and relevance scoring as described above. Simulate a 50-episode history and verify that a highly important but old memory outranks a low-importance but recent one when both are moderately relevant to a new query.",
      hint: "Construct a deliberate test case: an old memory scored importance=9 ('user said never delete files without confirmation') vs a recent memory scored importance=2 ('checked current directory listing'). Confirm your scoring formula surfaces the important one."
    }
  ],

  resources: [
    { title: "Generative Agents: Interactive Simulacra of Human Behavior (Park et al., 2023)", url: "https://arxiv.org/abs/2304.03442", type: "article" },
    { title: "MemGPT: Towards LLMs as Operating Systems (Packer et al., 2023)", url: "https://arxiv.org/abs/2310.08560", type: "article" },
    { title: "Reflexion: Language Agents with Verbal Reinforcement Learning", url: "https://arxiv.org/abs/2303.11366", type: "article" },
    { title: "LangGraph — Memory Concepts and Persistence", url: "https://langchain-ai.github.io/langgraph/concepts/memory/", type: "official" },
    { title: "ChromaDB Documentation", url: "https://docs.trychroma.com/", type: "official" },
    { title: "Anthropic — Effective Context Engineering for AI Agents", url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", type: "official" },
    { title: "MemGPT / Letta — Official GitHub Repository", url: "https://github.com/letta-ai/letta", type: "docs" },
    { title: "Lilian Weng — LLM Powered Autonomous Agents (Memory section)", url: "https://lilianweng.github.io/posts/2023-06-23-agent/#memory", type: "article" },
    { title: "tiktoken — OpenAI's Tokenizer Library", url: "https://github.com/openai/tiktoken", type: "docs" },
    { title: "Pinecone Learning Center — Vector Databases for LLM Memory", url: "https://www.pinecone.io/learn/vector-database/", type: "article" }
  ],

  quiz: [
    {
      question: "An agent has been running for 80 steps and the accumulated transcript now exceeds the model's context window. Simply deleting the oldest turns lets it fit, but the agent starts forgetting critical early setup information. What is the better approach?",
      options: [
        "Switch to a model with an even larger context window and never worry about it",
        "Periodically summarize older turns into a dense running summary and replace the raw turns with that summary, keeping only the most recent turns in full detail",
        "Restart the agent from scratch whenever this happens",
        "Randomly sample which turns to keep to reduce bias"
      ],
      answer: 1,
      explanation: "Recursive summarization (context compression) preserves the gist of earlier context in a compact form instead of discarding it outright, keeping the token budget bounded while retaining critical facts. Simply upgrading to a bigger context window delays but doesn't solve the underlying problem, since sufficiently long-running agents will always eventually exceed any fixed window."
    },
    {
      question: "What is the key difference between episodic memory and semantic (long-term) memory in an agent architecture?",
      options: [
        "Episodic memory is stored in a vector database while semantic memory is always stored as raw text files",
        "Episodic memory records specific past task trajectories/events (what happened, when, and the outcome), while semantic memory stores generalized, deduplicated facts extracted and abstracted from many episodes",
        "There is no meaningful difference — the terms are interchangeable in agent design",
        "Episodic memory is only used for chatbots while semantic memory is only used for autonomous agents"
      ],
      answer: 1,
      explanation: "Episodic memory is analogous to remembering a specific event ('the debugging session I did last Tuesday'), useful for retrieving similar past task attempts to guide strategy. Semantic memory is analogous to generalized knowledge ('this API rate-limits at 100 req/min'), typically extracted from episodes and stored independent of any single event, useful for durable facts that generalize across many future tasks."
    }
  ]
};
