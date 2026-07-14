// ═══════════════════════════════════════════════════════════════
// DAY 124 — PROJECT 48: High-Throughput PubSub / Message Queue Server in Go
// Phase 11, Week 25 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 124, phase: 11, week: 25,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 48: High-Throughput PubSub / Message Queue Server in Go",
  shortTitle: "Go PubSub Server",
  description: "Implement a highly optimized, custom PubSub / message broker in Go featuring topic channels, thread-safe message delivery, and client backpressure handles.",
  topics: ["pubsub-pattern", "thread-safety", "broadcast-channels", "backpressure", "metrics-exporter"],
  estimatedTime: "4 hours",
  difficulty: "expert",
  techPills: ["golang"],

  objectives: [
    "Design a thread-safe broker model routing messages to multiple subscriber topics",
    "Develop custom broadcast primitives delivering messages to all active topic subscribers concurrently",
    "Apply backpressure strategies to handle slow consumer situations without blocking the broker",
    "Integrate a metrics exporter monitoring throughput speeds and dropped message counts",
    "Implement safe unsubscribe patterns that close channels and clean up subscriber memory structures"
  ],

  theory: `<h3>The PubSub Messaging Pattern</h3>
<p>Publish-Subscribe (PubSub) is an asynchronous messaging model where publishers send messages to named topics without knowing who the subscribers are. Subscribers register interest in topics and receive messages asynchronously. In Go, we model this pattern using custom structures, maps of subscriber lists, and channels acting as individual message queues.</p>

<h3>Thread-Safe Multi-Subscriber Registry</h3>
<p>To avoid race conditions when clients subscribe, unsubscribe, or publish concurrently, the central broker registry must protect its map structures using a <code>sync.RWMutex</code>. Writes (sub/unsub) acquire exclusive locks, while reads (publishing to all subscribers) acquire read locks.</p>

<h3>Managing Backpressure</h3>
<p>If a subscriber consumes messages too slowly, a broker trying to write to that subscriber's channel might block, stopping the entire broker execution path and blocking other active subscribers. To prevent this, brokers can:</p>
<ol>
  <li>Use buffered channels for each subscriber</li>
  <li>Implement non-blocking writes using a <code>select</code> block with a <code>default</code> clause, dropping messages or triggering a slow-consumer flag if the buffer fills up</li>
</ol>
<pre><code class="language-go">select {
case sub.ch &lt;- msg:
    // Message sent successfully
default:
    // Subscriber buffer is full, drop or handle backpressure!
    broker.logDroppedMessage(sub.ID)
}
</code></pre>`,

  project: {
    icon: "🔱",
    num: 48,
    title: "High-Throughput Message Queue Server",
    requirements: [
      "A Go program implementing a central `Broker` struct",
      "Support methods: `Subscribe(topic string) (<-chan Message, string)`, `Unsubscribe(topic string, subID string)`, and `Publish(topic string, msg Message)`",
      "Handle slow consumers safely using unbuffered/buffered channels with a select default drop verification",
      "An active client simulation showing two fast subscribers and one slow subscriber receiving messages concurrently",
      "Verify zero memory leaks of channel allocations on client unsubscribes"
    ],
    deliverables: [
      "Completed broker.go and main.go source files demonstrating thread-safe publish, subscribe, and non-blocking delivery structures",
      "Detailed CLI console print logs validating: topic routing, message delivery speeds, dropped messages count on the slow subscriber, and cleanup checks"
    ],
    steps: [
      "Create project folder and run `go mod init gobroker`",
      "Define `Message` struct and `Subscriber` struct (containing ID and a `chan Message` channel)",
      "Define the `Broker` struct holding a map: `topics map[string]map[string]chan Message` and a `sync.RWMutex`",
      "Write `Subscribe` method generating a UUID string, allocating a buffered channel, updating map structures, and returning both",
      "Write `Unsubscribe` method locking broker, deleting the subscriber from maps, and closing the subscriber channel",
      "Write `Publish` method acquiring RLock, finding the topic, looping through subscribers, and executing non-blocking sends using select default cases",
      "In main.go, initialize the broker and launch fast and slow subscribers inside separate goroutines",
      "Publish 20 messages in a loop and trace execution behaviors",
      "Verify unsubscribe routines run without locking issues"
    ]
  },

  exercises: [
    {
      title: "Add Fan-out Thread Pool to Publisher",
      description: "Modify the broker's Publish method to fan-out delivery using a goroutine worker pool, parallelizing writes to large sets of subscribers on the same topic.",
      hint: "Spawn a worker group to handle the slice writes, ensuring you call WaitGroup checks before completing the publish routine."
    }
  ],

  resources: [
    { title: "Building a PubSub Service in Go", url: "https://eli.thegreenplace.net/2020/pubsub-using-channels-in-go/", type: "article" },
    { title: "Backpressure in Concurrent Systems", url: "https://gobyexample.com/non-blocking-channel-operations", type: "official" }
  ],

  quiz: [
    {
      question: "Why should a message broker use a select statement with a default block when sending messages to subscribers?",
      options: [
        "To compile the select block into static library directories",
        "It prevents a slow or blocked subscriber channel from freezing the broker publishing goroutine, dropping messages instead of halting other readers",
        "To encrypt message structures on-the-fly",
        "It is required by the standard package compiler"
      ],
      answer: 1,
      explanation: "Using a `select` statement with a `default` case ensures that if a subscriber's channel buffer is full, the write operation is skipped immediately instead of blocking, shielding the rest of the application from a single slow client."
    }
  ]
};
