// ═══════════════════════════════════════════════════════════════
// DAY 129 — PROJECT 50: PROJECT 50: Observability-Enabled REST API with Gin & OpenTelemetry
// Phase 11, Week 26 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 129, phase: 11, week: 26,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 50: Observability-Enabled REST API with Gin & OpenTelemetry",
  shortTitle: "Observed Gin API",
  description: "Deploy a Gin REST API equipped with Zap logger middleware, Prometheus endpoint exporter, and OpenTelemetry instrumentation tracing request lifecycles.",
  topics: ["gin-middleware", "zap-structured-logs", "otel-http", "prometheus-metrics", "trace-headers"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang"],

  objectives: [
    "Configure custom logging middlewares in Gin using Zap logs",
    "Expose an observed Prometheus metrics route (`/metrics`) on a custom port",
    "Instrument Gin handlers with OpenTelemetry middleware to auto-generate spans",
    "Inject trace IDs into response headers to support transaction tracing",
    "Harden observability configurations using distributed tracing spans and metrics correlation"
  ],

  theory: `<h3>Observability Correlation Patterns</h3>
<p>In production microservice environments, observability data is most useful when it is correlated. That means:</p>
<ol>
  <li>Your **Logs** contain the active ` + "`trace_id`" + ` and ` + "`span_id`" + ` of the request context.</li>
  <li>Your **Metrics** (e.g. latency histograms) are grouped by endpoints and status codes, and carry trace exemplars.</li>
  <li>Your **Traces** record major execution details and log occurrences inside spans.</li>
</ol>
<p>When a user encounters a slow endpoint, you inspect the Trace ID from response headers, search that ID in your log aggregator to find all related log entries, and review the span execution timelines to pinpoint the latency bottleneck.</p>

<h3>OpenTelemetry Middleware for Gin</h3>
<p>To trace HTTP requests in Gin automatically, we use <code>go.opentelemetry.io/contrib/instrumentation/github.com/gin-gonic/gin/otelgin</code>. This middleware auto-extracts tracing metadata from incoming headers, starts a parent span for each request, and injects the trace context directly into Gin's context.</p>`,

  project: {
    icon: "📈",
    num: 50,
    title: "Instrumented Gin REST API",
    requirements: [
      "A Gin HTTP server exposing endpoints: GET `/api/data` and GET `/metrics` (Prometheus)",
      "Structured JSON logging middleware using Zap, printing trace IDs alongside request paths",
      "Prometheus metrics recording: `http_requests_total` (counter) and `http_request_duration_seconds` (histogram)",
      "OpenTelemetry middleware initialized and exporting spans to an OTLP/gRPC collector endpoint",
      "Return the current `X-Trace-ID` in the HTTP response headers for debugging verification"
    ],
    deliverables: [
      "Completed main.go source file implementing tracer setup, metrics registrations, Gin router configurations, and middlewares",
      "Sample JSON console log showing a request log with correlated trace/span IDs"
    ],
    steps: [
      "Create project folder, run `go mod init observedapi` and pull dependencies: `go get github.com/gin-gonic/gin`, `go.uber.org/zap`, `github.com/prometheus/client_golang/prometheus`, and `go.opentelemetry.io/otel`",
      "Write tracer setup helper: configure `otlptracegrpc` exporter and instantiate `sdktrace.NewTracerProvider`",
      "Register Prometheus counter and histogram metrics",
      "Write a custom Gin middleware `zapLogger(logger *zap.Logger)` which extracts spans from the context, extracts trace IDs, and logs JSON details",
      "Configure the Gin engine, add the `otelgin.Middleware(\"my-service\")` tracing middleware, and mount your `zapLogger`",
      "Expose the `/metrics` route using the standard Prometheus handler: `gin.WrapH(promhttp.Handler())`",
      "Write the `/api/data` handler, start a sub-span, sleep 50ms, and return JSON data",
      "Extract the trace ID from the active span context and inject it: `c.Header(\"X-Trace-ID\", span.SpanContext().TraceID().String())`",
      "Verify setup: execute requests against the server, inspect response headers, check `/metrics`, and verify structured JSON logs"
    ]
  },

  exercises: [
    {
      title: "Trace Correlation Database Queries",
      description: "Extend your project. Connect to PostgreSQL using database/sql, run queries using `QueryContext(c.Request.Context(), ...)` inside the Gin handler, and verify database spans show up as children of the parent HTTP span in your traces.",
      hint: "Use an instrumented driver wrapper (like `github.com/uptrace/opentelemetry-go-extra/otelsql`) to automatically log SQL spans."
    }
  ],

  resources: [
    { title: "OpenTelemetry Gin Middleware documentation", url: "https://pkg.go.dev/go.opentelemetry.io/contrib/instrumentation/github.com/gin-gonic/gin/otelgin", type: "official" },
    { title: "Prometheus Go Client Library Exporter", url: "https://pkg.go.dev/github.com/prometheus/client_golang/prometheus/promhttp", type: "official" }
  ],

  quiz: [
    {
      question: "Which mechanism allows you to correlate structured application logs with distributed traces?",
      options: [
        "By naming logs and trace files identically",
        "By extracting the trace ID from the active OpenTelemetry context and appending it as a structured field inside every JSON log entry",
        "By disabling garbage collection during logs writing",
        "This correlation is only possible inside Kubernetes containers"
      ],
      answer: 1,
      explanation: "Logs can be correlated with traces by extracting the active Trace ID from the request context and writing it as a key (e.g. `\"trace_id\"`) inside your JSON log outputs. Log management systems can then index this key to group all logs of a single request transaction."
    }
  ]
};
