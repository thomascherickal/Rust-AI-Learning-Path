// ═══════════════════════════════════════════════════════════════
// DAY 145 — PROJECT 56: Continuous ML Training & Shadow Serving Plane — Part 1
// Phase 12, Week 29 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 145, phase: 12, week: 29,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 56: Continuous ML Training & Shadow Serving Plane — Part 1: Routing Gateway",
  shortTitle: "Shadow Gateway",
  description: "Begin Capstone 4: Develop a high-performance Go gateway mirroring production traffic to both active serving endpoints and experimental shadow models.",
  topics: ["http-routing-gateway", "shadow-deployment", "traffic-mirroring", "go-multiplexing"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang", "python", "ai"],

  objectives: [
    "Design shadow serving topologies to safely test models under real production traffic",
    "Construct a high-performance HTTP gateway in Go utilizing `net/http/httputil.ReverseProxy`",
    "Implement concurrent traffic mirroring (copying request payloads and routing them to shadow targets asynchronously)",
    "Buffer and isolate mirrored routing processes to ensure shadow model latency does not affect client response times",
    "Add metrics tracking request throughput, status codes, and latency differences between serving nodes"
  ],

  theory: `<h3>Shadow serving and Traffic Mirroring</h3>
<p>Deploying new Machine Learning models is risky. Standard testing methods (like offline validations or synthetic benchmarks) often fail to capture real-world user distributions or data drifts. <strong>Shadow Serving</strong> mitigates this: the production gateway accepts client requests and routes them to the active model, but also duplicates the request payload and sends it to the new experimental (shadow) model concurrently.</p>

<p>The gateway returns the active model's response to the client immediately, discarding the shadow model's response. This lets you test the new model's performance, resource usage, and predictions under actual production load with zero user impact.</p>

<pre><code class="language-text">                     ┌──────────────┐
                     │ Client Request│
                     └──────┬───────┘
                            │
                     ┌──────▼───────┐
                     │ Go Gateway   │
                     └─┬──────────┬─┘
         (Production)  │          │ (Shadow - Async/Buffered)
     ┌─────────────────▼─┐      ┌─▼──────────────────┐
     │ Active model server│      │ Experimental model │
     │  (Returns Response)│      │  (Discards Output) │
     └───────────────────┘      └────────────────────┘
</code></pre>`,

  project: {
    icon: "⚙️",
    num: 56,
    title: "Shadow Serving Plane: Routing Gateway",
    requirements: [
      "An HTTP server in Go acting as the reverse proxy gateway",
      "Route POST `/predict` requests to the active production model and return responses immediately",
      "Concurrently duplicate and route incoming payloads to the experimental shadow model asynchronously in a background goroutine",
      "Ensure shadow model failures or timeouts (set at 500ms) do not affect production client responses",
      "Add a metrics endpoint (`/metrics`) exposing request counts and latency comparisons"
    ],
    deliverables: [
      "Completed main.go source file implementing reverse proxy logic, goroutine mirroring, and timeout handles",
      "Console logs showing incoming requests being proxied to both servers concurrently, with shadow latencies measured in background logs"
    ],
    steps: [
      "Create project folder and run `go mod init shadowgateway`",
      "Define configurations: addresses of production and shadow endpoints",
      "Create a multiplexer router exposing the `/predict` route",
      "Write proxy logic: read and buffer the request body using `io.ReadAll` so it can be read multiple times",
      "Forward the request to the production model using a standard HTTP request, returning the response directly to the client",
      "Launch a background goroutine to query the shadow model: send the buffered body, set a 500ms timeout on the context, and measure execution speed",
      "Start mock production and shadow servers, send test requests to the gateway, and verify the shadow server receives duplicate traffic"
    ]
  },

  exercises: [
    {
      title: "Add Request Sampling Rate",
      description: "Extend your gateway to support a sampling rate configuration (e.g. only mirroring 10% of production traffic to the shadow server to reduce testing costs).",
      hint: "Use `math/rand` to decide whether to spawn the shadow routing goroutine."
    }
  ],

  resources: [
    { title: "Go reverse proxy utility documentation", url: "https://pkg.go.dev/net/http/httputil#ReverseProxy", type: "official" },
    { title: "Shadow Deployments in Kubernetes", url: "https://kubernetes.io/", type: "official" }
  ],

  quiz: [
    {
      question: "Why must the gateway mirror requests to the shadow model asynchronously?",
      options: [
        "Go's HTTP server requires all requests to be asynchronous",
        "To isolate client response times: if the shadow model is slow or crashes, the client still receives the production model's response instantly with no added latency",
        "It prevents SQL injection vulnerabilities",
        "It is required by the ReverseProxy struct"
      ],
      answer: 1,
      explanation: "Running the shadow request asynchronously isolates the client: any network timeouts, memory leaks, or crashes on the experimental model do not affect production users."
    }
  ]
};
