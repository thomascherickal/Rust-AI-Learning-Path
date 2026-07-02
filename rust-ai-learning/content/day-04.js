// ═══════════════════════════════════════════════════════════════
// DAY 4 — PROJECT 2: CLI Data Analysis Tool with Rust + Polars
// Phase 1, Week 1 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 4, phase: 1, week: 1,
  weekday: "Wednesday",
  type: "project",
  title: "PROJECT 2: CLI Data Analysis Tool with Rust + Polars",
  shortTitle: "Polars CLI Project",
  description: "Build a blazing-fast data exploration CLI using Polars LazyFrames, Clap argument parsing, and Serde JSON output \u2014 processing million-row datasets in milliseconds.",
  topics: ["polars-rust", "clap", "serde", "lazy-frames", "csv-parquet", "groupby", "aggregation"],
  estimatedTime: "4 hours",
  difficulty: "beginner",
  techPills: ["rust", "polars"],

  objectives: [
    "Integrate Polars as a Rust dependency and read CSV/Parquet files into LazyFrames",
    "Build a multi-subcommand CLI with Clap 4.x derive macros (info, query, stats, group)",
    "Execute filter, select, group_by, and aggregation queries using Polars LazyFrame API",
    "Serialize query results to pretty-printed JSON using serde_json",
    "Handle file-not-found and schema-mismatch errors with anyhow context propagation",
    "Add colored terminal output and compile to a release binary"
  ],

  theory: `<h3>Project Overview — polars-cli</h3>
<p>We build <code>polars-cli</code>: a data analyst's Swiss army knife in Rust. Unlike Python Pandas, Polars uses lazy evaluation and Apache Arrow memory — queries execute as optimised query plans reducing unnecessary computation.</p>

<pre><code class="language-bash">$ polars-cli info data.csv
Shape: (1_000_000, 8) | Size: 42.3 MB | Columns: id, name, score, category...

$ polars-cli query data.csv --filter "score &gt; 90" --select id,name,score --limit 10
$ polars-cli stats data.csv --col score
$ polars-cli group data.csv --by category --agg "mean(score)"</code></pre>

<h3>Cargo.toml Dependencies</h3>
<pre><code class="language-toml">[dependencies]
polars = { version = "0.43", features = ["lazy", "csv", "parquet", "json", "strings"] }
clap = { version = "4", features = ["derive"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
anyhow = "1"
colored = "2"</code></pre>

<h3>CLI Structure with Clap Derive Macros</h3>
<pre><code class="language-rust">use clap::{Parser, Subcommand};

#[derive(Parser)]
#[command(name = "polars-cli", about = "🦀 Fast data analysis powered by Polars")]
struct Cli {
    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand)]
enum Commands {
    /// Show file info (shape, schema, sample rows)
    Info { file: String },
    /// Query with filter and column selection
    Query {
        file: String,
        #[arg(short, long)] filter: Option&lt;String&gt;,
        #[arg(short, long)] select: Option&lt;String&gt;,
        #[arg(short, long, default_value_t = 20)] limit: usize,
        #[arg(short, long)] output: Option&lt;String&gt;,
    },
    /// Descriptive statistics for a numeric column
    Stats { file: String, #[arg(short, long)] col: String },
    /// Group-by aggregation
    Group {
        file: String,
        #[arg(short, long)] by: String,
        #[arg(short, long)] agg: String,
    },
}</code></pre>

<h3>Polars LazyFrame Query Engine</h3>
<pre><code class="language-rust">use polars::prelude::*;
use anyhow::Result;

fn read_file(path: &amp;str) -&gt; Result&lt;LazyFrame&gt; {
    if path.ends_with(".csv") {
        Ok(LazyCsvReader::new(path).finish()?)
    } else if path.ends_with(".parquet") {
        Ok(LazyFrame::scan_parquet(path, Default::default())?)
    } else {
        anyhow::bail!("Unsupported format. Use .csv or .parquet")
    }
}

fn run_info(file: &amp;str) -&gt; Result&lt;()&gt; {
    let df = read_file(file)?.limit(5).collect()?;
    println!("Shape: {:?}", df.shape());
    println!("Schema: {:?}", df.schema());
    println!("{}", df);
    Ok(())
}

fn run_query(file: &amp;str, filter: Option&lt;&amp;str&gt;, cols: &amp;[&amp;str], limit: usize,
             output: Option&lt;&amp;str&gt;) -&gt; Result&lt;DataFrame&gt; {
    let mut lf = read_file(file)?;

    if !cols.is_empty() {
        lf = lf.select(cols.iter().map(|c| col(c)).collect::&lt;Vec&lt;_&gt;&gt;());
    }

    if let Some(f) = filter {
        // Simple "column &gt; value" parser
        if let Some((colname, val)) = f.split_once('&gt;') {
            let threshold: f64 = val.trim().parse().unwrap_or(0.0);
            lf = lf.filter(col(colname.trim()).gt(lit(threshold)));
        }
    }

    let df = lf.limit(limit as u32).collect()?;

    if let Some(path) = output {
        let json = serde_json::to_string_pretty(&amp;df.to_string())?;
        std::fs::write(path, json)?;
        println!("Written to {path}");
    }
    Ok(df)
}

fn run_group(file: &amp;str, by_col: &amp;str, agg_col: &amp;str) -&gt; Result&lt;()&gt; {
    let df = read_file(file)?
        .group_by([col(by_col)])
        .agg([col(agg_col).mean().alias("mean"), col(agg_col).count().alias("count")])
        .sort([by_col], SortMultipleOptions::default())
        .collect()?;
    println!("{}", df);
    Ok(())
}</code></pre>

<div class="info-box tip">💡 <strong>LazyFrame vs DataFrame:</strong> Always prefer <code>LazyFrame</code> in production pipelines. Polars optimises the query plan — pushing filters before aggregations, eliminating unused columns, and parallelising operations. Call <code>.collect()</code> only at the very end.</div>`,

  project: {
    icon: "\ud83d\udcca",
    num: 2,
    title: "CLI Data Analysis Tool with Rust + Polars",
    requirements: ["Clap multi-subcommand CLI (info, query, stats, group) compiling with cargo build",
        "Polars LazyFrame reading both CSV and Parquet formats",
        "Filter, select, limit, and group_by operations working correctly",
        "JSON output mode for query results (--output flag)",
        "Custom error handling with anyhow context strings"],
    deliverables: ["Binary `polars-cli` compiling with `cargo build --release`",
        "Demo: `polars-cli info sample.csv` showing shape and schema",
        "Demo: `polars-cli query sample.csv --filter 'score > 90' --limit 5`",
        "Demo: Group-by aggregation on a categorical column",
        "Benchmark table comparing vs Python polars and pandas"],
    steps: ["Run `cargo new polars-cli` and add all dependencies to Cargo.toml",
        "Implement Cli struct with all 4 subcommands using Clap derive",
        "Implement read_file() supporting both CSV and Parquet",
        "Implement run_info() showing shape, schema, and 5-row preview",
        "Implement run_query() with filter, select, limit, and JSON output",
        "Implement run_stats() using Polars describe()",
        "Implement run_group() with group_by and aggregation",
        "Add colored terminal output using the colored crate",
        "Generate a 1M row synthetic CSV and test all subcommands",
        "Build release binary and measure execution time"]
  },

  resources: [
    { title: "Polars User Guide", url: "https://docs.pola.rs/", type: "official" },
    { title: "Polars Rust API Docs", url: "https://docs.rs/polars/latest/polars/", type: "official" },
    { title: "Clap 4.x Derive Tutorial", url: "https://docs.rs/clap/latest/clap/_derive/index.html", type: "official" },
    { title: "Apache Arrow Memory Format", url: "https://arrow.apache.org/docs/format/Columnar.html", type: "article" },
    { title: "Polars vs Pandas Benchmarks", url: "https://pola.rs/posts/benchmarks/", type: "article" },
    { title: "serde_json Documentation", url: "https://docs.rs/serde_json/latest/serde_json/", type: "official" },
    { title: "Command Line Applications in Rust (Rust CLI Book)", url: "https://rust-cli.github.io/book/", type: "official" },
    { title: "Clap GitHub Repository", url: "https://github.com/clap-rs/clap", type: "official" },
    { title: "Polars GitHub Repository", url: "https://github.com/pola-rs/polars", type: "official" },
    { title: "csv Crate Documentation", url: "https://docs.rs/csv/latest/csv/", type: "official" }
  ],

  exercises: [
    { title: "Implement the stats command", description: "Implement the Stats subcommand that computes mean, std, min, max, and 25/50/75th percentiles for a numeric column using Polars .describe(). Print results in a formatted table.", hint: "Use df.describe(None) on a single-column DataFrame. Percentiles are included in describe() output." },
    { title: "Add JSON export", description: "Extend the Query subcommand with --output <file> flag that writes results as a JSON array instead of printing to stdout. Test with a 100K row CSV.", hint: "Use serde_json::to_string_pretty on the DataFrame's to_string() output or convert rows manually." },
    { title: "Benchmark vs Python", description: "Generate a 1M row CSV with synthetic data. Benchmark polars-cli query vs Python polars script vs pandas for the same filter+select query. Record results in a markdown table.", hint: "Use hyperfine (cargo install hyperfine) for accurate CLI benchmarking." }
  ],

  quiz: [
    { question: "What is the key difference between LazyFrame and DataFrame in Polars?", options: ["LazyFrame is slower", "LazyFrame builds a query plan and optimises it before execution; DataFrame executes eagerly", "LazyFrame only works with CSV", "DataFrame supports more operations"], answer: 1, explanation: "LazyFrame enables Polars' query optimiser to push filters down, eliminate unused columns, and parallelise operations. Always prefer LazyFrame for production pipelines; call .collect() only at the end." },
    { question: "What memory format does Polars use internally?", options: ["NumPy arrays", "Row-oriented JSON", "Apache Arrow columnar format", "Protocol Buffers"], answer: 2, explanation: "Polars uses Apache Arrow's columnar memory layout, enabling SIMD vectorisation, zero-copy sharing with other Arrow-compatible tools (DuckDB, DataFusion, PyArrow), and efficient serialisation." },
    { question: "What does Clap's `#[derive(Parser)]` macro provide?", options: ["Runtime argument parsing only", "Compile-time argument parsing with automatic help generation, type conversion, and validation", "A GUI for CLI configuration", "JSON config file parsing"], answer: 1, explanation: "Clap's derive macros generate all argument parsing, validation, and help text at compile time from struct/enum annotations. No runtime reflection \u2014 zero-cost abstraction for CLI argument handling." }
  ]
};
