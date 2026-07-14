// ═══════════════════════════════════════════════════════════════
// DAY 121 — PROJECT 47: gRPC Microservices with Protobuf in Go
// Phase 11, Week 25 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 121, phase: 11, week: 25,
  weekday: "Monday",
  type: "project",
  title: "PROJECT 47: gRPC Microservices with Protobuf in Go",
  shortTitle: "Go gRPC Microservices",
  description: "Build an efficient RPC microservice architecture using Protocol Buffers, unary and streaming gRPC methods, and client/server interceptor middlewares.",
  topics: ["protobuf", "grpc-server", "grpc-client", "streaming-rpc", "grpc-middleware"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang"],

  objectives: [
    "Define structural messaging schemas and service endpoints using Protocol Buffers v3",
    "Compile `.proto` definitions into Go structures using `protoc` and `protoc-gen-go-grpc` tools",
    "Implement unary gRPC client-server configurations",
    "Develop streaming RPC endpoints (server-side, client-side, or bidirectional streaming)",
    "Configure gRPC interceptors for global authentication checking and structured request logging"
  ],

  theory: `<h3>Protocol Buffers (Protobuf)</h3>
<p>Protocol Buffers are Google's language-neutral, platform-neutral extensible mechanism for serializing structured data. Protobuf compiles down to compact, highly efficient binary formats, reducing payload sizes compared to JSON. You declare messages and services in a `.proto` file:</p>
<pre><code class="language-protobuf">syntax = "proto3";
package user;
option go_package = "github.com/username/myproject/pb";

message UserRequest {
    int64 id = 1;
}

message UserResponse {
    string name = 1;
    string email = 2;
}

service UserService {
    rpc GetUser (UserRequest) returns (UserResponse);
}
</code></pre>

<h3>gRPC vs HTTP/JSON APIs</h3>
<p>gRPC is a high-performance RPC framework built on top of HTTP/2. Unlike standard REST APIs which rely on path routes, verbs, and JSON payloads, gRPC relies on strict interface definitions (services), binary protobuf messages, and multiplexed HTTP/2 streams. This yields lower latencies, bidirectional streaming, and static contract enforcement.</p>

<h3>gRPC Interceptors</h3>
<p>Interceptors are the gRPC equivalent of HTTP middleware. They let you execute code before requests hit the service handlers (useful for JWT auth checks, logging, tracing, or metrics gathering):</p>
<pre><code class="language-go">func AuthInterceptor(ctx context.Context, req any, info *grpc.UnaryServerInfo, handler grpc.UnaryHandler) (any, error) {
    // Inspect context metadata
    md, ok := metadata.FromIncomingContext(ctx)
    if !ok || len(md.Get("authorization")) == 0 {
        return nil, status.Errorf(codes.Unauthenticated, "missing token")
    }
    return handler(ctx, req) // execute handler
}
</code></pre>`,

  project: {
    icon: "📦",
    num: 47,
    title: "gRPC Microservice with Bidirectional Streaming",
    requirements: [
      "Define a `ChatService` in a `.proto` schema containing a bidirectional stream method: `rpc Chat(stream Message) returns (stream Message)`",
      "Compile the protobuf using `protoc` with Go compiler plugins",
      "Implement the chat server in Go, handling concurrent stream reads/writes inside goroutines",
      "Implement a CLI chat client connecting to the server over gRPC and displaying active chats",
      "Configure a server-side unary interceptor that prints request runtime metrics"
    ],
    deliverables: [
      "Proto schema file, compiled Go code files under `pb/`, main server code, and CLI client code",
      "Console screenshot or execution logs showing bidirectional message loops and server interceptor outputs"
    ],
    steps: [
      "Create project folder, structure `proto/`, `pb/`, and run `go mod init grpcchat`",
      "Write `proto/chat.proto` defining message parameters (User, Content) and the `Chat` service stream",
      "Install protoc compiler and Go plugins, then compile: `protoc --go_out=. --go-grpc_out=. proto/chat.proto`",
      "Write server startup logic: listen on TCP port 50051 and construct `grpc.NewServer()`",
      "Implement the `Chat(stream pb.ChatService_ChatServer) error` handler on your server struct",
      "Create an infinite loop in the handler spawned in a goroutine to read from stream: `stream.Recv()`",
      "Handle stream exits cleanly on EOF and write responses back via `stream.Send()`",
      "Build client.go: establish `grpc.Dial` dial channels, call the service, and handle console inputs concurrently",
      "Add the server log interceptor via `grpc.UnaryInterceptor` and verify client execution output logs"
    ]
  },

  exercises: [
    {
      title: "Unary Auth Guard",
      description: "Extend your gRPC server with a Unary Interceptor verifying incoming metadata headers. Reject requests missing valid metadata keys with `codes.Unauthenticated` status codes.",
      hint: "Use `metadata.FromIncomingContext(ctx)` to fetch headers client-side."
    }
  ],

  resources: [
    { title: "gRPC Go Quick Start Guide", url: "https://grpc.io/docs/languages/go/quickstart/", type: "official" },
    { title: "Protocol Buffers Language Guide", url: "https://protobuf.dev/programming-guides/proto3/", type: "official" },
    { title: "gRPC Go Interceptor Tutorials", url: "https://github.com/grpc/grpc-go/tree/master/examples/features/interceptor", type: "official" }
  ],

  quiz: [
    {
      question: "Which transport protocol does gRPC leverage under the hood to support bidirectional streaming and multiplexing?",
      options: [
        "HTTP/1.1",
        "HTTP/2",
        "WebSockets",
        "UDP Broadcasts"
      ],
      answer: 1,
      explanation: "gRPC uses HTTP/2 as its transport layer, which supports multiplexing requests over a single TCP connection, header compression, and long-lived bidirectional streaming capabilities."
    }
  ]
};
