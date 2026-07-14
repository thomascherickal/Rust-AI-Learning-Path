// ═══════════════════════════════════════════════════════════════
// DAY 131 — PROJECT 51: Custom Go SDK / API Client for OpenAI & Gemini APIs
// Phase 11, Week 27 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 131, phase: 11, week: 27,
  weekday: "Monday",
  type: "project",
  title: "PROJECT 51: Custom Go SDK / API Client for OpenAI & Gemini APIs",
  shortTitle: "Custom AI Go SDK",
  description: "Write a high-reliability Go wrapper/SDK client that interacts with OpenAI and Gemini API endpoints, supporting streaming JSON token responses.",
  topics: ["http-requests-stream", "openai-api-go", "gemini-api-go", "streaming-json", "client-retries"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang", "ai"],

  objectives: [
    "Design and write custom Go wrappers to interact with OpenAI and Gemini API endpoints",
    "Stream HTTP response tokens in real-time using a buffered reader (`bufio.Reader`)",
    "Decode Server-Sent Events (SSE) data streams on-the-fly inside Go loops",
    "Implement client-side retries with exponential backoff on HTTP 429/5xx errors",
    "Enforce request cancellations and timeouts using context parameter controls"
  ],

  theory: `<h3>Streaming HTTP Responses in Go</h3>
<p>Generative AI endpoints return response tokens incrementally using Server-Sent Events (SSE). To parse this streaming data in Go without waiting for the complete generation to finish, we read from the response stream dynamically using a scanner (<code>bufio.Scanner</code>):</p>
<pre><code class="language-go">resp, err := client.Do(req)
if err != nil {
    return err
}
defer resp.Body.Close()

reader := bufio.NewReader(resp.Body)
for {
    line, err := reader.ReadBytes('\n')
    if err == io.EOF {
        break
    }
    // Parse SSE line: strip "data: " prefix and decode JSON
}
</code></pre>

<h3>Context Propagation to AI APIs</h3>
<p>API requests to LLM providers can be slow or experience network drops. By passing the request's context into the HTTP client, you can cancel ongoing API calls if the client drops the request or the HTTP timeout expires, saving API spend:</p>
<pre><code class="language-go">req, err := http.NewRequestWithContext(ctx, "POST", apiURL, bytes.NewBuffer(payload))
</code></pre>

<h3>Exponential Backoff Retry Strategy</h3>
<p>LLM APIs frequently throw rate-limit errors (HTTP 429). High-reliability SDKs implement retry loops that sleep progressively longer on failures, preventing API hammering and handling temporary drops:</p>
<pre><code class="language-go">backoff := 1 * time.Second
for i := 0; i &lt; maxRetries; i++ {
    resp, err := client.Do(req)
    if err == nil && resp.StatusCode == http.StatusOK {
        return resp, nil
    }
    time.Sleep(backoff)
    backoff *= 2 // Double the sleep duration
}
</code></pre>`,

  project: {
    icon: "🔌",
    num: 51,
    title: "AI Provider API Wrapper SDK in Go",
    requirements: [
      "A custom Go SDK package implementing API interactions for OpenAI and Gemini chat completions",
      "Support streaming token generations through a callback function or channel",
      "Robust retry middleware executing up to 3 retries on transient errors (429/500/503)",
      "Strict context handling: cancellation of HTTP connections when context is aborted",
      "Detailed unit tests using Go's `httptest.NewServer` to mock server responses"
    ],
    deliverables: [
      "Completed sdk.go package implementing clients, retry layers, stream loops, and structural payloads",
      "Console output demonstrating real-time token printing from stream callbacks and retry trigger logs"
    ],
    steps: [
      "Create project directory, run `go mod init customaisdk` and create `sdk/` subdirectory",
      "In `sdk/client.go`, define a `Client` struct holding configuration (APIKey, BaseURL, HTTPClient)",
      "Define request payloads (Messages, Model, Stream) and response JSON structs",
      "Write a `CreateCompletionStream(ctx context.Context, req Request) (<-chan string, <-chan error)` method",
      "Inside the method, configure HTTP client requests containing context targets",
      "Launch a worker goroutine scanning the body using a `bufio.Reader` and writing text tokens to the output channel",
      "Ensure the channel is closed and response bodies are closed using defer statements",
      "Write a retry wrapper sleeping exponentially on failures",
      "Create `sdk/client_test.go` using `httptest` to mock stream chunks and test retry pipelines"
    ]
  },

  exercises: [
    {
      title: "Add Token Usage Tracking",
      description: "Extend your response structures to capture and log the `usage` metadata block returned at the end of the streaming completion (prompt and completion tokens count).",
      hint: "The final line of the SSE stream often includes usage details; decode it into a metadata struct."
    }
  ],

  resources: [
    { title: "OpenAI API Chat Completions Guide", url: "https://pkg.go.dev/github.com/openai/openai-go", type: "official" },
    { title: "Go bufio Package Documentation", url: "https://pkg.go.dev/bufio", type: "official" },
    { title: "Mocking HTTP Servers in Go Tests", url: "https://pkg.go.dev/net/http/httptest", type: "official" }
  ],

  quiz: [
    {
      question: "Why should you read HTTP stream responses using `bufio.Reader` instead of reading the entire response body at once?",
      options: [
        "Reading the entire body is disallowed in Go compiler check rules",
        "It allows processing data chunks (tokens) in real-time as they arrive, lowering response latencies and reducing memory footprints",
        "It prevents SQL injection vulnerabilities",
        "It increases the request timeout threshold automatically"
      ],
      answer: 1,
      explanation: "Using `bufio.Reader` enables streaming: the client can process and display each token in real-time as the model generates it. Reading the entire body requires buffering the complete payload first, delaying the user interface."
    }
  ]
};
