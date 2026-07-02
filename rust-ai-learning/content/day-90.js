// ═══════════════════════════════════════════════════════════════
// DAY 90 — Graduation: The Next Chapter
// Phase 8, Week 18 | Friday | 3 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 90, phase: 8, week: 18,
  weekday: "Friday",
  type: "lesson",
  title: "Day 90: Graduation — What You've Built, What Comes Next",
  shortTitle: "Graduation Day",
  description: "Celebrate 90 days of intensive learning, review the complete curriculum, assess your readiness for AI engineering roles, and build your 90-day post-graduation action plan.",
  topics: ["reflection", "career-launch", "continuous-learning", "ai-engineer-roadmap"],
  estimatedTime: "3 hours",
  difficulty: "beginner",
  techPills: [],

  objectives: [
    "Conduct a complete self-assessment: which of the 8 phases are you strongest in? Which needs more depth?",
    "Review your full portfolio: ensure all 5 featured projects have README, live demo, and evaluation results",
    "Build your 90-day post-graduation plan: job search, content creation, open source, and continued learning",
    "Identify the 5 most important AI engineering papers to read in the next 30 days",
    "Connect with the AI engineering community: Discord communities, Twitter/X follows, newsletters, and conferences to attend",
    "Set a concrete job search goal with metrics: N applications/week, M networking conversations/week, target offer by date"
  ],

  theory: `<h3>What You've Built in 90 Days</h3>
<p>Take a moment to recognise the scope of what you've accomplished. This is not theoretical knowledge — you've built production systems across 8 specialisations.</p>

<table class="comparison-table">
  <tr><th>Phase</th><th>What You Can Now Do</th><th>Key Projects</th></tr>
  <tr><td>Phase 1–4: Rust + AI Foundations (Days 1–60)</td><td>Build high-performance Rust systems, design AI data pipelines, write production APIs</td><td>Vector DB in Rust, RAG pipeline, distributed AI system</td></tr>
  <tr><td>Phase 5: LLM Engineering (Days 61–70)</td><td>Fine-tune LLMs with LoRA/QLoRA/DPO, evaluate with RAGAS, operate with Langfuse, build agentic systems</td><td>DPO fine-tuned model, Doc Q&A system</td></tr>
  <tr><td>Phase 6: SLM Engineering (Days 71–75)</td><td>Quantise models (AWQ/GPTQ/GGUF), benchmark hardware efficiency, build multi-tenant platforms</td><td>SLM deployment pipeline, enterprise platform</td></tr>
  <tr><td>Phase 7: Local LLM (Days 76–80)</td><td>Deploy privacy-first AI with Ollama, build local RAG, write Rust inference services, deploy to edge</td><td>Local AI platform, Rust LLM service, browser AI</td></tr>
  <tr><td>Phase 8: Career (Days 81–90)</td><td>Interview for AI engineering roles, negotiate offers, publish portfolio, build professional presence</td><td>Portfolio website, capstone app, mock interviews</td></tr>
</table>

<h3>Self-Assessment: Rate Your Confidence (1-5)</h3>
<pre><code class="language-text">TECHNICAL SKILLS:
[ /5] Implementing RAG with hybrid search and reranking
[ /5] Fine-tuning a SLM with QLoRA from scratch
[ /5] Running DPO preference alignment training
[ /5] Deploying a model with vLLM behind an API
[ /5] Building and evaluating with RAGAS
[ /5] Setting up Langfuse observability
[ /5] Quantising models (AWQ, GPTQ, GGUF)
[ /5] Deploying local LLMs with Ollama
[ /5] Writing Rust inference services
[ /5] Building multi-agent systems with tool use

CAREER SKILLS:
[ /5] Solving ML systems design questions in 45 minutes
[ /5] Writing clear technical blog posts
[ /5] LinkedIn presence and content creation
[ /5] Negotiating compensation packages
[ /5] STAR storytelling for behavioural interviews
[ /5] Portfolio presentation to hiring managers

TOTALS: 
16 Technical skills × 5 = 80 max
6 Career skills × 5 = 30 max
Total max = 110

Score 90+: You're ready for senior AI engineering roles right now.
Score 70-89: You're ready for mid-level roles; strengthen 2-3 weak areas.
Score 50-69: Apply for junior/entry AI roles while continuing to build.
Score < 50: Revisit the weakest phases before applying.</code></pre>

<h3>The 90-Day Post-Graduation Plan</h3>
<table class="comparison-table">
  <tr><th>Week</th><th>Job Search</th><th>Content</th><th>Technical</th></tr>
  <tr><td>1-2</td><td>15 applications, 5 networking messages</td><td>Publish blog post #1</td><td>Revise 3 weakest portfolio projects</td></tr>
  <tr><td>3-4</td><td>15 applications, first-round interviews</td><td>2 LinkedIn tutorials</td><td>Read 2 papers (see reading list below)</td></tr>
  <tr><td>5-6</td><td>Prep for second-round interviews</td><td>Blog post #2</td><td>Contribute PR to open source project</td></tr>
  <tr><td>7-8</td><td>Onsite interviews, negotiation prep</td><td>LinkedIn posts</td><td>Read 2 more papers, implement one idea</td></tr>
  <tr><td>9-10</td><td>Receive and evaluate offers</td><td>Blog post #3</td><td>New side project based on what you learned</td></tr>
  <tr><td>11-12</td><td>Accept offer, celebrate</td><td>Share your journey</td><td>Set 90-day on-the-job learning plan</td></tr>
</table>

<h3>The 5 Most Important AI Papers to Read Next Month</h3>
<ol>
  <li><strong>Attention Is All You Need</strong> (Vaswani et al., 2017) — the transformer architecture that started everything. Read the math. Understand it deeply.</li>
  <li><strong>Training Language Models to Follow Instructions with Human Feedback</strong> (InstructGPT, Ouyang et al., 2022) — how RLHF works. Essential for fine-tuning expertise.</li>
  <li><strong>RLHF → DPO</strong> (Rafailov et al., 2023) — why DPO replaced RLHF for most practitioners. You've used DPO; now read the proof.</li>
  <li><strong>Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks</strong> (Lewis et al., 2020) — the original RAG paper. How it differs from modern RAG.</li>
  <li><strong>Scaling Laws for Neural Language Models</strong> (Kaplan et al., 2020) — why bigger isn't always better, and the data/compute tradeoffs that govern model selection.</li>
</ol>

<h3>Communities to Join</h3>
<ul>
  <li><strong>HuggingFace Discord</strong> — 100K+ ML engineers, weekly paper discussions</li>
  <li><strong>LangChain Discord</strong> — active RAG and agents community</li>
  <li><strong>LocalLLaMA Reddit</strong> — r/LocalLLaMA, 200K+ subscribers, latest local AI news</li>
  <li><strong>AI Engineer Discord</strong> — aiengineering.academy community</li>
  <li><strong>MLOps Community Slack</strong> — production ML practitioners</li>
</ul>

<h3>People to Follow (Twitter/X and LinkedIn)</h3>
<pre><code class="language-text">RESEARCHERS:
- Andrej Karpathy (@karpathy) — clear explanations of deep learning fundamentals
- Lilian Weng (@lilianweng) — comprehensive research blogs
- Sebastian Raschka (@rasbt) — practical ML tutorials with rigorous foundations

PRACTITIONERS:
- Chip Huyen (@chipro) — ML engineering and systems design
- Eugene Yan (@eugeneyan) — practical ML in production
- Shreya Shankar (@sh_reya) — ML evaluation and reliability

BUILDERS:
- Harrison Chase (LangChain) — agents and LLM applications
- Tim Dettmers — quantization (bitsandbytes, QLoRA author)
- Georgi Gerganov (@ggerganov) — llama.cpp and local AI</code></pre>

<h3>A Final Message</h3>
<p>You started this journey with Rust skills and curiosity. 90 days later, you've built production AI systems that most working ML engineers haven't touched: fine-tuned models with preference alignment, multi-tenant LLM serving platforms, privacy-first local AI stacks, Rust inference services, and agentic systems with memory and planning.</p>

<p>The AI engineering field is moving extraordinarily fast — what's cutting-edge today becomes table stakes in 6 months. Your advantage isn't what you know right now; it's your demonstrated ability to learn, build, and ship at speed. The 90 days you just completed is proof of that capability.</p>

<p>The field needs engineers like you — people who can bridge the gap between ML research and production reality, who think about cost and latency alongside accuracy, who can write a Rust inference server and debug a DPO training run in the same week.</p>

<p><strong>You're ready. Go build something important.</strong></p>`,

  exercises: [
    {
      title: "Complete Your Self-Assessment and Gap Plan",
      description: "Fill in the complete self-assessment rubric honestly. For any skill rated 3 or below: (1) identify one specific gap (e.g., 'I understand RAGAS conceptually but have not run it on real production data'), (2) define a specific 2-week exercise to close it (e.g., 'Run RAGAS on my capstone project with 30 test questions and improve context_precision above 0.8'), (3) schedule the exercise in your calendar. Your gap plan should have 3-5 items maximum — focus beats breadth. Share your self-assessment with a peer who has taken this course or an AI engineer you respect, and ask for honest feedback on whether your self-ratings match how you present in conversation.",
      hint: "Common self-assessment biases: (1) Dunning-Kruger at the low end — beginners often rate themselves higher because they don't know what they don't know. (2) Impostor syndrome at the high end — experts often rate themselves lower because they see how much more there is to learn. Cross-check your ratings: for each '5' you give yourself, ask 'Could I explain this to a senior engineer in a 30-minute interview and answer follow-up questions?' For each '2', ask 'Have I actually built this from scratch, or just read about it?'"
    },
    {
      title: "Launch: Make Your First Application Today",
      description: "Don't wait until your portfolio is 'perfect'. Apply to 3 AI engineering roles today. Choose: 1 reach role (your dream company/role), 1 good fit role (well-aligned with your skills), 1 safe role (slightly below your target level). For each application: tailor the resume introduction (2 sentences) to mention their specific AI stack or challenge from their job posting; write a 3-paragraph cover letter (you have your AI work and your Rust background — use them); add the position to a tracking spreadsheet with: company, role, date, contact name, and follow-up date (1 week). The goal isn't perfection — it's starting. The interview process itself teaches you more about what employers want than any preparation exercise.",
      hint: "Cover letter structure for AI engineers: Paragraph 1: 'I built X [their stack or similar] and achieved Y result — here's why that's relevant to [company].' Paragraph 2: 'My specific technical background in [Rust/LLM engineering/RAG] means I can immediately contribute to [specific thing from job description].' Paragraph 3: 'I'd love to learn more about [specific technical challenge at the company] and how the team approaches it.' The best applications reference something specific from the company's engineering blog, recent paper, or job description — it shows genuine interest and research effort."
    }
  ],

  resources: [
    { title: "Attention Is All You Need — Original Transformer Paper", url: "https://arxiv.org/abs/1706.03762", type: "article" },
    { title: "InstructGPT — RLHF Paper", url: "https://arxiv.org/abs/2203.02155", type: "article" },
    { title: "DPO Paper — Rafailov et al.", url: "https://arxiv.org/abs/2305.18290", type: "article" },
    { title: "RAG Paper — Lewis et al.", url: "https://arxiv.org/abs/2005.11401", type: "article" },
    { title: "Scaling Laws for Neural LMs — Kaplan et al.", url: "https://arxiv.org/abs/2001.08361", type: "article" },
    { title: "AI Engineer Summit — Annual Conference", url: "https://www.ai.engineer/", type: "official" },
    { title: "r/LocalLLaMA — Community", url: "https://www.reddit.com/r/LocalLLaMA/", type: "article" },
    { title: "Latent Space — AI Engineer Newsletter/Podcast", url: "https://www.latent.space/", type: "article" },
    { title: "Hacker News — Ask HN: Career Advice Threads", url: "https://hn.algolia.com/?q=career+advice+ai+engineer", type: "article" },
    { title: "GitHub — Awesome AI/ML Resources List", url: "https://github.com/josephmisiti/awesome-machine-learning", type: "github" }
  ],

  quiz: [
    {
      question: "After completing this 90-day course, you feel confident in RAG and fine-tuning but uncertain about agentic systems. A job posting requires 'experience with AI agents and multi-step reasoning'. Should you apply?",
      options: [
        "No — only apply to jobs where you meet 100% of the requirements to avoid wasting everyone's time",
        "Yes — apply if you meet 70-80% of the requirements. You built ReAct agents and multi-agent systems (Days 68), understand the theory deeply, and can honestly say you have hands-on experience. Articulate your specific agent work and your eagerness to go deeper",
        "Yes, but lie about your experience level to get the interview",
        "No — wait until you have 2+ years of production agent experience before applying"
      ],
      answer: 1,
      explanation: "The '70% rule' is well-established in hiring: apply if you meet ~70% of requirements. Job descriptions are wish lists, not rigid requirements — companies rarely find candidates who meet 100%. The important nuance: be honest about depth. 'I built ReAct agents and multi-agent orchestration systems from scratch, including planning, memory, and tool use — I'm actively deepening this area and would be excited to work on production agent systems' is better than claiming equal expertise in agents as in RAG. Hiring managers respect self-awareness and learning trajectory. Conversely, never misrepresent your experience (option C) — it damages trust when discovered and is always discovered. The worst outcome of applying: you don't get the role. The opportunity cost of not applying: unknown."
    }
  ]
};
