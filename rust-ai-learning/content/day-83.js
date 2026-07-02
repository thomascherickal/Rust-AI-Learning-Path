// ═══════════════════════════════════════════════════════════════
// DAY 83 — Lesson: LinkedIn Strategy for AI Engineers
// Phase 8, Week 17 | Wednesday | 3 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 83, phase: 8, week: 17,
  weekday: "Wednesday",
  type: "lesson",
  title: "LinkedIn Strategy for AI Engineers: Profile, Content & Outreach",
  shortTitle: "LinkedIn Strategy",
  description: "Build a high-impact LinkedIn presence for AI engineering roles: optimise your profile for recruiter search, create a 30-day content calendar, write technical posts that go viral, and develop an outreach strategy for cold reaching hiring managers.",
  topics: ["linkedin-optimization", "personal-branding", "technical-content", "recruiter-strategy", "outreach-templates"],
  estimatedTime: "3 hours",
  difficulty: "beginner",
  techPills: [],

  objectives: [
    "Rewrite your LinkedIn headline and About section using the AI engineer positioning formula to appear in recruiter searches",
    "Optimise your Skills section with the exact keywords that populate AI engineering job postings in 2025",
    "Create 5 high-performing LinkedIn post formats: tutorial, project showcase, 'X things I learned', opinion piece, and tool comparison",
    "Develop a 4-week content calendar publishing schedule and write the first 4 posts",
    "Write 3 outreach templates for: hiring managers, technical leads, and AI engineers you admire — with the personalisation formula that gets 40%+ response rates",
    "Set up LinkedIn Sales Navigator filters (free trial) or standard search to find AI engineering roles before they're widely posted"
  ],

  theory: `<h3>1. The AI Engineer LinkedIn Positioning Formula</h3>
<p>Your LinkedIn headline is the most important searchable real estate on your profile. Recruiters search by keyword, and your headline determines whether you appear. The formula:</p>

<div class="info-box note">
<strong>Headline Formula:</strong> [Role] | [Specialisation #1] + [Specialisation #2] | [Unique Differentiator]<br><br>
<strong>Bad:</strong> "Software Engineer at Company X"<br>
<strong>Better:</strong> "AI Engineer | Python + LLMs"<br>
<strong>Best:</strong> "AI/LLM Engineer | RAG Systems + Fine-Tuning | Rust Background — Building Production AI at the Performance/Cost Frontier"
</div>

<h3>2. Profile Sections That Get You Shortlisted</h3>

<p><strong>About Section (3-paragraph structure):</strong></p>
<pre><code class="language-text">Paragraph 1 — THE HOOK (Who you are and your unique angle):
"I'm an AI engineer who builds production LLM systems with the performance focus of a 
systems engineer. My background in Rust and distributed systems means I approach AI 
deployment differently: P99 latency, memory efficiency, and cost-per-inference are 
first-class concerns, not afterthoughts."

Paragraph 2 — WHAT YOU'VE BUILT (Concrete proof):
"Over the past year, I've built and deployed:
• A multi-tenant LLM platform serving 500K+ requests/day across 5 enterprise customers
• A fine-tuned SLM (Phi-4-mini + DPO alignment) achieving 83% on domain benchmarks 
  vs 68% for the base model — at 1/10th the cost of GPT-4
• A local AI deployment stack (Docker + Ollama + ChromaDB) for privacy-sensitive 
  healthcare customers who cannot use cloud APIs"

Paragraph 3 — WHO YOU'RE LOOKING FOR:
"I'm looking for senior AI engineering roles where I can work on: 
LLM inference optimization, RAG system architecture, or AI platform engineering.
Open to: startup (Series A/B) or enterprise ML platform teams.

📫 Reach me at: [email] | [portfolio site]"</code></pre>

<h3>3. High-Performing LinkedIn Post Formats</h3>
<p><strong>Format 1: The Tutorial (Highest Engagement for Technical Audiences)</strong></p>
<pre><code class="language-text">Title Line: "How I reduced my LLM inference cost by 67% without changing the model"

Here's the exact implementation (with code):

The problem: GPT-4o costs $0.015/1K output tokens.
For our use case (500K queries/day), that's $7,500/day.

Here's what I did:

Step 1: Semantic Cache (biggest win)
I added cosine similarity lookup before every LLM call.
Threshold: 0.95 similarity → return cached response.
Result: 45% cache hit rate. Cost immediately halved.

[Code snippet showing 15 lines of Python]

Step 2: Model Cascading
Simple queries → GPT-4o-mini ($0.00015/1K tokens)
Complex queries → GPT-4o (only 12% of traffic)
Detection: input token count + query complexity classifier

Step 3: Response Streaming
Doesn't reduce cost but reduces perceived latency by 60%.
Users cancel 20% fewer requests when they see tokens stream.

Total: 67% cost reduction. $7,500/day → $2,450/day.
At scale: $1.8M/year saved.

Save this. Apply it to your LLM app this week.

#LLMEngineering #AIEngineering #Python #MachineLearning</code></pre>

<p><strong>Format 2: Project Showcase</strong></p>
<pre><code class="language-text">Title Line: "I built a 100% local AI assistant that runs on your laptop. Here's how:"

[GIF or screenshot of the UI]

Motivation: My client couldn't use ChatGPT — their documents are HIPAA-protected.
Solution: A local-first AI stack. Zero data leaves the machine.

The complete stack:
• Ollama → local LLM inference (Phi-4-mini, ~35 tok/s on M2 Mac)
• nomic-embed-text → local embeddings (768d, 35MB model)
• ChromaDB → persistent vector store (on-disk, no cloud)
• Streamlit → clean UI with document upload

The interesting part: the whole thing runs at 2 tokens/second on a Raspberry Pi.
Actual privacy. Not just "we promise we don't look."

Full code → [GitHub link]
Live demo → [HF Spaces link]

What would you use local AI for?

#LocalAI #Privacy #LLM #OpenSource</code></pre>

<h3>4. Cold Outreach Templates That Get Responses</h3>
<p><strong>Template A: Outreach to a Hiring Manager</strong></p>
<pre><code class="language-text">Subject: Rust + AI Engineer — saw your recent post on [specific topic]

Hi [Name],

I saw your post about [specific technical challenge/announcement] — [1 genuine sentence 
about why it resonated].

I've spent the past 90 days going deep on production LLM systems — specifically the 
intersection of systems performance (my background) and AI engineering. 

Three things I've shipped that might be relevant to [Company]'s AI work:
• Multi-tenant LoRA adapter platform (500K req/day, 5 enterprise customers)
• DPO fine-tuned SLM: 83% domain accuracy vs 68% base model baseline
• Rust inference service: 2x lower P99 latency vs Python equivalents

If [Company] has a need for someone who thinks about AI engineering from both the ML 
and systems perspective, I'd love 20 minutes to learn about what you're building.

Portfolio: [link] | GitHub: [link]

No worries if the timing isn't right — appreciate what you're building at [Company].

Thomas</code></pre>

<p><strong>Template B: Outreach to an AI Engineer You Admire</strong></p>
<pre><code class="language-text">Hi [Name],

Your [specific article/talk/project] on [topic] changed how I think about [specific thing].
I implemented [something from it] and it [specific result].

I'm transitioning from systems engineering (Rust/distributed systems) into AI engineering.
I've been building: [2-line summary of your most relevant project].

Two questions that I haven't been able to find answered elsewhere:
1. [Specific technical question]
2. [Career question relevant to their path]

I know you're busy — even one answer would be incredibly valuable.

Thomas</code></pre>

<h3>5. The 30-Day Content Calendar</h3>
<table class="comparison-table">
  <tr><th>Week</th><th>Monday</th><th>Wednesday</th><th>Friday</th></tr>
  <tr><td>Week 1</td><td>Tutorial: How RAG works (with code)</td><td>Project showcase: Local AI Platform</td><td>Opinion: Why fine-tuning beats prompting for X</td></tr>
  <tr><td>Week 2</td><td>"5 things I learned fine-tuning Phi-4-mini"</td><td>Tool comparison: Ollama vs vLLM</td><td>Tutorial: DPO in 50 lines of Python</td></tr>
  <tr><td>Week 3</td><td>Project: Rust inference service benchmark</td><td>"The hardest bug I debugged this month"</td><td>Opinion: When not to use an LLM</td></tr>
  <tr><td>Week 4</td><td>"How I structure a 90-day AI learning plan"</td><td>Project showcase: Enterprise SLM Platform</td><td>Reflection: What surprised me about AI engineering</td></tr>
</table>`,

  exercises: [
    {
      title: "Rewrite Your Entire LinkedIn Profile",
      description: "Systematically update every section of your LinkedIn profile: (1) Profile photo: professional, good lighting, not a selfie. (2) Background banner: use Canva to create a banner showing your tech stack (Rust + Python + AI icons + your tagline). (3) Headline: follow the formula above — test 2 variations for 2 weeks each. (4) About: write all 3 paragraphs using the template, with your actual projects and numbers. (5) Experience: rewrite each job description as bullet points starting with strong verbs (Designed, Built, Reduced, Improved) with metrics. (6) Skills: add these exact terms — Large Language Models, Retrieval-Augmented Generation, PyTorch, HuggingFace Transformers, Fine-Tuning, Rust, MLOps, Vector Databases, LLM Evaluation. (7) Featured section: add links to 3 best projects and your HF Spaces demo. Request 3 LinkedIn recommendations from colleagues or managers.",
      hint: "For metrics in your About section if you don't have production numbers yet, use your course projects: 'Fine-tuned Phi-4-mini from 68% → 83% task accuracy' or 'Built inference service with 2x lower P99 latency vs Python implementation'. These are real results from real projects — they count. For the banner: Canva template search 'LinkedIn Banner Tech' → customize colors, add your headline and tech stack logos. Recommendations: reach out to former colleagues, managers, or classmates with a specific ask: 'Would you write 3-4 sentences about our work on [project]?'"
    },
    {
      title: "Write and Schedule Your First 4 LinkedIn Posts",
      description: "Write all 4 posts from Week 1 of your content calendar. For each post: (1) write a draft following the format template (tutorial/showcase/opinion), (2) include at least one code snippet or image/GIF, (3) end with a genuine question to drive comments, (4) add 3-5 relevant hashtags (not 30 — that looks spammy). Schedule them using LinkedIn's native scheduling feature or Buffer/Hootsuite. For the first tutorial post: choose your best technical insight from this course (RAG pipeline, fine-tuning technique, Rust optimization). Track: impressions, comments, and profile views for the week after posting. Adjust future posts based on what performs best.",
      hint: "Best posting times for LinkedIn: Tuesday-Thursday, 8-9am or 5-6pm in your timezone. For code snippets in LinkedIn: use a code screenshot tool like carbon.now.sh for beautiful syntax-highlighted images (LinkedIn doesn't render markdown code blocks). Image posts get 2x more impressions than text-only. The question at the end: 'What techniques are you using to reduce LLM costs?' or 'Have you tried local LLMs for privacy-sensitive use cases?' — genuine questions get genuine responses."
    }
  ],

  resources: [
    { title: "LinkedIn Profile Optimization Guide — Andrew Raso", url: "https://andrewraso.com/linkedin-optimization-guide/", type: "article" },
    { title: "Canva — LinkedIn Banner Templates", url: "https://www.canva.com/linkedin-banners/templates/", type: "tool" },
    { title: "Buffer — Social Media Scheduling", url: "https://buffer.com/", type: "tool" },
    { title: "Carbon — Beautiful Code Screenshots", url: "https://carbon.now.sh/", type: "tool" },
    { title: "LinkedIn Creator Mode Guide", url: "https://www.linkedin.com/help/linkedin/answer/a726523/linkedin-creator-mode", type: "official" },
    { title: "Technical Content Writing for Developers", url: "https://developers.google.com/tech-writing", type: "article" },
    { title: "LinkedIn Algorithm Guide — Social Media Examiner", url: "https://www.socialmediaexaminer.com/linkedin-algorithm-how-it-works/", type: "article" },
    { title: "How to Write a Cold Outreach Message — HubSpot Blog", url: "https://blog.hubspot.com/sales/cold-email-templates", type: "article" },
    { title: "GitHub — Personal Branding for Developers", url: "https://github.blog/developer-skills/career-growth/", type: "article" },
    { title: "freeCodeCamp — Personal Branding Guide", url: "https://www.freecodecamp.org/news/personal-branding-for-developers/", type: "article" }
  ],

  quiz: [
    {
      question: "You have a project that reduced LLM API costs by 67%. How should you frame this in a LinkedIn post to maximise engagement?",
      options: [
        "Write a detailed technical paper explaining all the mathematics behind semantic caching and model cascading",
        "Lead with the business impact number (67% cost reduction, $1.8M/year saved), then walk through the 3 specific techniques step-by-step with code snippets — making it immediately actionable so readers can implement it today",
        "Post the GitHub repository link with a brief 'Check out my new project' message",
        "Write a humble, vague post saying 'I improved my LLM system performance' without specific numbers to avoid appearing boastful"
      ],
      answer: 1,
      explanation: "High-performing LinkedIn content follows the 'Lead with value, prove with specifics' formula. The business impact number (67%, $1.8M/year) stops the scroll — it's concrete and impressive. The step-by-step breakdown with code makes it actionable: readers learn something they can immediately implement. This creates reciprocal value — you gave them something useful, so they engage (like, comment, share). The worst mistake is being vague: 'I improved performance' tells nobody anything. The second worst is being technical without the business framing: a senior engineer reading 'I implemented cosine similarity caching with 0.95 threshold' doesn't immediately understand why they should care. Always lead with the result (cost, speed, accuracy, revenue) and then explain how."
    }
  ]
};
