// ═══════════════════════════════════════════════════════════════
// DAY 85 — Project: Mock Interview & Portfolio Review Day
// Phase 8, Week 17 | Friday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 85, phase: 8, week: 17,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 32: Full Mock Interview Day + Portfolio Review",
  shortTitle: "Mock Interview Day",
  description: "Run a complete mock interview day: ML systems design (45 min), ML coding (45 min), behavioural (30 min), and a full portfolio audit — with scoring rubrics and a structured improvement plan.",
  topics: ["mock-interview", "portfolio-audit", "systems-design-practice", "coding-interview", "behavioral-interview"],
  estimatedTime: "5 hours",
  difficulty: "intermediate",
  techPills: ["python", "ai"],

  project: {
    icon: "🎯",
    num: 32,
    title: "Mock Interview Day",
    requirements: [
      "Systems Design Round (45 min): solve 1 ML design question from the list below, recorded — self-evaluate against the rubric",
      "Coding Round (45 min): implement 1 ML algorithm from scratch, timed — evaluate correctness, cleanliness, and explanation quality",
      "Behavioural Round (30 min): answer 5 STAR questions — recorded for playback review",
      "Portfolio Audit: evaluate all 5 featured projects against the hiring manager checklist",
      "Gap Analysis: identify the 3 biggest weaknesses and create a 2-week targeted improvement plan",
      "Peer Review: trade mock interview recordings with a peer for external feedback"
    ],
    deliverables: [
      "A Systems Design document (written): your complete answer to the design question, including diagrams (hand-drawn or ASCII), trade-off analysis, and monitoring plan",
      "Coding solution: clean, commented Python implementation with time complexity analysis and edge case handling",
      "Recorded STAR answers: 5 audio/video recordings with self-score on the STAR rubric (1-5 scale per criterion)",
      "Portfolio Audit Report: filled-in checklist for each of 5 projects with improvement action items",
      "30-Day Job Search Action Plan: specific companies to target, contacts to reach, applications to submit, and content to publish"
    ],
    steps: [
      "Design Round: pick one question from the list below, set a 45-minute timer, and write your complete answer. Don't look anything up — simulate real conditions.",
      "Score your design answer against the rubric: Problem Scoping (0-5), Data Pipeline (0-5), Modelling (0-5), Serving Architecture (0-5), Monitoring (0-5), Communication Clarity (0-5)",
      "Coding Round: pick one algorithm, set a 45-minute timer. First 5 minutes: clarify the problem and write pseudocode. Next 35 minutes: implement. Last 5 minutes: test edge cases.",
      "Behavioural Round: set up your phone to record. Answer each of the 5 STAR questions out loud, spending 3-4 minutes per answer. Play back and score yourself.",
      "Portfolio Audit: open each of your 5 featured GitHub repos. Fill in the checklist for each one. Identify the 2 highest-priority improvements per project.",
      "Gap Analysis: review all scores across all rounds. Identify your bottom 3 weaknesses. Write specific improvement tasks for each weakness.",
      "Peer Review: share your recordings with a trusted peer. Ask them to score you on the same rubrics. Compare their scores to your self-scores.",
      "Job Search Action Plan: list 20 target companies, 5 contacts to reach out to this week, and 3 applications to submit.",
    ]
  },

  theory: `<h3>Design Question Bank (pick one per practice session)</h3>
<ol>
  <li>Design a personalized AI writing assistant (like Grammarly) for enterprise customers — 50M documents/day, strict data isolation between customers, sub-300ms response time.</li>
  <li>Design a real-time LLM-powered customer support system — automatically resolves 60% of tickets, escalates the rest with context summary, supports 20 languages.</li>
  <li>Design an on-device AI for a healthcare wearable — runs offline, predicts cardiac events 30 minutes in advance, 3% false positive rate, 8-hour battery budget.</li>
  <li>Design an AI code review system for GitHub Enterprise — comments on PRs within 5 minutes, learns company coding style, integrates with existing CI/CD.</li>
  <li>Design a multi-modal AI content moderation system — handles text, images, and video, 99.9% recall on CSAM, &lt;0.1% false positive rate, 1B items/day.</li>
</ol>

<h3>Systems Design Scoring Rubric</h3>
<table class="comparison-table">
  <tr><th>Section</th><th>5 — Excellent</th><th>3 — Adequate</th><th>1 — Missing</th></tr>
  <tr><td>Problem Scoping</td><td>Clarifies constraints, defines metrics, identifies the hardest sub-problem</td><td>Identifies main requirements, some constraints missed</td><td>Jumps directly to solution without scoping</td></tr>
  <tr><td>Data Pipeline</td><td>Data sources, labelling strategy, quality, freshness, distribution</td><td>Mentions data sources, no labelling strategy</td><td>Assumes data exists and moves on</td></tr>
  <tr><td>Modelling</td><td>Justified model choice, training infra, eval strategy, cascading stages</td><td>One model mentioned without clear justification</td><td>"Use GPT-4" without design consideration</td></tr>
  <tr><td>Serving</td><td>Latency budget, scaling, caching, fallback, deployment topology</td><td>Mentions serving without latency/scale analysis</td><td>No serving discussion</td></tr>
  <tr><td>Monitoring</td><td>Online/offline metrics, drift detection, retraining triggers, A/B testing</td><td>Mentions monitoring without specific metrics</td><td>No monitoring discussion</td></tr>
  <tr><td>Communication</td><td>Clear structure, quantitative reasoning, proactively addresses tradeoffs</td><td>Follows the question but misses some areas</td><td>Disorganised, hard to follow</td></tr>
</table>

<h3>Coding Question Bank (pick one)</h3>
<ol>
  <li><strong>Implement BM25 from scratch</strong> — given a corpus of documents and a query, return top-k documents by BM25 score. Include TF-IDF and IDF components.</li>
  <li><strong>Implement K-means with k++ initialisation</strong> — handle convergence, edge cases (empty cluster), and vectorised computation with NumPy.</li>
  <li><strong>Implement Beam Search</strong> — given a probability matrix (seq_len × vocab_size), find the top-k most likely sequences. Optimise for memory efficiency.</li>
  <li><strong>Implement scaled dot-product attention</strong> — with causal masking for autoregressive generation and numerical stability.</li>
  <li><strong>Implement BLEU score</strong> — n-gram precision for n=1..4, brevity penalty, geometric mean. Handle edge cases (empty reference, empty hypothesis).</li>
</ol>

<h3>STAR Behavioural Question Bank</h3>
<ol>
  <li>"Tell me about the most complex AI system you've designed or built."</li>
  <li>"Describe a time when your model didn't perform as expected. What did you do?"</li>
  <li>"Tell me about a time you had to make a technical trade-off decision with incomplete information."</li>
  <li>"Describe a time you had to explain a complex ML concept to a non-technical stakeholder."</li>
  <li>"Tell me about a production incident involving an ML system. How did you handle it?"</li>
</ol>

<h3>Portfolio Audit Checklist</h3>
<pre><code class="language-text">For each project, score 1-5 on each criterion:

README Quality:
[ ] Has a demo GIF or screenshot as the first element
[ ] Has a one-line value proposition
[ ] Has a Quick Start that works in under 3 minutes  
[ ] Has benchmark results or performance numbers
[ ] Has clear architecture diagram or description

Code Quality:
[ ] Code is clean and well-commented
[ ] Has a requirements.txt or pyproject.toml
[ ] Has at least one test file
[ ] No hardcoded API keys in code

Demo:
[ ] Has a live demo (HF Spaces, Render, or video)
[ ] Demo works without needing to clone the repo
[ ] Demo is accessible on mobile

Technical Depth:
[ ] Shows non-trivial engineering decisions
[ ] Has measurable results (accuracy, latency, cost)
[ ] Could be explained clearly in an interview
</code></pre>

<h3>30-Day Job Search Action Plan Template</h3>
<pre><code class="language-text">WEEK 1 — Foundation
□ Finalize LinkedIn profile (all sections complete)
□ Finalize GitHub profile README
□ Deploy 2 projects to HF Spaces / Render
□ Publish 1 technical blog post
□ Identify 20 target companies (10 startup, 10 enterprise)
□ Connect with 5 AI engineers at target companies

WEEK 2 — Applications
□ Apply to 5 roles (quality > quantity — tailored cover letters)
□ Send 3 cold outreach messages to hiring managers
□ Publish 2nd blog post
□ Post 2 LinkedIn posts (tutorial format)
□ Follow up on Week 1 applications

WEEK 3 — Pipeline Building
□ Apply to 5 more roles
□ Attend 1 AI/ML meetup or online event
□ Request 3 LinkedIn recommendations
□ Interview prep: 2 more mock design sessions
□ Interview prep: 3 coding problems

WEEK 4 — Acceleration
□ Follow up on all pending applications
□ Send 5 more outreach messages
□ Publish 3rd blog post (this one should be your best)
□ Update resume with any new projects/results
□ Review and refine pitch based on real interview feedback
</code></pre>`,

  exercises: [
    {
      title: "Complete the Full Mock Interview Day",
      description: "Run the complete 4-part mock interview day under real conditions: (1) Systems Design (45 min, no notes, timed): choose question #1 (enterprise writing assistant). Write your complete design document. Immediately score yourself on the 6-category rubric. (2) Coding (45 min, no Google, timed): implement BM25 from scratch with TF-IDF, test on 5 sample documents. (3) Behavioural (30 min, recorded on your phone): answer all 5 STAR questions out loud. (4) Portfolio Audit: complete the checklist for all 5 featured projects. Compile all your scores. Identify your bottom weakness and write 5 specific action items to address it this week.",
      hint: "Simulate real conditions: no reference material during the timed rounds. For systems design, set an alarm for 5 minutes before time is up — this forces you to get to monitoring even if you spent too long on modelling. For BM25: IDF(t) = log((N - df(t) + 0.5) / (df(t) + 0.5)), TF(t,d) = (f(t,d) × (k1 + 1)) / (f(t,d) + k1 × (1 - b + b × |d|/avgdl)) where k1=1.2, b=0.75. The common mistake in mock interviews: writing code without explaining your thinking — narrate as you code."
    },
    {
      title: "Create Your 30-Day Job Search Action Plan",
      description: "Fill in the 30-Day Job Search Action Plan template with specifics: (1) research and list 20 target companies with: company name, role URL, why you're interested (1 sentence), and the name of the hiring manager or team lead on LinkedIn. (2) For each of 3 cold outreach targets: personalise the outreach template using a specific recent post or project of theirs. (3) Write your tailored cover letter template: 250 words that highlight your Rust + AI combination and your 3 best projects. (4) Schedule all deliverables in your calendar (applications, posts, outreach, follow-ups) as actual calendar events — 'what gets scheduled gets done'. Review progress weekly and adjust.",
      hint: "Target company research: LinkedIn Jobs → filter by 'AI Engineer' or 'ML Engineer' → filter 'Under 10 applicants' for best response rates. The Rust + AI angle: target companies building infrastructure-level AI (inference servers, ML platforms, edge AI, GPU compute) rather than application-level AI (chatbots, content tools). These companies specifically value systems engineering backgrounds. Search: 'LLM inference', 'ML platform', 'AI infrastructure' on LinkedIn jobs. Companies to look at: Modular, Groq, Fireworks AI, Together AI, Replicate, Modal, Fly.io."
    }
  ],

  resources: [
    { title: "ML Interview Handbook — Chip Huyen (free)", url: "https://huyenchip.com/ml-interviews-book/", type: "book" },
    { title: "Blind — Anonymous Tech Salary & Interview Discussions", url: "https://www.teamblind.com/", type: "tool" },
    { title: "Levels.fyi — Compensation Benchmarking", url: "https://www.levels.fyi/", type: "tool" },
    { title: "Pramp — Free Mock Technical Interviews", url: "https://www.pramp.com/", type: "tool" },
    { title: "Interviewing.io — Anonymous Mock Interviews", url: "https://interviewing.io/", type: "tool" },
    { title: "The ML Engineer's Handbook — Eugene Yan", url: "https://eugeneyan.com/writing/", type: "article" },
    { title: "NeetCode — Mock Interview Practice", url: "https://neetcode.io/practice", type: "tool" },
    { title: "STAR Method — Behavioral Interview Guide", url: "https://www.indeed.com/career-advice/interviewing/how-to-use-the-star-interview-response-technique", type: "article" },
    { title: "Chip Huyen — ML Interviews Book, System Design Chapter", url: "https://huyenchip.com/ml-interviews-book/contents/8.1-overview.html", type: "book" },
    { title: "Glassdoor — Interview Question Database", url: "https://www.glassdoor.com/Interview/index.htm", type: "tool" }
  ],

  quiz: [
    {
      question: "In a behavioural interview, you're asked: 'Tell me about a time your model underperformed in production.' What is the STAR-format weakness in this response: 'At my last job, we deployed an NLP model that had 95% accuracy in testing but only 75% in production. I fixed it by retraining the model.'",
      options: [
        "The response is too technical — interviewers don't want to hear about model accuracy",
        "The response is missing the Action detail (what specifically was done, what was investigated, what was learned) and the Result is vague (75% → what? what was the business impact?). Strong STAR answers spend 60% of time on Action and include quantified Results",
        "The response is too short — STAR answers should always be at least 5 minutes long",
        "The response incorrectly implies the candidate was personally responsible for the failure"
      ],
      answer: 1,
      explanation: "The Action and Result sections are the most important parts of a STAR answer — they demonstrate how you think and what you're capable of. The weak version says 'fixed it by retraining' — this tells the interviewer nothing about your problem-solving process. A stronger Action: 'I first hypothesised that training/serving skew was the cause. I analysed 200 production failures and found 3 categories: (1) users submitted images with different aspect ratios than training data, (2) lighting conditions differed, (3) the model had never seen handwritten text. I collected 500 examples of each failure category, added targeted augmentation (aspect ratio jitter, lighting variation, synthetic handwriting), retrained, and set up online monitoring to catch future distribution shifts.' A stronger Result: 'Accuracy improved to 91% production within 3 weeks. I also implemented weekly distribution monitoring, which has caught 2 drift incidents since, preventing recurrence. The monitoring system was adopted by 2 other teams.'"
    }
  ]
};
