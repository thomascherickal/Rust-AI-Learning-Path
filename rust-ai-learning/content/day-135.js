// ═══════════════════════════════════════════════════════════════
// DAY 135 — Graduation, Go AI Deployments & Performance Optimization
// Phase 11, Week 27 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 135, phase: 11, week: 27,
  weekday: "Friday",
  type: "lesson",
  title: "Graduation, Go AI Deployments & Performance Optimization",
  shortTitle: "Go AI Deployments",
  description: "Prepare Go AI apps for production: build minimal Docker scratch containers, tune runtime GOMAXPROCS concurrency, and review the full 135-day program.",
  topics: ["cloud-run-deployment", "docker-multi-stage-go", "concurrency-tuning", "performance-optimizations", "course-review"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang", "ai"],

  objectives: [
    "Build ultra-small production Docker containers using the `scratch` image stage",
    "Configure Go runtime concurrency settings using `GOMAXPROCS` inside container environments",
    "Optimize memory footprints inside high-throughput AI wrappers to avoid heap bloat",
    "Deploy Go AI servers to GCP Cloud Run and configure IAM permissions",
    "Review the full 135-day curriculum from foundations to advanced AI architectures"
  ],

  theory: `<h3>Building for Scratch Containers</h3>
<p>Because Go binaries compile static binaries containing all dependencies, you can run them inside a completely empty container image called <code>scratch</code>. This yields the smallest possible image size (the size of the binary itself, e.g. 10MB) and completely eliminates OS dependencies, CVE vulnerability scans, and shells, hardening security. However, scratch containers lack certificates for making outbound HTTPS calls by default. You must copy system certificates from your build stage:</p>
<pre><code class="language-dockerfile">FROM golang:1.21-alpine AS builder
RUN apk --no-cache add ca-certificates

FROM scratch
COPY --from=builder /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/
COPY --from=builder /app/server /server
ENTRYPOINT ["/server"]
</code></pre>

<h3>Concurrency Tuning: GOMAXPROCS</h3>
<p>By default, Go allocates one thread per CPU core (controlled by <code>GOMAXPROCS</code>). However, in container environments like Kubernetes or Cloud Run, you might be throttled to fractional CPU cores (e.g., 0.5 CPU). If GOMAXPROCS defaults to the physical host cores (e.g. 64) while the container is limited to 1, thread scheduling contention will degrade performance. Use tools like <code>go.uber.org/automaxprocs</code> to automatically match CPU limits defined by the host container.</p>

<h3>Curriculum Review</h3>
<p>Congratulations on completing the 135-day curriculum! You have progressed through:</p>
<ul>
  <li><strong>Rust & Python Foundations</strong>: Ownership rules, metatypes, and microservices</li>
  <li><strong>AI Core & PyTorch</strong>: CNNs, transformers, and model scaling</li>
  <li><strong>AI Engineering & MLOps</strong>: RAG pipelines, agents, CI/CD, and SecOps</li>
  <li><strong>Advanced LLM/SLM Serving</strong>: Local LLMs, Ollama, Candle, and vLLM</li>
  <li><strong>Claude Code Loop Automation</strong>: Subagents, skills, and safety hooks</li>
  <li><strong>Golang & GenAI Integration</strong>: Concurrency, Cobra/Viper, Prometheus metrics, Qdrant vectors, and Go RAG architectures</li>
</ul>
<p>You now possess a rare, multi-faceted skillset spanning high-performance systems languages (Rust & Go), systems engineering, and state-of-the-art AI application design.</p>`,

  exercises: [
    {
      title: "Scratch Certificate Verification",
      description: "Build a minimal Go program that queries an external HTTPS API. Write a multi-stage Dockerfile using the scratch base, copy CA certificates, build the container, and run it to verify HTTPS handshakes succeed.",
      hint: "Without copying `ca-certificates.crt` from the builder stage, the program will crash with 'x509: certificate signed by unknown authority' errors."
    }
  ],

  resources: [
    { title: "Building Minimal Docker Containers for Go", url: "https://chemidy.medium.com/create-the-smallest-and-secured-golang-docker-image-based-on-scratch-ae70ac971694", type: "article" },
    { title: "Uber auto-max-procs concurrency library", url: "https://github.com/uber-go/automaxprocs", type: "tool" },
    { title: "GCP Cloud Run Deployments", url: "https://cloud.google.com/run/docs/quickstarts/deploy-container", type: "official" }
  ],

  quiz: [
    {
      question: "Why must you copy `ca-certificates.crt` into a scratch container when deploying Go applications that query external HTTPS APIs?",
      options: [
        "Scratch containers compile code dynamically at runtime",
        "The scratch base image is completely empty and lacks SSL root certificates needed to verify x509 certificates during HTTPS requests",
        "It prevents race conditions in Go's network package",
        "It is required by the GCP Cloud Run router"
      ],
      answer: 1,
      explanation: "Since `scratch` is an entirely empty container, it has no file system dependencies, including root certificate authorities (CAs). If your Go app queries an external HTTPS endpoint, the TLS handshake fails unless you explicitly copy root certs from a builder image."
    }
  ]
};
