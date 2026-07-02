// ═══════════════════════════════════════════════════════════════
// DAY 84 — Lesson: Technical Blogging & Thought Leadership
// Phase 8, Week 17 | Thursday | 3 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 84, phase: 8, week: 17,
  weekday: "Thursday",
  type: "lesson",
  title: "Technical Blogging & Thought Leadership for AI Engineers",
  shortTitle: "Technical Blogging",
  description: "Build a technical blog that establishes your AI engineering expertise: choose the right platform, write SEO-optimised technical posts, create viral tutorials, cross-post effectively, and build an audience systematically.",
  topics: ["technical-writing", "blogging", "seo", "hashnode", "dev-to", "medium", "content-strategy"],
  estimatedTime: "3 hours",
  difficulty: "beginner",
  techPills: [],

  objectives: [
    "Choose the optimal blogging platform for AI engineers: evaluate Hashnode, Dev.to, Medium, Substack, and personal sites on audience reach, monetisation, SEO, and control",
    "Write your first technical blog post: a step-by-step tutorial on one technique from this course, following the BLUF (Bottom Line Up Front) writing structure",
    "Implement SEO best practices for technical content: keyword research using Semrush free tier, title optimisation, meta descriptions, and internal linking strategy",
    "Set up a cross-posting workflow: publish on your primary platform, then syndicate to Dev.to, Medium, and LinkedIn with canonical URL to protect SEO",
    "Create a content idea bank: 20 blog post ideas sourced from course projects, common misconceptions, and 'how I built' case studies",
    "Analyse 5 successful AI engineering blogs to identify patterns: post frequency, format, topic selection, and engagement strategies"
  ],

  theory: `<h3>1. Platform Comparison for AI Engineers</h3>
<table class="comparison-table">
  <tr><th>Platform</th><th>Built-in Audience</th><th>SEO</th><th>Monetisation</th><th>Control</th><th>Recommendation</th></tr>
  <tr><td>Hashnode</td><td>Developer community</td><td>Excellent (custom domain)</td><td>Web3 tips</td><td>High (own domain)</td><td>⭐ Best for AI/ML devs</td></tr>
  <tr><td>Dev.to</td><td>3M+ developers</td><td>Good (canonical)</td><td>None native</td><td>Low</td><td>Best for cross-posting</td></tr>
  <tr><td>Medium</td><td>Large general tech</td><td>Strong domain authority</td><td>Partner Program</td><td>Low</td><td>Good for reach</td></tr>
  <tr><td>Substack</td><td>Newsletter-first</td><td>Limited</td><td>Paid subscriptions</td><td>Medium</td><td>Best for newsletters</td></tr>
  <tr><td>Personal site</td><td>None (you build it)</td><td>Full control</td><td>Full control</td><td>Complete</td><td>Long-term investment</td></tr>
</table>

<p><strong>Recommended strategy:</strong> Primary platform = Hashnode with custom domain (yourdomain.com/blog). Cross-post to Dev.to with canonical URL. For high-performing posts, manually cross-post to Medium. Build towards a Substack newsletter once you have 50+ engaged followers.</p>

<h3>2. The BLUF Technical Post Structure</h3>
<p>BLUF (Bottom Line Up Front): busy engineers decide in 10 seconds whether to read your post. Give them the conclusion first, then support it with evidence. This is the opposite of academic papers which build to a conclusion.</p>

<pre><code class="language-text">─────────────────────────────────────────────────────
POST TEMPLATE: "How I [Achieved Result] Using [Technology]"
─────────────────────────────────────────────────────

TITLE: Include the result + technology + hook
✗ "My Experience with DPO Fine-Tuning"
✓ "I Fine-Tuned a 7B LLM on $50. Here's Exactly How I Did It"

INTRODUCTION (100 words): State the problem + your solution + the result
"GPT-4 costs $0.15/1K tokens. For my use case (50K queries/day), that's $7,500/day.
I fine-tuned Phi-4-mini with DPO alignment, achieving 83% domain accuracy (vs 68% base)
at $0.00023/1K tokens — a 650x cost reduction. This post is the complete implementation."

PREREQUISITES (50 words): What readers need to know
"You'll need: Python 3.10+, CUDA GPU (or Google Colab free tier), HuggingFace account"

SECTION 1 — WHY THIS APPROACH
"Before diving in, here's why DPO beats RLHF for most use cases..."

SECTION 2 — THE IMPLEMENTATION
Code blocks with explanations. Each code block should:
- Have a comment explaining WHAT it does
- Have a comment explaining WHY (the non-obvious part)

SECTION 3 — RESULTS + BENCHMARKS
Tables, charts, numbers. "I ran this on 50 test prompts. Here are the results."

SECTION 4 — PITFALLS I HIT
"The three mistakes I made that you don't have to..."

CONCLUSION (50 words):
"Here's what you can do right now: [one clear action]. The full code is at [GitHub]."

CALL TO ACTION:
"If you found this useful, share it with your team. Questions? Comment below."
─────────────────────────────────────────────────────</code></pre>

<h3>3. SEO for Technical Content</h3>
<pre><code class="language-text">KEYWORD RESEARCH (using Ahrefs/Semrush free tier):

Primary keyword: "LLM fine-tuning tutorial" (Volume: 2,400/mo, KD: 35)
Secondary keywords: "DPO fine-tuning", "QLoRA tutorial", "phi-4-mini fine-tune"

TITLE OPTIMISATION:
Put the primary keyword early in the title.
Add a "power word" (Complete, Practical, Step-by-Step, Ultimate, Free)
Add a number if possible (7 Steps, 3 Techniques, 50% Faster)

✓ "Complete QLoRA Fine-Tuning Tutorial: Train a 7B LLM on Consumer GPU"

META DESCRIPTION (155 characters max):
"Learn how to fine-tune a 7B language model using QLoRA on a single 16GB GPU. 
Step-by-step tutorial with complete Python code. Achieve 83% domain accuracy."

INTERNAL LINKING:
Link each post to 2-3 other posts on your blog.
This builds topical authority and increases session duration.

CODE SEO:
Include runnable code snippets — Google indexes code.
Use GitHub Gists and embed them (gets indexed separately).

HEADERS:
Use H2/H3 for section headers with natural keyword variations.
H2: "Setting Up QLoRA for Fine-Tuning"
H3: "Choosing the Right LoRA Rank and Alpha"</code></pre>

<h3>4. Cross-Posting Workflow</h3>
<pre><code class="language-bash"># Step 1: Publish on primary platform (Hashnode/your site)
# Set canonical URL to: https://yourdomain.com/blog/post-title

# Step 2: Cross-post to Dev.to
# Settings → Edit Post → SEO → Canonical URL → paste your primary URL
# This tells Google that Hashnode is the original; Dev.to gets traffic, not duplicate penalty

# Step 3: Wait 3-5 days (Google indexes your primary first)

# Step 4: Cross-post to Medium (for high-performing posts only)
# Import Story → paste URL → Medium auto-imports from URL

# Step 5: LinkedIn
# Paste the first 300 words of the post in a LinkedIn article
# End with: "Read the full post with code: [link]"
# Post the LinkedIn article, then share it in your feed with a hook question</code></pre>

<h3>5. Content Ideas Bank: 20 Post Ideas from This Course</h3>
<pre><code class="language-text">TUTORIAL POSTS (step-by-step, high SEO value):
1. "Fine-Tuning Phi-4-mini with QLoRA: Complete Tutorial"
2. "Build a RAG System from Scratch in 200 Lines of Python"
3. "Deploying a Local LLM with Ollama + Docker: Step-by-Step"
4. "How to Build a DPO Preference Dataset from Scratch"
5. "Semantic Caching for LLM APIs: Reduce Costs by 40%"

ENGINEERING DEEP DIVES (thought leadership):
6. "Why I Use Rust for LLM Inference (And Why You Should Consider It)"
7. "The Hidden Cost of LLM Fine-Tuning: A Production Post-Mortem"
8. "Why RAG Still Beats Fine-Tuning for Most Enterprise Use Cases"
9. "GPTQ vs AWQ vs GGUF: A Practical Quantization Guide"
10. "Multi-Tenant LLM Serving: Architecture Decisions at Scale"

PROJECT CASE STUDIES (proof of work):
11. "How I Built a Privacy-First AI Platform for a Healthcare Client"
12. "Reducing LLM Inference Costs by 67%: A Real Case Study"
13. "Building an Enterprise SLM Platform: What I Would Do Differently"
14. "From Rust Engineer to AI Engineer: My 90-Day Journey"
15. "The Complete Architecture of My 83% Accuracy Fine-Tuned Model"

OPINION/ANALYSIS (engagement, shareability):
16. "Local LLMs in 2025: When They Make Sense and When They Don't"
17. "The Best SLM for Your Use Case: Phi-4 vs Gemma-3 vs Qwen-3 Compared"
18. "Why Most RAG Systems Fail in Production (and How to Fix Them)"
19. "EU AI Act for Engineers: What You Actually Need to Know"
20. "Is DPO Overhyped? My Honest Review After Fine-Tuning 5 Models"</code></pre>`,

  exercises: [
    {
      title: "Set Up Your Blog and Write Your First Post",
      description: "Set up a Hashnode blog with a custom subdomain (username.hashnode.dev or point your own domain). Configure: profile photo, bio (adapt your LinkedIn About), social links. Write your first complete technical blog post: choose any one tutorial from this course (e.g., 'How to Fine-Tune Phi-4-mini with QLoRA'). Requirements: (1) BLUF introduction — result in the first 3 sentences, (2) 3+ code blocks with explanations, (3) results table or benchmark chart, (4) 1 pitfall/mistake section, (5) 800-1,500 words total, (6) SEO-optimised title and meta description. Cross-post to Dev.to with canonical URL set to your Hashnode URL. Target: published by end of the day.",
      hint: "For a Hashnode blog post, use their built-in editor (supports markdown). The draft saves automatically. For code highlighting: use ```python triple backticks. For images: use their built-in image upload. SEO settings: click 'SEO' in the editor sidebar — set the meta description and OG image. For the results table: use Hashnode's table syntax (| col1 | col2 |). The most common first post mistake: starting with 'In this post, I will...' — start with the result instead: 'I fine-tuned a 7B model in 3 hours on a single GPU. Here's every step.'"
    },
    {
      title: "Analyse 3 Successful AI Engineering Blogs",
      description: "Study these three successful AI engineering blogs in depth: (1) Chip Huyen's blog (huyenchip.com), (2) Lilian Weng's blog (lilianweng.github.io), (3) Sebastian Raschka's newsletter (magazine.sebastianraschka.com). For each blog, analyse and document: post frequency, average post length, topic categories (tutorial/opinion/paper review), use of code/diagrams/tables, writing style (academic/conversational), social media promotion strategy, and what makes their best posts different from average posts. Write a 500-word synthesis: 'What I will adopt from each blog and what I will do differently'. This analysis will shape your content strategy for the next 6 months.",
      hint: "Use the Wayback Machine to see post frequency over time. For engagement metrics: check LinkedIn shares and comments on posts that were also shared to LinkedIn. Chip Huyen's key pattern: deep research + practical implications + clear writing. Lilian Weng's key pattern: comprehensive reference posts (everyone bookmarks them). Sebastian Raschka's key pattern: consistent weekly publication with a mix of paper reviews and tutorials. Your synthesis should identify: which of their strengths you can realistically replicate, and which gaps in their content you could fill with your unique Rust + AI angle."
    }
  ],

  resources: [
    { title: "Hashnode — Developer Blogging Platform", url: "https://hashnode.com/", type: "tool" },
    { title: "Dev.to — Developer Community", url: "https://dev.to/", type: "tool" },
    { title: "Google's Technical Writing Course (Free)", url: "https://developers.google.com/tech-writing", type: "official" },
    { title: "Semrush Free Tier — Keyword Research", url: "https://www.semrush.com/", type: "tool" },
    { title: "Carbon — Code Screenshots for Blog Posts", url: "https://carbon.now.sh/", type: "tool" },
    { title: "Chip Huyen's Blog — ML Engineering Reference", url: "https://huyenchip.com/", type: "article" },
    { title: "freeCodeCamp — Technical Writing Guide", url: "https://www.freecodecamp.org/news/technical-writing-for-developers/", type: "article" },
    { title: "Eugene Yan — Writing Advice for Engineers", url: "https://eugeneyan.com/writing/writing-advice/", type: "article" },
    { title: "Google Search Central — SEO Starter Guide", url: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide", type: "official" },
    { title: "Medium — Partner Program & Cross-Posting Guide", url: "https://help.medium.com/hc/en-us/articles/360033430254", type: "article" }
  ],

  quiz: [
    {
      question: "When cross-posting your technical blog post to Dev.to and Medium, what is a canonical URL and why is it critical for SEO?",
      options: [
        "A canonical URL is the shortest version of your URL that redirects to the full URL",
        "A canonical URL is an HTML tag that tells search engines which URL is the 'original' version of a piece of content. Without it, publishing the same post on multiple platforms creates duplicate content — Google penalises all versions. With canonical set to your primary blog URL, syndicated copies send their SEO value to the original",
        "A canonical URL is a unique identifier that prevents two posts from having the same title",
        "A canonical URL enables cross-platform commenting so all comments appear on one page"
      ],
      answer: 1,
      explanation: "Canonical URL is specified in the HTML head: <link rel='canonical' href='https://yourblog.com/original-post-url'/>. When Google crawls Dev.to and finds a post that has canonical set to your Hashnode blog, it understands: 'This is a syndicated copy — the original is at the canonical URL.' Google then passes the SEO credit (backlinks, engagement signals) to your original blog rather than to Dev.to. Without canonical: Google sees the same content on 3 platforms, can't determine which is original, and penalises all three by ranking none well. Dev.to makes this easy: in the post settings, there's a 'Canonical URL' field. Medium does too (via Import Story). Hashnode automatically sets its own canonical when you publish there first. Always publish on your primary platform first, then cross-post after 1-3 days."
    }
  ]
};
