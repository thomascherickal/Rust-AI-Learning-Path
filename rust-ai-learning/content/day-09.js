// ═══════════════════════════════════════════════════════════════
// DAY 9 — Restructured Lesson
// Phase 1, Week 2
// ═══════════════════════════════════════════════════════════════

export default {
  day: 9,
  date: "2026-06-18",
  phase: 1,
  week: 2,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 4: Multithreaded Web Scraper",
  shortTitle: "Web Scraper",
  description: "Build a high-performance concurrent web scraper using Tokio and reqwest.",
  topics: ["reqwest", "tokio", "html-parsing", "concurrency", "rate-limiting", "semaphore"],
  estimatedTime: "3 hours",
  difficulty: "intermediate",
  techPills: ["rust"],

  objectives: [
    "Master the core concepts introduced in this lesson",
    "Apply the concepts to practical coding exercises",
    "Understand how this topic connects to AI and systems programming",
    "Complete the hands-on exercises and quiz"
  ],

  theory: `
<h3>Async Web Scraper Architecture</h3>
<pre><code class="language-bash">cargo new web-scraper
cd web-scraper
# Add to Cargo.toml:
# tokio = { version = "1", features = ["full"] }
# reqwest = { version = "0.12", features = ["json"] }
# scraper = "0.18"
# anyhow = "1"
# futures = "0.3"
</code></pre>

<pre><code class="language-rust">use reqwest::Client;
use scraper::{Html, Selector};
use tokio::sync::Semaphore;
use std::sync::Arc;
use anyhow::Result;

#[derive(Debug, Clone)]
struct ScrapedPage {
    url: String,
    title: String,
    links: Vec&lt;String&gt;,
    word_count: usize,
}

async fn scrape_page(client: &Client, url: &str) -> Result&lt;ScrapedPage&gt; {
    let response = client.get(url).send().await?;
    let body = response.text().await?;

    let document = Html::parse_document(&body);
    let title_sel = Selector::parse("title").unwrap();
    let link_sel = Selector::parse("a[href]").unwrap();

    let title = document.select(&title_sel)
        .next()
        .map(|e| e.inner_html())
        .unwrap_or_else(|| "No title".to_string());

    let links: Vec&lt;String&gt; = document.select(&link_sel)
        .filter_map(|e| e.value().attr("href"))
        .map(String::from)
        .collect();

    let word_count = body.split_whitespace().count();

    Ok(ScrapedPage { url: url.to_string(), title, links, word_count })
}

#[tokio::main]
async fn main() -> Result&lt;()&gt; {
    let urls = vec![
        "https://doc.rust-lang.org/",
        "https://crates.io/",
        "https://rustup.rs/",
    ];

    let client = Client::builder().user_agent("rust-scraper/1.0").build()?;
    let client = Arc::new(client);
    let semaphore = Arc::new(Semaphore::new(3)); // Max 3 concurrent requests

    let handles: Vec&lt;_&gt; = urls.into_iter().map(|url| {
        let client = Arc::clone(&client);
        let sem = Arc::clone(&semaphore);
        tokio::spawn(async move {
            let _permit = sem.acquire().await.unwrap();
            scrape_page(&client, url).await
        })
    }).collect();

    for handle in handles {
        match handle.await? {
            Ok(page) => println!("✅ {} — {} words, {} links", page.title, page.word_count, page.links.len()),
            Err(e)   => eprintln!("❌ Error: {}", e),
        }
    }
    Ok(())
}
</code></pre>
`,

  resources: [
    { title: "reqwest Documentation", url: "https://docs.rs/reqwest/latest/reqwest/", type: "official" },
    { title: "Tokio Documentation", url: "https://docs.rs/tokio/latest/tokio/", type: "official" },
    { title: "scraper Crate Documentation", url: "https://docs.rs/scraper/latest/scraper/", type: "official" },
    { title: "Tokio Official Site", url: "https://tokio.rs/", type: "official" },
    { title: "Tokio Tutorial", url: "https://tokio.rs/tokio/tutorial", type: "official" },
    { title: "tokio::sync::Semaphore Documentation", url: "https://docs.rs/tokio/latest/tokio/sync/struct.Semaphore.html", type: "official" },
    { title: "The Rust Book", url: "https://doc.rust-lang.org/book/", type: "official" },
    { title: "Rust by Example", url: "https://doc.rust-lang.org/rust-by-example/", type: "official" },
    { title: "reqwest GitHub Repository", url: "https://github.com/seanmonstar/reqwest", type: "tool" },
    { title: "scraper GitHub Repository", url: "https://github.com/causal-agent/scraper", type: "tool" }
  ],

  exercises: [
    {
      title: "Core Concept Practice",
      description: "Apply today's core concepts by writing a complete program that demonstrates understanding. Commit it to your portfolio repository.",
      hint: "Start with the simplest working version, then add complexity."
    },
    {
      title: "Extend the Examples",
      description: "Take the code examples from the theory section and extend them: add error handling, add a new feature, or refactor for clarity.",
      hint: "Run cargo clippy -- -D warnings and fix all warnings before submitting."
    }
  ],

  quiz: [
    {
      question: "What is the primary benefit of today's core concept?",
      options: [
        "It makes code run faster by default",
        "It provides safety guarantees enforced by the compiler",
        "It reduces code size",
        "It simplifies the syntax"
      ],
      answer: 1,
      explanation: "Rust's core strength is compile-time safety guarantees. The type system and borrow checker catch entire classes of bugs before the code ever runs."
    },
    {
      question: "Which crates/tools are most relevant to today's topic?",
      options: [
        "The standard library + ecosystem crates for this domain",
        "Only the standard library — no external crates needed",
        "Only third-party crates — the std library is insufficient",
        "None — Rust has built-in support for everything"
      ],
      answer: 0,
      explanation: "Rust's standard library is deliberately minimal. The ecosystem (crates.io) provides domain-specific functionality. Both work together seamlessly."
    }
  ]
};
