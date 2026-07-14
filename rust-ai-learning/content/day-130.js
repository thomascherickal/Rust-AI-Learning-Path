// ═══════════════════════════════════════════════════════════════
// DAY 130 — Serialization Formats in Go: Protobuf, MsgPack & Gob
// Phase 11, Week 26 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 130, phase: 11, week: 26,
  weekday: "Friday",
  type: "lesson",
  title: "Serialization Formats in Go: Protobuf, MsgPack & Gob",
  shortTitle: "Go Serialization",
  description: "Benchmark data serialization speeds and payload sizes: compare standard JSON with MsgPack, binary Gob encoders, and ProtoBuf payloads in Go.",
  topics: ["protobuf-serialization", "msgpack", "gob-encoder", "benchmarking-formats", "zero-copy-deserialization"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["golang"],

  objectives: [
    "Differentiate performance characteristics of JSON, Gob, MessagePack, and Protocol Buffers",
    "Encode and decode data using Go's native binary format `encoding/gob`",
    "Integrate MessagePack (`msgpack`) for compact binary payloads without schema definitions",
    "Benchmark serialization speeds and payload sizes inside Go unit tests",
    "Explain the concept of zero-copy deserialization and its performance impacts"
  ],

  theory: `<h3>Serialization Formats</h3>
<p>Data serialization translates in-memory data structures into bytes suitable for network transmission or file storage. Choosing the right format involves balancing speed, CPU overhead, payload size, and language portability:</p>

<table class="comparison-table">
  <tr><th>Format</th><th>Type</th><th>Schema Required?</th><th>Cross-Language?</th><th>Best For</th></tr>
  <tr><td><strong>JSON</strong></td><td>Textual</td><td>No</td><td>Yes (Universal)</td><td>Public APIs, web clients, debugging readables</td></tr>
  <tr><td><strong>Gob</strong></td><td>Binary</td><td>No (uses Go reflection)</td><td>No (Go-only)</td><td>Fast Go-to-Go interprocess communications, caching</td></tr>
  <tr><td><strong>MessagePack</strong></td><td>Binary</td><td>No (schema-less)</td><td>Yes</td><td>Drop-in binary replacement for JSON with smaller payloads</td></tr>
  <tr><td><strong>Protobuf</strong></td><td>Binary</td><td>Yes (requires compilation)</td><td>Yes</td><td>High-speed microservices, microsecond critical pathways</td></tr>
</table>

<h3>Gob (Go Binary format)</h3>
<p>Gob is Go's native serialization stream. It is a self-describing binary stream: type descriptions are sent along with values, meaning decoder recipients can parse data safely even if their internal struct definitions differ slightly from the sender's.</p>
<pre><code class="language-go">// Encoding via Gob
var buf bytes.Buffer
encoder := gob.NewEncoder(&buf)
err := encoder.Encode(myStruct)
</code></pre>

<h3>MessagePack</h3>
<p>MessagePack is an efficient binary serialization format. It lets you exchange structured data like JSON but in a much more compact binary layout, reducing payload sizes by up to 50% without requiring schemas or compilers.</p>
<pre><code class="language-go">// Encoding via MsgPack
byteSlice, err := msgpack.Marshal(myStruct)
</code></pre>`,

  exercises: [
    {
      title: "Payload Size Benchmark",
      description: "Write a program that serializes a complex nested structure containing slices and maps using JSON, Gob, MsgPack, and Protobuf. Print the byte array size of each output format to compare payload efficiency.",
      hint: "Observe the differences in output sizes; Protobuf and MsgPack will be significantly smaller than JSON."
    },
    {
      title: "Serialization Speed Benchmark",
      description: "Author a standard Go benchmark test (`*testing.B`) that compares the marshalling and unmarshalling speed (ns/op) of JSON versus MessagePack.",
      hint: "Run `go test -bench=. -benchmem` to analyze CPU performance and memory heap allocation metrics."
    }
  ],

  resources: [
    { title: "Go Gob Package Reference", url: "https://pkg.go.dev/encoding/gob", type: "official" },
    { title: "MessagePack Go implementation", url: "https://github.com/vmihailenco/msgpack", type: "tool" },
    { title: "Go JSON performance optimizations", url: "https://go.dev/blog/json", type: "official" }
  ],

  quiz: [
    {
      question: "Which serialization format is highly optimized for Go-to-Go communications but cannot be parsed by other languages easily?",
      options: [
        "JSON",
        "Protobuf",
        "Gob",
        "MessagePack"
      ],
      answer: 2,
      explanation: "Go's `encoding/gob` package is a Go-specific binary stream. It encodes structural metadata alongside values for fast reflection-based parsing, but is not supported by other languages, making it unsuitable for public cross-language APIs."
    }
  ]
};
