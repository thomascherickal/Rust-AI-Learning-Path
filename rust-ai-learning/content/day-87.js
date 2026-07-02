// ═══════════════════════════════════════════════════════════════
// DAY 87 — Lesson: Negotiation, Compensation & Career Mapping
// Phase 8, Week 18 | Tuesday | 3 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 87, phase: 8, week: 18,
  weekday: "Tuesday",
  type: "lesson",
  title: "Negotiation, Compensation Benchmarking & Career Roadmap for AI Engineers",
  shortTitle: "Negotiation & Career Roadmap",
  description: "Negotiate your first AI engineering offer confidently: benchmark compensation using Levels.fyi and Glassdoor, understand equity structures, and map your 3-year career trajectory from junior to senior AI engineer.",
  topics: ["negotiation", "compensation", "equity", "career-roadmap", "offer-evaluation", "total-compensation"],
  estimatedTime: "3 hours",
  difficulty: "beginner",
  techPills: [],

  objectives: [
    "Benchmark realistic 2025 AI engineering salaries by level, location, and company type using Levels.fyi and LinkedIn Salary data",
    "Evaluate total compensation (TC) packages: understand RSU vesting schedules, signing bonuses, performance bonuses, and equity dilution",
    "Apply the 4-step negotiation framework: anchor high, justify with market data, never give a number first, and counter on all components simultaneously",
    "Identify the key signals that distinguish junior/mid/senior AI engineer roles beyond title: scope of impact, decision authority, ambiguity tolerance, and mentoring expectations",
    "Design your 3-year career roadmap: from AI Engineer to Senior AI Engineer to Staff Engineer or technical lead, with specific milestones for each transition",
    "Evaluate non-compensation factors: company AI maturity, learning opportunities, team quality, and exit optionality for future career growth"
  ],

  theory: `<h3>1. AI Engineer Compensation Benchmarks (2025)</h3>
<p>Data sourced from Levels.fyi, Glassdoor, and LinkedIn Salary (2025 ranges). These are Total Compensation (TC = base + bonus + equity annualised).</p>

<table class="comparison-table">
  <tr><th>Level</th><th>FAANG/Top AI Lab (US)</th><th>Growth Startup (US)</th><th>Enterprise (US)</th><th>Remote (Global)</th></tr>
  <tr><td>New Grad / L3</td><td>$180K-$220K TC</td><td>$120K-$160K</td><td>$100K-$130K</td><td>$60K-$100K</td></tr>
  <tr><td>Mid-level / L4</td><td>$250K-$350K TC</td><td>$160K-$220K</td><td>$130K-$170K</td><td>$80K-$130K</td></tr>
  <tr><td>Senior / L5</td><td>$380K-$600K TC</td><td>$220K-$320K</td><td>$170K-$250K</td><td>$100K-$180K</td></tr>
  <tr><td>Staff / L6</td><td>$600K-$1M+ TC</td><td>$300K-$500K</td><td>$220K-$350K</td><td>$150K-$250K</td></tr>
</table>

<div class="info-box note"><strong>India-specific benchmarks (₹, 2025 CTC):</strong> Senior AI Engineer at a product company: ₹25L-₹60L. Senior at FAANG India: ₹60L-₹1.5Cr. AI startup senior: ₹20L-₹40L + equity. Remote for US company: $50K-$100K USD.</div>

<h3>2. Understanding Equity</h3>
<pre><code class="language-text">RSU (Restricted Stock Units) — public companies:
- You receive shares that vest over time (typically 4 years, 1-year cliff)
- Value = shares × current stock price
- Risk: stock price can go down
- Example: 400 RSUs at $100/share = $40,000 annualised (10,000 RSUs / 4 years × $100)

Stock Options — private startups:
- Right to BUY shares at a fixed "strike price"
- Value = (current share price - strike price) × number of options
- Risk: worthless if company IPO/acquisition doesn't happen or price stays below strike
- Key question: "What is the current 409A valuation and preferred price?" (determines strike price)

Equity % — very early stage:
- 0.5%-2% for first 10 employees is typical
- Always ask: "What's the fully diluted share count?" to calculate your actual %
- Future funding rounds dilute your % (typically 15-25% per round)

How to evaluate startup equity:
- Ask for the number of outstanding shares (or your % ownership)
- Ask the last round valuation and preferred share price
- Research the market size and comparable exits in the space
- Be conservative: assume 10% of "face value" to account for liquidation preferences, dilution, and failure risk</code></pre>

<h3>3. The 4-Step Negotiation Framework</h3>
<pre><code class="language-text">RULE 1: Never give a number first
"What's your expected salary range?"
Answer: "I'd like to understand the full opportunity first.
What's the budgeted range for this role?"

RULE 2: When you must give a number — anchor high
Your target: $180K. Use: "Based on my research of similar roles at 
companies like [X], I'm targeting $195K-$215K base."
(Always anchor 10-15% above your target)

RULE 3: Always justify with market data
"I've been looking at Levels.fyi for comparable roles —
Senior AI Engineers with production LLM experience at similar 
companies are compensating $185K-$220K base. I'm targeting the
upper end given my Rust background which gives rare performance 
expertise."

RULE 4: Counter on all components simultaneously
Never just negotiate base salary.
Counter: "I'm excited about this offer. To get to yes today, I'd need:
$195K base (vs $180K offered), an additional 10% RSU grant,
and $15K signing bonus (given my [specific reason])."

The simultaneous counter: they can say no to one component 
but yes to others, and you still come out ahead.

RULE 5: Create urgency (if you have it)
"I have two other offers I'm evaluating by Friday —
I would strongly prefer to join your team, so if you can get 
to $195K base, I'll sign today."</code></pre>

<h3>4. Evaluating Non-Compensation Factors</h3>
<pre><code class="language-text">COMPANY AI MATURITY:
Questions to ask:
- "How many ML engineers do you have, and what's the ratio to data scientists?"
- "What's your model serving infrastructure? What's the current P99 latency?"
- "How do you measure model quality in production?"
- "What was the last model you retired? Why? What did you learn?"

Red flags:
- "We're just getting started with AI" (you'll be doing foundational work with no guidance)
- "We use OpenAI API for everything" (limited technical growth)  
- "Our ML team reports to marketing" (not a technical culture)

Green flags:
- Active ML team with clear career ladder
- Production models serving millions of users
- Strong MLOps/infra culture
- Published technical blog posts or papers

TEAM QUALITY:
- "Who would I be working most closely with? Can I talk to them?"
- "What has this team shipped in the last 3 months?"
- "Why is this role open? Did someone leave?"

LEARNING OPPORTUNITIES:
- Conference budget? (minimum $3K/year for senior)
- Time for open source / research? (20% time policies)
- Mentorship structure?
- Clear promotion process with written criteria</code></pre>

<h3>5. 3-Year Career Roadmap</h3>
<table class="comparison-table">
  <tr><th>Timeline</th><th>Level</th><th>What You Do</th><th>Milestone to Get There</th></tr>
  <tr><td>Now - 6mo</td><td>AI Engineer</td><td>Execute individual projects, learn systems, ship production models</td><td>This course + 5 public projects + first role</td></tr>
  <tr><td>6mo - 18mo</td><td>Mid-level AI Engineer</td><td>Own a feature end-to-end, mentor 1-2 junior engineers, improve team tools</td><td>Ship 2-3 production models; contribute to team architecture decisions</td></tr>
  <tr><td>18mo - 36mo</td><td>Senior AI Engineer</td><td>Lead a technical project, drive system design decisions, represent team externally</td><td>Lead 1 major system redesign; mentor 3+ engineers; external blog/talk recognition</td></tr>
  <tr><td>36mo+</td><td>Staff / Principal</td><td>Define technical strategy, solve org-level problems, influence company roadmap</td><td>Drive a multi-team initiative; 2+ papers/influential posts; hiring bar setter</td></tr>
</table>`,

  exercises: [
    {
      title: "Research Your Compensation Target and Practice Negotiation",
      description: "Research your target compensation: (1) Go to Levels.fyi and search for 'AI Engineer' or 'ML Engineer' at 3 companies you're targeting — record the median TC, base, bonus, and equity breakdown. (2) Check LinkedIn Salary for the same roles in your location. (3) Based on this research, set your negotiation target: base, equity (if startup, estimate value), and signing bonus. (4) Practice the negotiation script out loud: record yourself. Specifically practice: declining to give a number first, the simultaneous counter-offer, and handling 'this is our final offer'. (5) Write a 'negotiation cheat sheet' you'll have handy during the actual call: your BATNA (best alternative), your walk-away point, your target, and your opening anchor.",
      hint: "BATNA (Best Alternative To Negotiated Agreement) = your other offers or your current situation. If you have no other offers, create urgency by actively interviewing at multiple companies simultaneously. The negotiation is easier when you have alternatives. Never negotiate on your first call — always ask for the offer in writing and say 'I'd like to review with my family/advisors and get back to you by [date 2-3 days out]'. This gives you time to research and prepare a counter."
    },
    {
      title: "Design Your 3-Year Career Roadmap",
      description: "Create a detailed personal career roadmap: (1) Define your target state in 3 years: specific title, company type, compensation range, type of work (research vs applied, individual contributor vs management track). (2) Work backwards: what does 18 months look like? 6 months? (3) For each milestone, list the specific projects, skills, and recognition you need. (4) Identify your top 3 skill gaps between now and 18 months — create a specific learning plan for each. (5) Identify 3 people who are where you want to be in 3 years — what is their career trajectory? What path did they take? (6) Write a 1-page career roadmap document and share it with a mentor or trusted colleague for feedback.",
      hint: "Use LinkedIn to find people with 'Senior AI Engineer' or 'Staff ML Engineer' at companies you admire. Look at their career history: where did they start? What was their first AI role? What projects are they publicly known for? Most senior AI engineers have: a technical blog or Twitter/X presence, an open source contribution, and a pattern of increasing project scope over time. Your gaps analysis: compare their background at 6 months into their AI career vs where you'll be at 6 months. What's different? What do you need to accelerate?"
    }
  ],

  resources: [
    { title: "Levels.fyi — Compensation Data by Company and Level", url: "https://www.levels.fyi/", type: "tool" },
    { title: "Glassdoor — Salary and Interview Reviews", url: "https://www.glassdoor.com/", type: "tool" },
    { title: "Negotiating a Job Offer — Harvard Business Review", url: "https://hbr.org/2014/04/15-rules-for-negotiating-a-job-offer", type: "article" },
    { title: "Equity 101 for Software Engineers", url: "https://carta.com/learn/equity/equity-101/", type: "article" },
    { title: "Patrick McKenzie on Salary Negotiation", url: "https://www.kalzumeus.com/2012/01/23/salary-negotiation/", type: "article" },
    { title: "Pragmatic Engineer — Compensation & Career Newsletter (free posts)", url: "https://newsletter.pragmaticengineer.com/", type: "article" },
    { title: "Ramit Sethi — How to Negotiate Salary (free guide)", url: "https://www.iwillteachyoutoberich.com/how-to-negotiate-salary/", type: "article" },
    { title: "Candor — Salary Negotiation Scripts (free)", url: "https://candor.co/guides/salary-negotiation", type: "article" },
    { title: "US Bureau of Labor Statistics — Occupational Outlook Handbook", url: "https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm", type: "official" },
    { title: "Stack Overflow Developer Survey — Salary Data", url: "https://survey.stackoverflow.co/2024/", type: "article" }
  ],

  quiz: [
    {
      question: "A startup offers you $140K base + 50,000 stock options at a $2 strike price. The company's current 409A valuation is $5/share with 10M fully diluted shares. How do you calculate the current value of your options?",
      options: [
        "50,000 options × $2 strike price = $100,000",
        "50,000 options × ($5 current - $2 strike) = $150,000 current paper value; but this is the 409A (common stock) value — preferred shareholders get paid first in an exit, so apply a conservative 20-30% discount: realistic current value ≈ $30K-$45K",
        "50,000 options / 10M shares × current valuation = $2,500",
        "Options have no current value — they only become valuable at IPO"
      ],
      answer: 1,
      explanation: "The calculation: 50,000 options × ($5 - $2) = $150,000 paper value. But this is the optimistic number. The realistic calculation must discount for: (1) Liquidation preferences — investors (preferred shareholders) get paid back their investment first, often 1x-2x, before common shareholders (you) see any proceeds. If the company raised $5M at a $25M valuation, preferred get $5M-$10M first. (2) Participation rights — some preferred shareholders participate in remaining proceeds after their liquidation preference. (3) Dilution — future funding rounds will issue more shares, reducing your percentage. (4) Exit probability — most startups don't have successful exits. A realistic discount for a Series A startup: 15-25% of paper value. The key questions to ask: 'What is the preference stack? Is there a 1x non-participating preference?' A 1x non-participating liquidation preference is startup-standard and acceptable. 2x or participating preferences significantly reduce your potential upside."
    }
  ]
};
