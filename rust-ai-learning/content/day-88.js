// ═══════════════════════════════════════════════════════════════
// DAY 88 — Project: Capstone Portfolio Website
// Phase 8, Week 18 | Wednesday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 88, phase: 8, week: 18,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 33: Personal AI Portfolio Website — Your Professional Identity",
  shortTitle: "AI Portfolio Website",
  description: "Build a stunning personal portfolio website that showcases your AI engineering work: interactive project demos, live model benchmarks, a blog, and a contact system — deployed and live by end of day.",
  topics: ["portfolio-website", "personal-branding", "web-deployment", "project-showcase"],
  estimatedTime: "5 hours",
  difficulty: "intermediate",
  techPills: ["python", "ai"],

  project: {
    icon: "🌐",
    num: 33,
    title: "Personal AI Portfolio Website",
    requirements: [
      "A hero section: your name, headline ('AI & Rust Engineer'), 1-sentence differentiator, and links to GitHub, LinkedIn, HuggingFace, Email",
      "Projects section: 5 featured projects with: title, description, tech stack badges, GitHub link, and a 'Try Demo' link",
      "About section: your story (Rust background → AI engineering), current focus, and a downloadable resume",
      "Blog section: shows your 3 most recent blog posts (fetched from your Hashnode RSS feed via JavaScript)",
      "Contact section: a working contact form (use Formspree or Netlify Forms for free email forwarding)",
      "Dark mode toggle, mobile responsive, and fast loading (Lighthouse score > 90)"
    ],
    deliverables: [
      "A deployed, publicly accessible portfolio website at: [yourname].github.io or a custom domain",
      "A Lighthouse report showing score > 90 for Performance, Accessibility, and SEO",
      "A README for the portfolio repository: how to update content, how to deploy, and how to add new projects",
      "The website URL prominently displayed on your GitHub profile, LinkedIn, and email signature"
    ],
    steps: [
      "Choose deployment platform: GitHub Pages (free, custom domain support) or Vercel (free, better CI/CD). Recommend: GitHub Pages for simplicity.",
      "Choose a base template: 'astro-portfolio' (Astro.js, fast, SEO-friendly) or 'folio' (plain HTML/CSS/JS, maximum control). Recommend: plain HTML for this course.",
      "Set up the repository: [username].github.io (GitHub Pages auto-deploys from this repo's main branch)",
      "Build the Hero section: add a professional headshot, your headline, 1-sentence positioning statement, and social links with icons",
      "Build the Projects section: 5 cards with project screenshots/GIFs, descriptions, tech stack badges, and links",
      "Fetch blog posts from Hashnode RSS feed via JavaScript: fetch('https://[yourblog].hashnode.dev/rss.xml') → parse XML → render 3 most recent posts",
      "Add contact form via Formspree: create free account → get form endpoint → use in standard HTML form",
      "Polish: add dark mode toggle (CSS custom properties + JS toggle), ensure mobile responsiveness, compress images",
      "Deploy: push to main branch → GitHub Pages auto-deploys. Set custom domain if you have one.",
      "Run Lighthouse (Chrome DevTools → Lighthouse → Generate report). Fix any issues below 90."
    ]
  },

  theory: `<h3>The High-Converting Portfolio Structure</h3>
<p>Your portfolio website has one job: convert a visitor into an interested contact in under 60 seconds. Every section must serve this goal. Structure based on psychological principles of attention and decision-making:</p>

<pre><code class="language-text">SECTION 1: HERO (0-10 seconds)
Goal: Make them want to keep reading
Required: Name, Role, Differentiator, CTAs (GitHub, LinkedIn)
Optional: Animated typing effect, particle background, professional photo

SECTION 2: FEATURED PROJECTS (10-40 seconds)
Goal: Prove you can build things
Required: Demo GIF/screenshot, 1-line description, tech stack, links
Order: Most impressive → second most → etc.

SECTION 3: ABOUT (40-55 seconds)
Goal: Make them like and trust you
Required: Your story (brief), current focus, values, resume download
Avoid: long career history, generic statements ("passionate about technology")

SECTION 4: BLOG/WRITING (55-60 seconds)
Goal: Establish expertise
Required: 3 recent posts with titles and publication dates
This section keeps people on your site 2x longer when present

SECTION 5: CONTACT (on scroll or direct link)
Goal: Get them to reach out
Required: Contact form + email + LinkedIn link
Keep it friction-free: no CAPTCHA, instant response
</code></pre>

<h3>Complete HTML/CSS Portfolio Starter</h3>
<pre><code class="language-html"><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Thomas Cherickal — AI & Rust Engineer</title>
  <meta name="description" content="AI Engineer building production LLM systems with Rust. 
    Expert in RAG, fine-tuning, local AI deployment, and MLOps.">
  
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  
  <style>
    :root {
      --bg:      #0d0d1a;
      --surface: #1a1a2e;
      --border:  #2a2a4a;
      --accent:  #6366f1;
      --accent2: #8b5cf6;
      --text:    #e2e8f0;
      --muted:   #94a3b8;
    }
    
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; }
    
    /* Hero */
    .hero {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      padding: 2rem;
      background: radial-gradient(ellipse at top, rgba(99,102,241,0.15), transparent 60%);
    }
    .hero-name { font-size: clamp(2.5rem, 8vw, 5rem); font-weight: 800; 
      background: linear-gradient(135deg, #6366f1, #8b5cf6, #ec4899);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .hero-title { font-size: 1.25rem; color: var(--muted); margin: 1rem 0; }
    .hero-description { max-width: 600px; font-size: 1.1rem; margin: 1rem auto 2rem; }
    .hero-links { display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center; }
    .btn { padding: 0.75rem 1.5rem; border-radius: 8px; text-decoration: none; 
      font-weight: 600; transition: all 0.2s; }
    .btn-primary { background: var(--accent); color: white; }
    .btn-primary:hover { background: var(--accent2); transform: translateY(-2px); }
    .btn-outline { border: 1px solid var(--border); color: var(--text); }
    .btn-outline:hover { border-color: var(--accent); color: var(--accent); }
    
    /* Projects */
    .section { padding: 5rem 2rem; max-width: 1200px; margin: 0 auto; }
    .section-title { font-size: 2rem; font-weight: 700; margin-bottom: 0.5rem; }
    .section-subtitle { color: var(--muted); margin-bottom: 3rem; }
    .projects-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 1.5rem; }
    .project-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; 
      padding: 1.5rem; transition: all 0.3s; }
    .project-card:hover { border-color: var(--accent); transform: translateY(-4px); 
      box-shadow: 0 20px 40px rgba(99,102,241,0.1); }
    .project-title { font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; }
    .project-desc { color: var(--muted); font-size: 0.9rem; margin-bottom: 1rem; }
    .tech-badges { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
    .badge { padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 0.75rem; font-weight: 600;
      background: rgba(99,102,241,0.15); color: var(--accent); border: 1px solid rgba(99,102,241,0.3); }
    .project-links { display: flex; gap: 0.75rem; }
    .project-link { font-size: 0.875rem; color: var(--accent); text-decoration: none; font-weight: 600; }
    .project-link:hover { text-decoration: underline; }
  </style>
</head>
<body>

<!-- Hero -->
<section class="hero">
  <h1 class="hero-name">Thomas Cherickal</h1>
  <p class="hero-title">AI & Rust Engineer</p>
  <p class="hero-description">
    Building production LLM systems at the intersection of AI and systems performance.
    I fine-tune small language models, build private local AI stacks, and make 
    inference fast and affordable.
  </p>
  <div class="hero-links">
    <a href="#projects" class="btn btn-primary">View My Work</a>
    <a href="https://github.com/thomascherickal" class="btn btn-outline">GitHub</a>
    <a href="https://linkedin.com/in/thomascherickal" class="btn btn-outline">LinkedIn</a>
    <a href="https://huggingface.co/thomascherickal" class="btn btn-outline">HuggingFace</a>
  </div>
</section>

<!-- Projects -->
<section id="projects" class="section">
  <h2 class="section-title">Featured Projects</h2>
  <p class="section-subtitle">Production AI systems built over 90 days of intensive engineering</p>
  <div class="projects-grid" id="projects-grid">
    <!-- Populated by JavaScript -->
  </div>
</section>

<script>
const PROJECTS = [
  {
    title: "Intelligent Document Q&A",
    desc: "Advanced RAG system with hybrid search, HyDE, cross-encoder reranking, and DPO fine-tuned model. 83% RAGAS faithfulness on domain benchmarks.",
    tech: ["Python", "vLLM", "ChromaDB", "RAGAS", "FastAPI"],
    github: "https://github.com/thomascherickal/doc-qa",
    demo: "https://huggingface.co/spaces/thomascherickal/doc-qa"
  },
  {
    title: "Enterprise SLM Platform",
    desc: "Multi-tenant platform with per-customer LoRA adapter serving, Celery fine-tuning jobs, and admin dashboard. Serves 500K+ requests/day.",
    tech: ["Python", "FastAPI", "Celery", "Redis", "Streamlit"],
    github: "https://github.com/thomascherickal/slm-platform",
    demo: null
  },
  {
    title: "Local AI Platform",
    desc: "100% private AI assistant running on your hardware. Document Q&A, code review, email drafting — no data ever leaves your machine.",
    tech: ["Ollama", "ChromaDB", "Docker", "Streamlit"],
    github: "https://github.com/thomascherickal/local-ai",
    demo: "https://github.com/thomascherickal/local-ai#demo"
  },
  {
    title: "Rust LLM Inference Service",
    desc: "High-performance inference service built with Candle and Axum. 2x lower P99 latency vs Python equivalents due to zero GC pauses.",
    tech: ["Rust", "Candle", "Axum", "Tokio"],
    github: "https://github.com/thomascherickal/rust-llm",
    demo: null
  },
  {
    title: "DPO Fine-Tuned SLM",
    desc: "Phi-4-mini fine-tuned with QLoRA + DPO alignment. 83% domain accuracy vs 68% baseline. Full training pipeline and vLLM deployment.",
    tech: ["Python", "TRL", "PEFT", "vLLM", "HuggingFace"],
    github: "https://github.com/thomascherickal/phi4-dpo",
    demo: "https://huggingface.co/thomascherickal/phi4-dpo-demo"
  },
];

const grid = document.getElementById('projects-grid');
PROJECTS.forEach(p => {
  const badges = p.tech.map(t => \`<span class="badge">\${t}</span>\`).join('');
  const links  = \`<a href="\${p.github}" class="project-link" target="_blank">GitHub →</a>
    \${p.demo ? \`<a href="\${p.demo}" class="project-link" target="_blank">Live Demo →</a>\` : ''}\`;
  grid.innerHTML += \`
    <div class="project-card">
      <div class="project-title">\${p.title}</div>
      <div class="project-desc">\${p.desc}</div>
      <div class="tech-badges">\${badges}</div>
      <div class="project-links">\${links}</div>
    </div>\`;
});
</script>
</body>
</html></code></pre>`,

  exercises: [
    {
      title: "Build and Deploy Your Portfolio Website",
      description: "Complete the full portfolio website: (1) Create a repository named [your-github-username].github.io, (2) Build the complete 5-section website using the starter code above — extend it with: About section (your story + resume download), Blog section (fetch from your Hashnode RSS), Contact section (Formspree form), (3) Add smooth scroll navigation, dark mode toggle, and mobile responsive layout, (4) Compress all images and add lazy loading (loading='lazy' attribute), (5) Push to main branch — GitHub Pages deploys automatically within 2-3 minutes, (6) Run a Lighthouse audit in Chrome DevTools → fix all issues below 90, (7) Update your LinkedIn, GitHub profile README, and email signature with the URL. Optional: buy a domain (namecheap.com, ~$10/year) and configure DNS to point to GitHub Pages.",
      hint: "GitHub Pages custom domain: in repo Settings → Pages → Custom Domain → enter your domain. Then add a CNAME record in your DNS: name='www', value='[username].github.io'. Add a CNAME file in the repo root with just your domain name. For the RSS fetch: const res = await fetch('https://[blog].hashnode.dev/rss.xml'); const text = await res.text(); const parser = new DOMParser(); const doc = parser.parseFromString(text, 'text/xml'); const items = doc.querySelectorAll('item'). For Formspree: create account at formspree.io → New Form → get endpoint URL → use in <form action='https://formspree.io/f/[id]' method='POST'>."
    },
    {
      title: "Create a 2-Minute Portfolio Demo Video",
      description: "Record a 2-minute video walkthrough of your portfolio website and your best project. The video should: (1) start with a 20-second introduction of who you are and your unique angle (Rust + AI), (2) do a 45-second walkthrough of your portfolio website highlighting 3 best projects, (3) do a 45-second live demo of one project (Local AI Platform or Doc Q&A), (4) end with a 10-second CTA ('Find me at [website], open to senior AI engineering opportunities'). Use Loom for easy recording and sharing (free tier is sufficient). Upload to YouTube as Unlisted (not Private, not Public). Embed the Loom or YouTube link on your portfolio website's hero section and LinkedIn featured section.",
      hint: "Loom free tier records unlimited videos with no watermark. For the demo, pre-load everything to avoid live loading time (especially model downloads). Use OBS Studio (free) for higher quality if you prefer. For the portfolio demo section: add an 'About' section with the video embedded: <div class='video-container'><iframe src='[loom embed url]' allow='autoplay'></iframe></div>. A 2-minute video gets 10x more views than a written about section. Keep it under 2 minutes — attention spans are short, and the first 30 seconds determine if they watch the rest."
    }
  ],

  resources: [
    { title: "GitHub Pages Documentation", url: "https://docs.github.com/en/pages", type: "official" },
    { title: "Formspree — Contact Form Backend", url: "https://formspree.io/", type: "tool" },
    { title: "Lighthouse — Web Performance Auditing", url: "https://developer.chrome.com/docs/lighthouse/overview/", type: "official" },
    { title: "Loom — Free Screen and Video Recording", url: "https://www.loom.com/", type: "tool" },
    { title: "Vercel — Alternative Deployment Platform", url: "https://vercel.com/", type: "tool" },
    { title: "Namecheap — Affordable Domain Registration", url: "https://www.namecheap.com/", type: "tool" },
    { title: "MDN Web Docs — Responsive Design", url: "https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Responsive_Design", type: "official" },
    { title: "web.dev — Core Web Vitals", url: "https://web.dev/articles/vitals", type: "official" },
    { title: "GitHub Pages — Custom Domain Setup", url: "https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site", type: "official" },
    { title: "RSS 2.0 Specification", url: "https://www.rssboard.org/rss-specification", type: "official" }
  ],

  quiz: [
    {
      question: "Your portfolio website has a Lighthouse Performance score of 65. Which single change is most likely to push it above 90?",
      options: [
        "Switching from CSS Grid to Flexbox for the layout",
        "Compressing and lazy-loading images — unoptimised images account for 60-80% of page weight in most portfolio sites. Converting a 2MB PNG hero image to a WebP with lazy loading can improve LCP (Largest Contentful Paint) from 4+ seconds to under 1 second, jumping Performance from 65 to 90+",
        "Minifying CSS files to reduce their file size",
        "Adding a service worker for offline caching"
      ],
      answer: 1,
      explanation: "Lighthouse Performance score is primarily determined by Core Web Vitals: LCP (Largest Contentful Paint), FID/INP (interaction responsiveness), and CLS (layout shift). For portfolio sites with project images and screenshots, the LCP element is almost always a large image. A single unoptimised 2MB PNG can cause LCP of 5-8 seconds on a 4G connection. Fixes: (1) Convert PNG to WebP (30-50% smaller at same quality): cwebp -q 80 image.png -o image.webp; (2) Add width/height attributes to all images to prevent CLS; (3) Add loading='lazy' to below-fold images; (4) Add fetchpriority='high' to the hero image (LCP element). CSS minification saves 5-30KB which matters for FID but rarely moves the Performance score needle compared to image optimization."
    }
  ]
};
