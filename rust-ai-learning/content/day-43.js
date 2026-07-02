// ═══════════════════════════════════════════════════════════════
// DAY 43 — Lesson: System Design: Scalability, Distributed Patterns & CAP Theorem
// Phase 4, Week 9 | Wednesday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 43,
  date: "2026-01-01",
  phase: 4,
  week: 9,
  weekday: "Wednesday",
  type: "lesson",
  title: "System Design: Scalability, Distributed Patterns & CAP Theorem",
  shortTitle: "System Design",
  description: "Master system design fundamentals: CAP theorem trade-offs, horizontal scaling, caching strategies, database sharding, message queues, and distributed consensus.",
  topics: ["cap-theorem", "load-balancing", "caching", "database-sharding", "message-queues", "eventual-consistency", "rate-limiting"],
  estimatedTime: "5 hours",
  difficulty: "advanced",
  techPills: ["rust", "python", "docker"],

  objectives: [
    "Explain the CAP theorem and correctly classify HBase, Cassandra, DynamoDB, and ZooKeeper under the CP/AP/CA model",
    "Compare horizontal vs vertical scaling and identify the inflection point where each becomes the right choice",
    "Implement a consistent hash ring in Rust that supports virtual nodes for even key distribution",
    "Explain the four caching patterns (cache-aside, write-through, write-back, write-around) and when each is appropriate",
    "Design a database sharding strategy (range, hash, or directory-based) for a given access pattern",
    "Explain exactly-once semantics in Kafka and how consumer groups provide horizontal read scaling",
    "Implement a token-bucket rate limiter in Python and explain why it allows bursting while leaky-bucket does not"
  ],

  theory: `<h3>1. CAP Theorem Deep Dive</h3>
<p>The CAP theorem (Brewer, 2000) states that a distributed system can guarantee at most two of three properties simultaneously:</p>
<ul>
  <li><strong>Consistency (C):</strong> Every read receives the most recent write or an error. All nodes see the same data at the same time.</li>
  <li><strong>Availability (A):</strong> Every request receives a response (not necessarily the latest data).</li>
  <li><strong>Partition Tolerance (P):</strong> The system continues to operate despite network partitions (dropped messages between nodes).</li>
</ul>

<div class="info-box note"><strong>The practical reality:</strong> Network partitions are not optional in distributed systems — they happen. Therefore the real trade-off is always CP vs AP. When a partition occurs, you must choose between returning potentially stale data (AP) or refusing to serve requests until consistency is restored (CP).</div>

<table class="comparison-table">
  <tr><th>System</th><th>Classification</th><th>What it sacrifices</th><th>Use case</th></tr>
  <tr><td>Apache ZooKeeper</td><td>CP</td><td>Availability during partitions</td><td>Leader election, config management</td></tr>
  <tr><td>HBase</td><td>CP</td><td>Availability</td><td>Strongly consistent analytics</td></tr>
  <tr><td>Apache Cassandra</td><td>AP</td><td>Consistency (tunable)</td><td>High-write, geo-distributed data</td></tr>
  <tr><td>Amazon DynamoDB</td><td>AP (default)</td><td>Consistency (strong read optional)</td><td>Global e-commerce, session store</td></tr>
  <tr><td>Single-node PostgreSQL</td><td>CA</td><td>Partition tolerance (not distributed)</td><td>Transactional OLTP</td></tr>
</table>

<p><strong>Eventual consistency</strong> (BASE — Basically Available, Soft-state, Eventually consistent) is the AP alternative to ACID. Cassandra achieves it via anti-entropy repair and read-repair. The trade-off: users may briefly see stale data, but the system never goes down.</p>

<h3>2. Horizontal vs Vertical Scaling</h3>
<table class="comparison-table">
  <tr><th></th><th>Vertical Scaling (Scale Up)</th><th>Horizontal Scaling (Scale Out)</th></tr>
  <tr><td><strong>What</strong></td><td>Bigger machine (more CPU, RAM, faster disk)</td><td>More machines running the same service</td></tr>
  <tr><td><strong>Limit</strong></td><td>Hard physical ceiling; single point of failure</td><td>Theoretically unlimited; complex coordination</td></tr>
  <tr><td><strong>Cost curve</strong></td><td>Superlinear — doubling RAM can 4× the cost</td><td>Linear — each new node costs the same</td></tr>
  <tr><td><strong>When to use</strong></td><td>Stateful systems with complex coordination; quick wins</td><td>Stateless services; read-heavy workloads with replicas</td></tr>
</table>

<p>The inflection point: start vertical (simpler), switch to horizontal when a single machine can no longer be cost-effectively upgraded or when you need fault tolerance and zero-downtime deployments.</p>

<h3>3. Load Balancing: Round Robin, Least Connections, and Consistent Hashing</h3>
<p><strong>Round Robin:</strong> requests are distributed sequentially. Simple but ignores server load and request duration.</p>
<p><strong>Least Connections:</strong> new requests go to the server with the fewest active connections. Better for heterogeneous workloads.</p>
<p><strong>Consistent Hashing:</strong> maps both servers and requests onto a hash ring. Adding or removing a server only remaps a small fraction of keys — critical for distributed caches (Memcached, Redis Cluster) and database routing.</p>

<pre><code class="language-rust">use std::collections::BTreeMap;
use std::hash::{Hash, Hasher};
use std::collections::hash_map::DefaultHasher;

pub struct ConsistentHashRing {
    ring:            BTreeMap&lt;u64, String&gt;, // hash → node name
    virtual_nodes:   usize,
}

impl ConsistentHashRing {
    pub fn new(virtual_nodes: usize) -> Self {
        ConsistentHashRing { ring: BTreeMap::new(), virtual_nodes }
    }

    fn hash(key: &str) -> u64 {
        let mut h = DefaultHasher::new();
        key.hash(&mut h);
        h.finish()
    }

    pub fn add_node(&mut self, node: &str) {
        for i in 0..self.virtual_nodes {
            let vkey = format!("{node}#{i}");
            self.ring.insert(Self::hash(&vkey), node.to_string());
        }
    }

    pub fn remove_node(&mut self, node: &str) {
        for i in 0..self.virtual_nodes {
            let vkey = format!("{node}#{i}");
            self.ring.remove(&Self::hash(&vkey));
        }
    }

    /// Find the responsible node for a given key (clockwise walk on the ring)
    pub fn get_node(&self, key: &str) -> Option&lt;&str&gt; {
        if self.ring.is_empty() { return None; }
        let h = Self::hash(key);
        // Find first entry >= h, wrapping around to the first entry
        self.ring.range(h..)
            .next()
            .or_else(|| self.ring.iter().next())
            .map(|(_, node)| node.as_str())
    }
}

fn main() {
    let mut ring = ConsistentHashRing::new(150);  // 150 virtual nodes per server
    ring.add_node("server-1");
    ring.add_node("server-2");
    ring.add_node("server-3");

    for key in ["user:123", "order:456", "product:789", "session:abc"] {
        println!("{key} → {}", ring.get_node(key).unwrap());
    }
}</code></pre>

<h3>4. Caching Strategies and Redis Eviction Policies</h3>
<table class="comparison-table">
  <tr><th>Pattern</th><th>Flow</th><th>Pros</th><th>Cons</th></tr>
  <tr><td><strong>Cache-Aside (Lazy)</strong></td><td>App checks cache → miss → app reads DB → app writes to cache</td><td>Only caches what's needed; resilient to cache failure</td><td>Cache miss penalty; thundering herd on cold start</td></tr>
  <tr><td><strong>Write-Through</strong></td><td>App writes to cache → cache synchronously writes to DB</td><td>Cache is always consistent with DB</td><td>Write latency; useless cache if data is rarely read</td></tr>
  <tr><td><strong>Write-Back (Write-Behind)</strong></td><td>App writes to cache → cache asynchronously flushes to DB</td><td>Low write latency; batching reduces DB pressure</td><td>Risk of data loss if cache crashes before flush</td></tr>
  <tr><td><strong>Write-Around</strong></td><td>App writes directly to DB, bypassing cache</td><td>Cache not polluted with write-once data</td><td>First read is always a cache miss</td></tr>
</table>

<p><strong>Redis eviction policies</strong> (set via <code>maxmemory-policy</code>):</p>
<ul>
  <li><code>noeviction</code> — reject new writes when full (good for session stores where you want predictability)</li>
  <li><code>allkeys-lru</code> — evict least recently used key from all keys (most common for general caches)</li>
  <li><code>volatile-lru</code> — evict LRU only among keys with TTL set (useful if some keys must never expire)</li>
  <li><code>allkeys-lfu</code> — evict least frequently used (better than LRU for skewed access patterns)</li>
  <li><code>volatile-ttl</code> — evict the key with the shortest remaining TTL</li>
</ul>

<h3>5. Database Scaling: Read Replicas and Sharding Strategies</h3>
<p><strong>Read replicas</strong> solve read scaling: writes go to the primary, reads are distributed across replicas. Replication lag (typically &lt;100ms) means replicas can serve slightly stale data — acceptable for timelines and product listings, not for bank balances.</p>

<p><strong>Sharding</strong> solves write scaling by partitioning data across multiple database instances. Choose your shard key carefully — it determines your access patterns:</p>
<ul>
  <li><strong>Range sharding:</strong> user_id 1-10M → shard A, 10M-20M → shard B. Efficient for range queries but creates hotspots when new users cluster at the high end.</li>
  <li><strong>Hash sharding:</strong> shard = hash(user_id) % N. Even distribution but range queries hit all shards. Re-sharding is expensive.</li>
  <li><strong>Directory sharding:</strong> a routing table maps keys to shards. Maximally flexible but the routing service is a critical dependency and can become a bottleneck.</li>
</ul>

<div class="info-box important"><strong>Hotspot avoidance:</strong> If one user generates 10× the traffic (a celebrity on Twitter), hash sharding on user_id still routes all their writes to one shard. Solutions: add a random suffix to the key (fan out the hot key) or use a dedicated celebrity partition with application-level routing.</div>

<h3>6. Message Queues: Kafka, RabbitMQ, and Exactly-Once Semantics</h3>
<table class="comparison-table">
  <tr><th></th><th>Apache Kafka</th><th>RabbitMQ</th><th>Amazon SQS</th></tr>
  <tr><td><strong>Model</strong></td><td>Log-based pub/sub; consumers maintain offset</td><td>Traditional broker; message deleted after ack</td><td>Managed queue; at-least-once delivery</td></tr>
  <tr><td><strong>Throughput</strong></td><td>Millions msgs/sec via sequential disk I/O</td><td>Tens of thousands msgs/sec</td><td>Managed, auto-scales</td></tr>
  <tr><td><strong>Replay</strong></td><td>Yes — consumers can seek to any offset</td><td>No — consumed messages are deleted</td><td>No (DLQ for failures only)</td></tr>
  <tr><td><strong>Ordering</strong></td><td>Per-partition ordering guaranteed</td><td>Per-queue ordering</td><td>FIFO queues available</td></tr>
  <tr><td><strong>Delivery</strong></td><td>At-least-once default; exactly-once with transactions</td><td>At-least-once; at-most-once with auto-ack</td><td>At-least-once</td></tr>
</table>

<p><strong>Exactly-once in Kafka:</strong> achieved by enabling idempotent producers (<code>enable.idempotence=true</code>) and using Kafka transactions to atomically write to multiple partitions and commit consumer offsets. The consumer reads only committed transactions (<code>isolation.level=read_committed</code>).</p>

<h3>7. Rate Limiting: Token Bucket vs Leaky Bucket</h3>

<pre><code class="language-python">import time
import threading

class TokenBucket:
    """
    Allows bursting: tokens accumulate up to the bucket capacity.
    Example: 10 req/sec capacity, burst up to 50.
    """
    def __init__(self, rate: float, capacity: float):
        self.rate     = rate        # tokens added per second
        self.capacity = capacity    # max tokens (burst size)
        self.tokens   = capacity
        self.last     = time.monotonic()
        self._lock    = threading.Lock()

    def allow(self, tokens: float = 1.0) -> bool:
        with self._lock:
            now    = time.monotonic()
            # Refill tokens based on elapsed time
            self.tokens = min(
                self.capacity,
                self.tokens + (now - self.last) * self.rate
            )
            self.last = now
            if self.tokens >= tokens:
                self.tokens -= tokens
                return True
            return False


class LeakyBucket:
    """
    Smooths traffic: processes requests at a fixed rate.
    No bursting — excess requests are dropped or queued.
    """
    def __init__(self, rate: float, capacity: int):
        self.rate     = rate       # requests processed per second
        self.capacity = capacity   # max queue depth
        self.queue: list = []
        self.last_leak = time.monotonic()
        self._lock     = threading.Lock()

    def add(self, request) -> bool:
        with self._lock:
            self._leak()
            if len(self.queue) < self.capacity:
                self.queue.append(request)
                return True
            return False  # Bucket full — drop request

    def _leak(self):
        now     = time.monotonic()
        leaked  = int((now - self.last_leak) * self.rate)
        if leaked:
            self.queue = self.queue[leaked:]
            self.last_leak = now

# Usage
bucket = TokenBucket(rate=10.0, capacity=50.0)
for i in range(60):
    if bucket.allow():
        print(f"Request {i}: ALLOWED")
    else:
        print(f"Request {i}: RATE LIMITED")</code></pre>

<h3>8. System Design Interview Framework: RESHADED</h3>
<div class="info-box note">
<strong>RESHADED — A structured approach to system design interviews:</strong>
<ol>
  <li><strong>R</strong>equirements: Functional (what it does) and non-functional (scale, latency, availability)</li>
  <li><strong>E</strong>stimation: Traffic (QPS), storage (GB/TB), bandwidth, memory — back-of-envelope calculations</li>
  <li><strong>S</strong>torage Schema: Define data models, choose SQL vs NoSQL, estimate row sizes</li>
  <li><strong>H</strong>igh-Level Design: Draw the major components: clients, load balancers, services, databases, caches</li>
  <li><strong>A</strong>PI Design: Define the key REST/gRPC endpoints with request/response shapes</li>
  <li><strong>D</strong>etailed Design: Deep dive on 2-3 components the interviewer cares about</li>
  <li><strong>E</strong>valuate: Identify single points of failure, data consistency issues, and bottlenecks</li>
  <li><strong>D</strong>istinctive Components: Propose the advanced feature that shows depth (e.g., consistent hashing for cache, CRDTs for conflict resolution)</li>
</ol>
</div>`,

  exercises: [
    {
      title: "Design a URL Shortener System",
      description: "Using the RESHADED framework, design a URL shortener (like bit.ly). Your design should include: (1) Back-of-envelope estimation: assume 100M new URLs/day, 10:1 read-to-write ratio — compute QPS, storage for 5 years. (2) Choose your storage (SQL vs NoSQL) and justify. (3) How do you generate unique 7-character short codes at scale without collisions? (4) Where would you add a cache, and what eviction policy? (5) How would you handle the 'famous link' problem where one URL gets 1M hits/minute? Write your design as a structured document.",
      hint: "For unique code generation, consider: MD5 hash of (long URL + timestamp) truncated to 7 chars (collision probability?), a base-62 encoding of a distributed ID (Snowflake-style), or a pre-generated pool of codes stored in a queue. For the famous link, think about CDN caching (cache at edge for near-zero origin hits) combined with cache-aside at the application tier."
    },
    {
      title: "Implement a Consistent Hash Ring with Virtual Nodes in Python",
      description: "Implement a ConsistentHashRing class in Python using the bisect module and a sorted list. Support: add_node(name, virtual_nodes=150), remove_node(name), get_node(key). After building the ring with 3 nodes, print the key distribution for 10,000 random keys (what % goes to each node). Then add a 4th node and measure what fraction of keys moved — it should be approximately 1/4.",
      hint: "Store (hash_value, node_name) tuples in a sorted list. For get_node, use bisect.bisect_right to find the first virtual node >= hash(key), wrapping to index 0 if you reach the end. Use hashlib.md5 for consistent hashing and encode each virtual node as f'{node_name}#{i}'."
    },
    {
      title: "Distributed Rate Limiter with Redis",
      description: "Design a data model for a distributed rate limiter using Redis that can enforce '100 requests per minute per user' across multiple API server instances. Implement two approaches: (1) Fixed window: use a Redis key 'ratelimit:{user_id}:{minute}' with INCR and EXPIRE. (2) Sliding window log: store request timestamps in a Redis Sorted Set with ZADD, ZREMRANGEBYSCORE, and ZCARD. Compare the trade-offs of each approach in comments.",
      hint: "The fixed window approach is simpler but has an edge case: a user can make 100 requests at second 59 of minute 1 and 100 requests at second 1 of minute 2, for 200 requests in a 2-second window. The sliding window log is more accurate but requires O(requests) memory per user. Use MULTI/EXEC in Redis for atomic check-and-increment."
    }
  ],

  resources: [
    { title: "High Scalability Blog", url: "http://highscalability.com/", type: "article" },
    { title: "Martin Fowler — Patterns of Enterprise Application Architecture", url: "https://martinfowler.com/eaaCatalog/", type: "article" },
    { title: "AWS Architecture Blog", url: "https://aws.amazon.com/blogs/architecture/", type: "article" },
    { title: "Kafka Documentation — Exactly Once Semantics", url: "https://kafka.apache.org/documentation/#semantics", type: "official" },
    { title: "Redis Documentation — Eviction Policies", url: "https://redis.io/docs/reference/eviction/", type: "official" },
    { title: "Google SRE Book — Free Online", url: "https://sre.google/sre-book/table-of-contents/", type: "book" },
    { title: "Martin Kleppmann — Talks & Papers (free)", url: "https://martin.kleppmann.com/", type: "article" },
    { title: "Jeff Dean & Sanjay Ghemawat — Numbers Every Programmer Should Know", url: "https://colin-scott.github.io/personal_website/research/interactive_latency.html", type: "article" },
    { title: "CAP Theorem — Julian Browne Explanation", url: "https://www.julianbrowne.com/article/brewers-cap-theorem", type: "article" },
    { title: "Consistent Hashing — Toptal Engineering Blog", url: "https://www.toptal.com/big-data/consistent-hashing", type: "article" }
  ],

  quiz: [
    {
      question: "A company uses Cassandra for their social media feed. During a network partition between two data centers, both data centers continue to serve reads and writes with their local data. Which CAP properties does this demonstrate?",
      options: [
        "CP — Consistency and Partition Tolerance",
        "CA — Consistency and Availability (no partition tolerance)",
        "AP — Availability and Partition Tolerance",
        "All three — CAP theorem is a myth"
      ],
      answer: 2,
      explanation: "Cassandra continues to serve requests during a network partition (P), and both partitions remain available (A), but the data in each data center may diverge, sacrificing strong Consistency (C). This is the classic AP choice. After the partition heals, Cassandra reconciles via anti-entropy repair."
    },
    {
      question: "Your PostgreSQL primary is overwhelmed with read queries (95% reads, 5% writes). What is the most cost-effective first step?",
      options: [
        "Shard the database horizontally across 10 instances",
        "Add read replicas and direct read traffic to them",
        "Switch from PostgreSQL to Cassandra",
        "Increase the primary server's RAM (vertical scale)"
      ],
      answer: 1,
      explanation: "With 95% reads, adding read replicas is the most targeted and cost-effective solution — it directly scales the bottleneck. Sharding is complex and premature when you don't have write bottlenecks. Switching databases is a major migration. Vertical scaling is a quick win but doesn't provide fault tolerance or linear cost scaling."
    },
    {
      question: "You are using a CDN to cache static assets. Which cache eviction policy should you configure on your CDN edge nodes if your asset access pattern follows a power law (a small number of assets get the vast majority of requests)?",
      options: ["LRU (Least Recently Used)", "LFU (Least Frequently Used)", "FIFO (First In, First Out)", "Random eviction"],
      answer: 1,
      explanation: "LFU (Least Frequently Used) is optimal for power-law (Zipfian) distributions because it naturally keeps the 'hot' assets with many requests in cache and evicts the long-tail assets that are rarely accessed. LRU would evict a frequently accessed asset if it happened to not be accessed in a recent window."
    },
    {
      question: "A Kafka consumer group has 3 consumers and a topic with 6 partitions. You add a 4th consumer to the group. How many partitions will the 4th consumer be assigned?",
      options: ["0 — consumer groups cannot be resized at runtime", "1", "2 — Kafka rebalances partitions evenly among 4 consumers", "6 — all consumers read all partitions"],
      answer: 2,
      explanation: "Kafka assigns partitions to consumers in a consumer group through a rebalance. With 6 partitions and 4 consumers, each consumer gets 6/4 ≈ 1-2 partitions. The exact assignment depends on the partition assignment strategy (range or round-robin), but the result is approximately even — 2 consumers get 2 partitions, 2 consumers get 1 partition. Adding a 5th consumer would leave one idle, since you cannot have more consumers than partitions in a group."
    }
  ]
};
