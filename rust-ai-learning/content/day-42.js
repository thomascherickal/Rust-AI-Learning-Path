// ═══════════════════════════════════════════════════════════════
// DAY 42 — PROJECT 17: Graph & DP Algorithm Library in Rust
// Phase 4, Week 9 | Tuesday | 6 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 42,
  date: "2026-01-01",
  phase: 4,
  week: 9,
  weekday: "Tuesday",
  type: "project",
  title: "PROJECT 17: Graph & DP Algorithm Library in Rust",
  shortTitle: "Rust Algorithms",
  description: "Build a comprehensive graph algorithm library in Rust: Dijkstra's shortest path, topological sort, union-find, LRU cache, and benchmark against Python equivalents.",
  topics: ["dijkstra", "topological-sort", "union-find", "lru-cache", "memoization", "benchmarking"],
  estimatedTime: "6 hours",
  difficulty: "intermediate",
  techPills: ["rust"],

  objectives: [
    "Implement Dijkstra's shortest-path algorithm using Rust's BinaryHeap with a min-heap adapter",
    "Build Kahn's topological sort algorithm for dependency resolution on directed acyclic graphs",
    "Implement a Union-Find (disjoint set union) data structure with path compression and union by rank",
    "Build an O(1) LRU Cache using a HashMap combined with a doubly-linked list",
    "Write a Criterion benchmark suite comparing the Rust library against Python's networkx",
    "Structure the code as a reusable Rust library crate with a clean public API and doc-tests"
  ],

  theory: `<h3>1. Dijkstra's Algorithm with BinaryHeap in Rust</h3>
<p>Dijkstra finds shortest paths from a source node to all other nodes in a weighted directed graph with non-negative weights. The key insight is always processing the node with the current minimum tentative distance first — a min-priority queue (min-heap).</p>
<p>Rust's <code>std::collections::BinaryHeap</code> is a <strong>max-heap</strong>. We convert it to a min-heap by wrapping distances in <code>Reverse&lt;u64&gt;</code>.</p>

<pre><code class="language-rust">use std::collections::{BinaryHeap, HashMap};
use std::cmp::Reverse;

pub type NodeId = usize;
pub type Weight = u64;

/// Adjacency list: node → list of (neighbour, weight)
pub struct Graph {
    pub adj: HashMap&lt;NodeId, Vec&lt;(NodeId, Weight)&gt;&gt;,
    pub num_nodes: usize,
}

impl Graph {
    pub fn new(n: usize) -> Self {
        Graph { adj: HashMap::new(), num_nodes: n }
    }

    pub fn add_edge(&mut self, from: NodeId, to: NodeId, weight: Weight) {
        self.adj.entry(from).or_default().push((to, weight));
    }

    /// Returns dist[node] = shortest distance from \`src\`, or u64::MAX if unreachable
    pub fn dijkstra(&self, src: NodeId) -> Vec&lt;Weight&gt; {
        let mut dist = vec![u64::MAX; self.num_nodes];
        dist[src] = 0;

        // Min-heap stores (Reverse(distance), node)
        let mut heap: BinaryHeap&lt;(Reverse&lt;Weight&gt;, NodeId)&gt; = BinaryHeap::new();
        heap.push((Reverse(0), src));

        while let Some((Reverse(d), u)) = heap.pop() {
            // Stale entry — we already found a shorter path
            if d > dist[u] { continue; }

            if let Some(neighbours) = self.adj.get(&u) {
                for &(v, w) in neighbours {
                    let nd = d + w;
                    if nd < dist[v] {
                        dist[v] = nd;
                        heap.push((Reverse(nd), v));
                    }
                }
            }
        }
        dist
    }
}

#[cfg(test)]
mod dijkstra_tests {
    use super::*;
    #[test]
    fn test_simple_graph() {
        let mut g = Graph::new(5);
        g.add_edge(0, 1, 10); g.add_edge(0, 2, 3);
        g.add_edge(2, 1, 4);  g.add_edge(1, 3, 2);
        g.add_edge(2, 3, 8);  g.add_edge(3, 4, 5);
        let dist = g.dijkstra(0);
        assert_eq!(dist[1], 7);   // 0→2→1 = 3+4
        assert_eq!(dist[4], 14);  // 0→2→1→3→4 = 3+4+2+5
    }
}</code></pre>

<h3>2. Topological Sort — Kahn's Algorithm</h3>
<p>Topological sort orders nodes of a DAG so that all edges point from left to right. This is used for dependency resolution (build systems, task scheduling, package managers). Kahn's algorithm uses in-degree counts and a queue.</p>

<pre><code class="language-rust">use std::collections::VecDeque;

/// Returns a topological ordering, or None if the graph has a cycle.
pub fn topological_sort(num_nodes: usize, edges: &[(usize, usize)]) -> Option&lt;Vec&lt;usize&gt;&gt; {
    let mut in_degree = vec![0usize; num_nodes];
    let mut adj = vec![vec![]; num_nodes];

    for &(u, v) in edges {
        adj[u].push(v);
        in_degree[v] += 1;
    }

    let mut queue: VecDeque&lt;usize&gt; = (0..num_nodes)
        .filter(|&n| in_degree[n] == 0)
        .collect();

    let mut order = Vec::with_capacity(num_nodes);

    while let Some(u) = queue.pop_front() {
        order.push(u);
        for &v in &adj[u] {
            in_degree[v] -= 1;
            if in_degree[v] == 0 {
                queue.push_back(v);
            }
        }
    }

    // If order length < num_nodes, there was a cycle
    if order.len() == num_nodes { Some(order) } else { None }
}

#[test]
fn test_topo_sort() {
    // 5 → 2 → 3, 5 → 0, 4 → 0, 4 → 1, 2 → 3
    let edges = [(5,2),(5,0),(4,0),(4,1),(2,3),(3,1)];
    let order = topological_sort(6, &edges).unwrap();
    // Verify all edges go "left to right" in the ordering
    let pos: Vec&lt;usize&gt; = {
        let mut p = vec![0; 6];
        for (i, &n) in order.iter().enumerate() { p[n] = i; }
        p
    };
    for &(u, v) in &edges {
        assert!(pos[u] < pos[v], "{u} must come before {v}");
    }
}</code></pre>

<h3>3. Union-Find with Path Compression and Union by Rank</h3>
<p>Union-Find (Disjoint Set Union) efficiently answers "are these two elements in the same component?" and merges components. With path compression and union by rank, both operations are nearly O(1) amortised (inverse Ackermann function).</p>

<pre><code class="language-rust">pub struct UnionFind {
    parent: Vec&lt;usize&gt;,
    rank:   Vec&lt;u32&gt;,
    count:  usize,  // number of disjoint components
}

impl UnionFind {
    pub fn new(n: usize) -> Self {
        UnionFind { parent: (0..n).collect(), rank: vec![0; n], count: n }
    }

    /// Find with path compression (iterative)
    pub fn find(&mut self, mut x: usize) -> usize {
        while self.parent[x] != x {
            self.parent[x] = self.parent[self.parent[x]];  // path halving
            x = self.parent[x];
        }
        x
    }

    /// Union by rank — returns false if already in the same set
    pub fn union(&mut self, x: usize, y: usize) -> bool {
        let rx = self.find(x);
        let ry = self.find(y);
        if rx == ry { return false; }

        match self.rank[rx].cmp(&self.rank[ry]) {
            std::cmp::Ordering::Less    => self.parent[rx] = ry,
            std::cmp::Ordering::Greater => self.parent[ry] = rx,
            std::cmp::Ordering::Equal   => {
                self.parent[ry] = rx;
                self.rank[rx] += 1;
            }
        }
        self.count -= 1;
        true
    }

    pub fn components(&self) -> usize { self.count }
}</code></pre>

<h3>4. LRU Cache with O(1) Get and Put</h3>
<p>An LRU (Least Recently Used) cache evicts the least recently accessed entry when full. The standard implementation uses a HashMap for O(1) lookup paired with a doubly-linked list to maintain access order. In Rust, we use an index-based linked list stored in a Vec to avoid unsafe pointer aliasing.</p>

<pre><code class="language-rust">use std::collections::HashMap;

struct LruCache {
    cap:    usize,
    map:    HashMap&lt;i32, usize&gt;,   // key → index in nodes[]
    nodes:  Vec&lt;(i32, i32, usize, usize)&gt;, // (key, val, prev, next)
    head:   usize,   // sentinel head (most recent)
    tail:   usize,   // sentinel tail (least recent)
}

impl LruCache {
    fn new(capacity: usize) -> Self {
        // nodes[0] = head sentinel, nodes[1] = tail sentinel
        let mut nodes = vec![(0, 0, 0, 0); 2];
        nodes[0].3 = 1;   // head.next = tail
        nodes[1].2 = 0;   // tail.prev = head
        LruCache { cap: capacity, map: HashMap::new(), nodes, head: 0, tail: 1 }
    }

    fn detach(&mut self, idx: usize) {
        let (_, _, prev, next) = self.nodes[idx];
        self.nodes[prev].3 = next;
        self.nodes[next].2 = prev;
    }

    fn attach_after_head(&mut self, idx: usize) {
        let first = self.nodes[self.head].3;
        self.nodes[idx].2 = self.head;
        self.nodes[idx].3 = first;
        self.nodes[self.head].3 = idx;
        self.nodes[first].2 = idx;
    }

    pub fn get(&mut self, key: i32) -> i32 {
        if let Some(&idx) = self.map.get(&key) {
            self.detach(idx);
            self.attach_after_head(idx);
            self.nodes[idx].1
        } else {
            -1
        }
    }

    pub fn put(&mut self, key: i32, value: i32) {
        if let Some(&idx) = self.map.get(&key) {
            self.nodes[idx].1 = value;
            self.detach(idx);
            self.attach_after_head(idx);
        } else {
            if self.map.len() == self.cap {
                // Evict LRU: node before tail sentinel
                let lru = self.nodes[self.tail].2;
                self.detach(lru);
                let evict_key = self.nodes[lru].0;
                self.map.remove(&evict_key);
                // Reuse the slot
                self.nodes[lru] = (key, value, 0, 0);
                self.attach_after_head(lru);
                self.map.insert(key, lru);
            } else {
                let idx = self.nodes.len();
                self.nodes.push((key, value, 0, 0));
                self.attach_after_head(idx);
                self.map.insert(key, idx);
            }
        }
    }
}</code></pre>

<h3>5. Benchmarking with Criterion</h3>
<p>Criterion.rs provides statistically rigorous benchmarks with warm-up, outlier detection, and HTML reports. Add it to <code>Cargo.toml</code> and create a <code>benches/</code> directory.</p>

<pre><code class="language-toml"># Cargo.toml
[dev-dependencies]
criterion = { version = "0.5", features = ["html_reports"] }

[[bench]]
name = "graph_bench"
harness = false</code></pre>

<pre><code class="language-rust">// benches/graph_bench.rs
use criterion::{black_box, criterion_group, criterion_main, Criterion};
use algo_lib::Graph;  // your library crate name

fn bench_dijkstra(c: &mut Criterion) {
    let mut g = Graph::new(1000);
    // Build a random dense graph
    for i in 0..1000usize {
        for j in (i+1)..std::cmp::min(i+10, 1000) {
            g.add_edge(i, j, (i + j) as u64 % 100 + 1);
        }
    }
    c.bench_function("dijkstra_1000_nodes", |b| {
        b.iter(|| g.dijkstra(black_box(0)))
    });
}

criterion_group!(benches, bench_dijkstra);
criterion_main!(benches);</code></pre>

<p>Run with <code>cargo criterion</code> (install via <code>cargo install cargo-criterion</code>). Results are saved to <code>target/criterion/</code> as HTML reports with throughput graphs.</p>`,

  project: {
    icon: "⚡",
    num: 17,
    title: "Graph & DP Algorithm Library in Rust",
    requirements: [
      "Dijkstra's shortest-path on a weighted directed graph with 1000+ nodes, returning distances and full path reconstruction",
      "Topological sort (Kahn's algorithm) that correctly detects cycles and returns None for cyclic inputs",
      "Union-Find data structure with path compression and union by rank, supporting connected-component counting",
      "LRU Cache with O(1) get and put operations, correctly evicting the least recently used entry",
      "Criterion benchmark comparing Rust Dijkstra against Python networkx on 100-node and 1000-node graphs"
    ],
    deliverables: [
      "Rust library crate (lib.rs) with pub API for all four data structures and algorithms",
      "Cargo test suite with at least 10 unit tests covering normal cases, edge cases, and cycle detection",
      "Criterion benchmark report (screenshot or HTML) showing Rust vs Python throughput comparison",
      "Short README listing the public API and complexity guarantees for each algorithm"
    ],
    steps: [
      "Run `cargo new --lib algo_lib` and set up the project structure with modules: graph, union_find, lru_cache",
      "Implement and test Dijkstra's algorithm; write tests for disconnected nodes, single-node graph, and graphs with equal-weight edges",
      "Implement and test topological sort; verify cycle detection returns None and that valid orderings satisfy all edge constraints",
      "Implement Union-Find with path compression and rank; test connected-component counting after a series of union operations",
      "Implement the index-based LRU Cache; test eviction order with a capacity-2 cache through a sequence of get/put operations",
      "Add `cargo criterion` benchmark: generate a 1000-node sparse graph, benchmark Dijkstra from node 0, and write the equivalent Python networkx benchmark for comparison"
    ]
  },

  exercises: [
    {
      title: "Dijkstra with Full Path Reconstruction",
      description: "Extend the Dijkstra implementation to return not just the distance array but also the predecessor array (prev[v] = the node before v on the shortest path from src). Add a function `shortest_path(src, dst) -> Option<Vec<usize>>` that reconstructs the full node sequence by backtracking through the predecessor array. Write a test that verifies the path for a graph where multiple routes exist.",
      hint: "Maintain a Vec<Option<usize>> for predecessors, initialised to None. When you relax an edge (u → v), set prev[v] = Some(u). To reconstruct, start from dst and follow prev links until you reach src, then reverse the collected list."
    },
    {
      title: "Bellman-Ford for Negative Cycle Detection",
      description: "Implement the Bellman-Ford algorithm in Rust. It should handle negative edge weights and detect negative cycles (return an Err if a negative cycle is reachable from the source). Represent edges as a flat Vec<(usize, usize, i64)>. Run V-1 relaxation passes then a V-th pass to detect negative cycles. Test with a graph containing a negative cycle and one without.",
      hint: "Bellman-Ford relaxes ALL edges V-1 times. On the V-th pass, if any distance can still be reduced, the graph contains a reachable negative cycle. Use i64 for distances and initialise unreachable nodes to i64::MAX / 2 to avoid overflow when adding weights."
    },
    {
      title: "Floyd-Warshall All-Pairs Shortest Path",
      description: "Implement Floyd-Warshall in Rust using a 2D Vec<Vec<i64>> distance matrix. The algorithm should handle graphs with up to 500 nodes. After running the algorithm, detect negative cycles by checking if any dist[i][i] < 0. Return the full n×n distance matrix. Benchmark against calling Dijkstra n times and compare the results.",
      hint: "Floyd-Warshall is a triple nested loop: for k in 0..n { for i in 0..n { for j in 0..n { dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]); } } }. Initialise diagonal to 0, direct edges to their weight, and everything else to i64::MAX/2."
    }
  ],

  resources: [
    { title: "Rust BinaryHeap Documentation", url: "https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html", type: "official" },
    { title: "petgraph — Rust Graph Library", url: "https://docs.rs/petgraph/latest/petgraph/", type: "tool" },
    { title: "NetworkX — Python Graph Library", url: "https://networkx.org/documentation/stable/", type: "official" },
    { title: "Criterion.rs Benchmarking Guide", url: "https://bheisler.github.io/criterion.rs/book/", type: "official" },
    { title: "Algorithms, 4th Edition (Sedgewick & Wayne)", url: "https://algs4.cs.princeton.edu/home/", type: "book" },
    { title: "CP-Algorithms: Dijkstra's Algorithm", url: "https://cp-algorithms.com/graph/dijkstra.html", type: "article" },
    { title: "Rust HashMap Documentation", url: "https://doc.rust-lang.org/std/collections/struct.HashMap.html", type: "official" },
    { title: "CP-Algorithms: Union-Find (DSU)", url: "https://cp-algorithms.com/data_structures/disjoint_set_union.html", type: "article" },
    { title: "CP-Algorithms: Topological Sort", url: "https://cp-algorithms.com/graph/topological-sort.html", type: "article" },
    { title: "The Rust Performance Book", url: "https://nnethercote.github.io/perf-book/", type: "article" }
  ],

  quiz: [
    {
      question: "Why does the standard Dijkstra implementation use a min-heap and not a simple queue?",
      options: [
        "To avoid visiting the same node twice",
        "To always process the node with the current smallest tentative distance, guaranteeing correctness",
        "Because BFS requires a heap for weighted graphs",
        "To reduce memory usage compared to a queue"
      ],
      answer: 1,
      explanation: "Dijkstra's greedy property holds only when the next node processed has the smallest known distance. A min-heap (priority queue) ensures this. With a plain queue (as in BFS) you process nodes in arrival order, which does not respect weights."
    },
    {
      question: "Kahn's topological sort returns a list shorter than the number of nodes. What does this indicate?",
      options: [
        "Some nodes have no outgoing edges",
        "The graph contains a cycle, making a full topological ordering impossible",
        "The source node was not included in the output",
        "The in-degree array was not initialised correctly"
      ],
      answer: 1,
      explanation: "In Kahn's algorithm, only nodes with in-degree 0 enter the queue. If a cycle exists, nodes in the cycle will never reach in-degree 0 after other nodes are processed, so they never enter the queue. The final output is shorter than n, which is the cycle-detection signal."
    },
    {
      question: "What is the amortised time complexity of Union-Find operations with both path compression and union by rank?",
      options: ["O(log n)", "O(n)", "O(α(n)) — inverse Ackermann, practically O(1)", "O(1) exact"],
      answer: 2,
      explanation: "With both path compression and union by rank, the amortised cost per operation is O(α(n)) where α is the inverse Ackermann function. For any conceivable n (up to 2^65536), α(n) ≤ 4, making it effectively constant in practice — but technically not O(1) in the mathematical sense."
    },
    {
      question: "In an LRU cache implemented with a HashMap + doubly-linked list, what is the time complexity of both get and put operations?",
      options: ["O(log n)", "O(1) amortised", "O(n) worst case", "O(1) worst case"],
      answer: 3,
      explanation: "The HashMap provides O(1) worst-case lookup (with a good hash function). The doubly-linked list allows O(1) node removal and insertion at the head because we hold direct node pointers (or indices). Together, both get and put are O(1) worst case, not merely amortised."
    }
  ]
};
