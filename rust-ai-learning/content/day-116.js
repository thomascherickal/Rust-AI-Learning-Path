// ═══════════════════════════════════════════════════════════════
// DAY 116 — PROJECT 45: REST API in Go with net/http
// Phase 11, Week 24 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 116, phase: 11, week: 24,
  weekday: "Monday",
  type: "project",
  title: "PROJECT 45: REST API in Go with net/http",
  shortTitle: "net/http REST API",
  description: "Construct a clean HTTP REST API from scratch using only Go's net/http package, handling routing, middleware, and request/response serialization.",
  topics: ["net-http", "routing", "request-parsing", "middleware", "json-writing"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["golang"],

  objectives: [
    "Spin up an HTTP server using Go's standard `net/http` package",
    "Configure custom request routing handlers and map parameters using a Multiplexer (ServeMux)",
    "Implement the middleware pattern in Go using higher-order functions",
    "Parse incoming JSON request payloads and write structured JSON responses",
    "Enforce proper HTTP response status codes and handle routing error states"
  ],

  theory: `<h3>Go net/http Foundations</h3>
<p>The standard <code>net/http</code> package provides complete HTTP server functionalities. There is no requirement for external frameworks (like Express or FastAPI) to run standard APIs. You register routes using a multiplexer (<code>http.ServeMux</code>) and start the server using <code>http.ListenAndServe</code>:</p>
<pre><code class="language-go">mux := http.NewServeMux()
mux.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
    w.WriteHeader(http.StatusOK)
    w.Write([]byte("OK"))
})
http.ListenAndServe(":8080", mux)
</code></pre>

<h3>Middlewares in Go</h3>
<p>Middlewares are structured using higher-order functions that accept an <code>http.Handler</code> and return another <code>http.Handler</code>. This lets you execute pre-processing (logging, auth checks) before invoking the target handler, and post-processing afterwards.</p>
<pre><code class="language-go">func LoggingMiddleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        log.Printf("Request: %s %s", r.Method, r.URL.Path)
        next.ServeHTTP(w, r) // call original handler
    })
}
</code></pre>

<h3>JSON Marshalling & Unmarshalling</h3>
<p>Parsing request bodies involves decoding from `r.Body` stream using a `json.Decoder`. Writing responses involves encoding to the `ResponseWriter` using `json.NewEncoder` and setting the `Content-Type: application/json` header:</p>
<pre><code class="language-go">func handleCreate(w http.ResponseWriter, r *http.Request) {
    var data InputStruct
    if err := json.NewDecoder(r.Body).Decode(&data); err != nil {
        http.Error(w, err.Error(), http.StatusBadRequest)
        return
    }
    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(http.StatusCreated)
    json.NewEncoder(w).Encode(data)
}
</code></pre>`,

  project: {
    icon: "🌐",
    num: 45,
    title: "Vanilla Go REST API Server",
    requirements: [
      "An HTTP server running on port 8080 using `http.NewServeMux`",
      "Implement a CRUD model for an in-memory database of Products",
      "Route endpoints: POST `/products` (create), GET `/products` (list), and GET `/products/{id}` (fetch specific product)",
      "An active logging middleware recording method, path, and request execution time",
      "A validation middleware verifying a custom Auth token header (e.g. `X-API-Key: secret`)"
    ],
    deliverables: [
      "Completed main.go source code implementing multiplexer, handlers, memory store, and logging/auth middleware functions",
      "Sample curl or postman verification request logs"
    ],
    steps: [
      "Create project folder and run `go mod init vanillaapi`",
      "Define a `Product` structure with fields: ID, Name, Price, and JSON struct tags",
      "Create an in-memory slice of products and a mutex (`sync.Mutex`) to protect it from concurrent handler runs",
      "Write `loggingMiddleware(next http.Handler) http.Handler` logging elapsed nanoseconds",
      "Write `authMiddleware(next http.Handler) http.Handler` verifying headers",
      "Create CRUD handler functions: `getProducts`, `getProductByID`, and `createProduct`",
      "Use `r.PathValue(\"id\")` (available in Go 1.22+) or path parsing to extract parameter keys",
      "Register routes on your multiplexer and wrap the mux with your middleware chain",
      "Launch server, test with curl requests, and confirm headers and responses match expectations"
    ]
  },

  exercises: [
    {
      title: "Add a Update Endpoint",
      description: "Extend your server to support PUT `/products/{id}` requests that overwrite a product's price or description inside the concurrent store.",
      hint: "Extract the path parameter ID, decode the payload, lock the store mutex, search, and update in-place."
    }
  ],

  resources: [
    { title: "Build REST APIs with Go Standard Library", url: "https://go.dev/doc/tutorial/web-service-gin", type: "official" },
    { title: "HTTP routing enhancements in Go 1.22", url: "https://go.dev/blog/routing-enhancements", type: "official" },
    { title: "Writing HTTP Middleware in Go", url: "https://go.dev/doc/articles/wiki/", type: "official" }
  ],

  quiz: [
    {
      question: "Why is it important to wrap endpoints in a Mutex when updating in-memory slices in a standard Go HTTP handler?",
      options: [
        "Go compilers block builds that mutate data inside handlers",
        "Each incoming HTTP request runs in its own goroutine concurrently; standard slices are not thread-safe and concurrent write access will cause dynamic memory corruption or crashes",
        "Mutexes are required to write HTTP headers",
        "It protects against sql injection automatically"
      ],
      answer: 1,
      explanation: "Go's `net/http` server is highly concurrent, spawning a new goroutine for every HTTP request. If multiple handlers access or write to a global slice concurrently, it leads to a data race. You must protect shared state using mutual exclusion (`sync.Mutex`)."
    }
  ]
};
