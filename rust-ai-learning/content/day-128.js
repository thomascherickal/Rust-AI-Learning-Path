// ═══════════════════════════════════════════════════════════════
// DAY 128 — Logging, Metrics & Observability in Go: Zap, Prometheus & OpenTelemetry
// Phase 11, Week 26 | Wednesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 128, phase: 11, week: 26,
  weekday: "Wednesday",
  type: "lesson",
  title: "Logging, Metrics & Observability in Go: Zap, Prometheus & OpenTelemetry",
  shortTitle: "Go Observability Stack",
  description: "Instrument your Go app for telemetry: configure high-speed Zap structured logging, export Prometheus metrics, and propagate OpenTelemetry span contexts.",
  topics: ["zap-logger", "prometheus-exporter", "opentelemetry", "metrics-tracing", "span-context"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang"],

  objectives: [
    "Configure Uber's high-speed structured logging package Zap",
    "Define and register custom Prometheus metrics (Counters, Gauges, Histograms)",
    "Configure OpenTelemetry (OTel) tracer providers inside Go applications",
    "Propagate span contexts across microservice boundaries using HTTP headers",
    "Perform structured logging inside spans, correlation metrics, and tracing spans"
  ],

  theory: `<h3>Structured Logging with Zap</h3>
<p>Standard library loggers write free-form text, which is hard for machines to parse. In production, we use structured logging (typically JSON format) so monitoring systems (like Elasticsearch or Grafana Loki) can index logs. Uber's <code>go.uber.org/zap</code> is a high-performance logger featuring extremely low heap allocations:</p>
<pre><code class="language-go">logger, _ := zap.NewProduction()
defer logger.Sync() // Flush logs
logger.Info("failed to fetch user",
    zap.String("user_id", userID),
    zap.Int("retry_count", 3),
)
</code></pre>

<h3>Prometheus Metrics Exporter</h3>
<p>Prometheus scrapes metrics over HTTP. In Go, we use <code>github.com/prometheus/client_golang/prometheus</code> to declare metric types:</p>
<ul>
  <li><strong>Counter</strong>: Cumulative metric that only increases (e.g., total requests received).</li>
  <li><strong>Gauge</strong>: Single numerical value that can go up and down (e.g., active goroutines).</li>
  <li><strong>Histogram</strong>: Measures durations or sizes and groups them into buckets (e.g., request latencies).</li>
</ul>
<pre><code class="language-go">var requestCounter = prometheus.NewCounter(
    prometheus.CounterOpts{Name: "http_requests_total"},
)
func init() { prometheus.MustRegister(requestCounter) }
</code></pre>

<h3>Distributed Tracing with OpenTelemetry</h3>
<p>Distributed tracing tracks request execution paths across multiple microservices. The OpenTelemetry Go SDK is the industry standard for creating spans, recording events within those spans, and exporting them to tracing backends (like Jaeger or Zipkin):</p>
<pre><code class="language-go">tr := otel.Tracer("my-service")
ctx, span := tr.Start(ctx, "database-query")
defer span.End() // span closes when function returns
</code></pre>`,

  exercises: [
    {
      title: "Prometheus Latency Middleware",
      description: "Write an HTTP middleware in Go that records request duration using a Prometheus Histogram, grouping metrics by request path and HTTP status code.",
      hint: "Use `prometheus.NewHistogramVec` and record elapsed time using `time.Since` when the handler finishes."
    },
    {
      title: "OpenTelemetry Span Decorator",
      description: "Implement a database fetch wrapper that starts an OpenTelemetry span, adds search attributes (e.g. `db.system=postgresql`), and records query errors inside the span before closing it.",
      hint: "Use `span.SetAttributes` and `span.RecordError(err)` before calling `span.End()`."
    }
  ],

  resources: [
    { title: "Uber Zap Logger Guide", url: "https://pkg.go.dev/go.uber.org/zap", type: "official" },
    { title: "Prometheus Go Client Tutorial", url: "https://prometheus.io/docs/guides/go-application/", type: "official" },
    { title: "OpenTelemetry Go Documentation", url: "https://opentelemetry.io/docs/languages/go/", type: "official" }
  ],

  quiz: [
    {
      question: "Which metric type should be used to track the number of active database connections in a Go app?",
      options: [
        "Counter",
        "Gauge",
        "Histogram",
        "Summary"
      ],
      answer: 1,
      explanation: "Active database connections can go up and down dynamically. A `Gauge` represents a single numerical value that can fluctuate, whereas a `Counter` only increases."
    },
    {
      question: "What is structured logging, and why is it preferred in production environments?",
      options: [
        "Logging only when errors occur",
        "Writing logs as structured key-value pairs (usually JSON), allowing log aggregators to easily index, search, and filter queries",
        "Organizing logs in alphabetically sorted text files",
        "Logging messages using binary Protobuf buffers"
      ],
      answer: 1,
      explanation: "Structured logs output data in parseable formats (JSON) containing fixed keys like 'level', 'timestamp', and 'message'. This allows aggregators (like Elasticsearch) to index fields and support fast filtering and querying."
    }
  ]
};
