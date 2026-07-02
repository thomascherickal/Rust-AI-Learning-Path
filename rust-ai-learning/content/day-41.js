// ═══════════════════════════════════════════════════════════════
// DAY 41 — Lesson: Algorithms & Data Structures: Core Patterns for Engineers
// Phase 4, Week 9 | Monday | 5 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 41,
  date: "2026-01-01",
  phase: 4,
  week: 9,
  weekday: "Monday",
  type: "lesson",
  title: "Algorithms & Data Structures: Core Patterns for Engineers",
  shortTitle: "Algorithms & DS",
  description: "Master essential algorithm patterns: graph traversal, dynamic programming, tree algorithms, sliding window, and complexity analysis — implemented in both Rust and Python.",
  topics: ["graphs", "dynamic-programming", "trees", "bfs-dfs", "binary-search", "sliding-window", "complexity-analysis"],
  estimatedTime: "5 hours",
  difficulty: "advanced",
  techPills: ["rust", "python"],

  objectives: [
    "Build a working intuition for Big-O complexity classes and identify the complexity of code at a glance",
    "Implement BFS and DFS for both directed and undirected graphs using adjacency-list representations in Rust",
    "Solve classic dynamic programming problems (coin change, LCS, knapsack) using both memoization and tabulation approaches",
    "Traverse binary trees in pre-order, in-order, and post-order and compute height and lowest common ancestor (LCA)",
    "Apply sliding window and two-pointer patterns to reduce O(n²) brute-force solutions to O(n)",
    "Master three binary search variants: left bisect, right bisect, and search in a rotated sorted array"
  ],

  theory: `<h3>1. Big-O Complexity Reference</h3>
<p>Complexity analysis tells you how an algorithm's runtime (or memory) grows as input size <em>n</em> increases. You should be able to classify any loop nest or recursive call instantly.</p>

<table class="comparison-table">
  <tr><th>Class</th><th>Name</th><th>Example</th><th>n = 10⁶ ops (approx)</th></tr>
  <tr><td>O(1)</td><td>Constant</td><td>HashMap lookup, array index</td><td>1</td></tr>
  <tr><td>O(log n)</td><td>Logarithmic</td><td>Binary search, balanced BST ops</td><td>20</td></tr>
  <tr><td>O(n)</td><td>Linear</td><td>Single loop, linear scan</td><td>10⁶</td></tr>
  <tr><td>O(n log n)</td><td>Linearithmic</td><td>Merge sort, heap sort</td><td>2 × 10⁷</td></tr>
  <tr><td>O(n²)</td><td>Quadratic</td><td>Bubble sort, nested loops</td><td>10¹²</td></tr>
  <tr><td>O(2ⁿ)</td><td>Exponential</td><td>Subset enumeration</td><td>Astronomical</td></tr>
  <tr><td>O(n!)</td><td>Factorial</td><td>Permutations, brute-force TSP</td><td>Intractable</td></tr>
</table>

<div class="info-box note"><strong>Rule of thumb:</strong> In competitive programming, assume 10⁸ simple operations per second. An O(n²) solution with n = 10⁵ will TLE; you need O(n log n) or better.</div>

<h3>2. Graph Representations and Traversal in Rust</h3>
<p>Graphs can be represented as an adjacency list (good for sparse graphs) or an adjacency matrix (good for dense graphs where edge-lookup must be O(1)). For most real-world problems, adjacency lists win on memory.</p>

<pre><code class="language-rust">use std::collections::{HashMap, HashSet, VecDeque};

/// Directed weighted graph using adjacency list
struct Graph {
    adj: HashMap&lt;usize, Vec&lt;(usize, u32)&gt;&gt;, // node → [(neighbour, weight)]
}

impl Graph {
    fn new() -> Self {
        Graph { adj: HashMap::new() }
    }

    fn add_edge(&mut self, from: usize, to: usize, weight: u32) {
        self.adj.entry(from).or_default().push((to, weight));
    }

    /// Breadth-First Search — shortest path in unweighted graphs
    fn bfs(&self, start: usize) -> Vec&lt;usize&gt; {
        let mut visited = HashSet::new();
        let mut queue   = VecDeque::new();
        let mut order   = Vec::new();

        visited.insert(start);
        queue.push_back(start);

        while let Some(node) = queue.pop_front() {
            order.push(node);
            if let Some(neighbours) = self.adj.get(&node) {
                for &(neighbour, _weight) in neighbours {
                    if visited.insert(neighbour) {        // insert returns true if new
                        queue.push_back(neighbour);
                    }
                }
            }
        }
        order
    }

    /// Depth-First Search — iterative using an explicit stack
    fn dfs(&self, start: usize) -> Vec&lt;usize&gt; {
        let mut visited = HashSet::new();
        let mut stack   = vec![start];
        let mut order   = Vec::new();

        while let Some(node) = stack.pop() {
            if visited.insert(node) {
                order.push(node);
                if let Some(neighbours) = self.adj.get(&node) {
                    // Push in reverse order so we visit in natural order
                    for &(neighbour, _) in neighbours.iter().rev() {
                        if !visited.contains(&neighbour) {
                            stack.push(neighbour);
                        }
                    }
                }
            }
        }
        order
    }
}

fn main() {
    let mut g = Graph::new();
    g.add_edge(0, 1, 4);
    g.add_edge(0, 2, 1);
    g.add_edge(2, 1, 2);
    g.add_edge(1, 3, 1);
    g.add_edge(2, 3, 5);

    println!("BFS from 0: {:?}", g.bfs(0));  // [0, 1, 2, 3]
    println!("DFS from 0: {:?}", g.dfs(0));  // [0, 1, 3, 2]
}</code></pre>

<p><strong>BFS vs DFS:</strong> BFS explores level by level — ideal for finding the shortest path in unweighted graphs. DFS explores as deep as possible first — ideal for cycle detection, topological sort, and connected components.</p>

<h3>3. Dynamic Programming: Memoization vs Tabulation</h3>
<p>DP solves problems with <em>overlapping subproblems</em> and <em>optimal substructure</em>. <strong>Memoization</strong> is top-down (recursive + cache); <strong>tabulation</strong> is bottom-up (iterative table). Both give the same asymptotic complexity, but tabulation often has better cache performance.</p>

<pre><code class="language-python">from functools import lru_cache

# ── Coin Change (Memoization) ──────────────────────────────────
# Given coins and an amount, find minimum number of coins needed
def coin_change_memo(coins: list[int], amount: int) -> int:
    @lru_cache(maxsize=None)
    def dp(remaining: int) -> int:
        if remaining == 0: return 0
        if remaining < 0:  return float('inf')
        return 1 + min(dp(remaining - c) for c in coins)

    result = dp(amount)
    return result if result != float('inf') else -1

# ── Coin Change (Tabulation) ───────────────────────────────────
def coin_change_tab(coins: list[int], amount: int) -> int:
    dp = [float('inf')] * (amount + 1)
    dp[0] = 0
    for i in range(1, amount + 1):
        for coin in coins:
            if coin <= i:
                dp[i] = min(dp[i], dp[i - coin] + 1)
    return dp[amount] if dp[amount] != float('inf') else -1

# ── Longest Common Subsequence (Tabulation) ───────────────────
def lcs(s1: str, s2: str) -> int:
    m, n = len(s1), len(s2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i-1] == s2[j-1]:
                dp[i][j] = dp[i-1][j-1] + 1
            else:
                dp[i][j] = max(dp[i-1][j], dp[i][j-1])
    return dp[m][n]

print(coin_change_memo([1, 5, 11], 15))  # 3  (11+3×1 or 5+5+5)
print(coin_change_tab([1, 5, 11], 15))   # 3
print(lcs("ABCBDAB", "BDCAB"))            # 4 (BCAB)</code></pre>

<h3>4. Tree Algorithms: Traversal, Height, and LCA</h3>
<pre><code class="language-python">from collections import deque
from typing import Optional

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def inorder(root: Optional[TreeNode]) -> list[int]:
    """Left → Root → Right — gives sorted output for BST"""
    return inorder(root.left) + [root.val] + inorder(root.right) if root else []

def preorder(root: Optional[TreeNode]) -> list[int]:
    """Root → Left → Right — useful for tree serialisation"""
    return [root.val] + preorder(root.left) + preorder(root.right) if root else []

def height(root: Optional[TreeNode]) -> int:
    if not root: return 0
    return 1 + max(height(root.left), height(root.right))

def lca(root: Optional[TreeNode], p: int, q: int) -> Optional[TreeNode]:
    """Lowest Common Ancestor — O(n) single pass"""
    if not root or root.val == p or root.val == q:
        return root
    left  = lca(root.left,  p, q)
    right = lca(root.right, p, q)
    # If both sides returned a node, root is the LCA
    if left and right: return root
    return left or right</code></pre>

<h3>5. Sliding Window and Two-Pointer Patterns</h3>
<p>These techniques reduce many O(n²) problems to O(n) by maintaining a window or pair of pointers that advance monotonically.</p>

<pre><code class="language-python">def max_subarray_sum_k(nums: list[int], k: int) -> int:
    """Fixed-size sliding window: maximum sum of any k consecutive elements."""
    window_sum = sum(nums[:k])
    best = window_sum
    for i in range(k, len(nums)):
        window_sum += nums[i] - nums[i - k]
        best = max(best, window_sum)
    return best

def two_sum_sorted(nums: list[int], target: int) -> tuple[int, int]:
    """Two-pointer: find pair summing to target in sorted array. O(n)."""
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        s = nums[lo] + nums[hi]
        if s == target: return (lo, hi)
        elif s < target: lo += 1
        else: hi -= 1
    return (-1, -1)

def longest_no_repeat(s: str) -> int:
    """Variable-size sliding window: longest substring without repeating chars."""
    char_idx: dict[str, int] = {}
    best = lo = 0
    for hi, ch in enumerate(s):
        if ch in char_idx and char_idx[ch] >= lo:
            lo = char_idx[ch] + 1   # Shrink window past the duplicate
        char_idx[ch] = hi
        best = max(best, hi - lo + 1)
    return best

print(longest_no_repeat("abcabcbb"))   # 3 (abc)
print(longest_no_repeat("pwwkew"))     # 3 (wke)</code></pre>

<h3>6. Binary Search Variants</h3>
<pre><code class="language-python">def left_bisect(arr: list[int], target: int) -> int:
    """Index of first element >= target (left insertion point)."""
    lo, hi = 0, len(arr)
    while lo < hi:
        mid = (lo + hi) // 2
        if arr[mid] < target: lo = mid + 1
        else: hi = mid
    return lo

def right_bisect(arr: list[int], target: int) -> int:
    """Index of first element > target (right insertion point)."""
    lo, hi = 0, len(arr)
    while lo < hi:
        mid = (lo + hi) // 2
        if arr[mid] <= target: lo = mid + 1
        else: hi = mid
    return lo

def search_rotated(arr: list[int], target: int) -> int:
    """Binary search in rotated sorted array. O(log n)."""
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target: return mid
        # Left half is sorted
        if arr[lo] <= arr[mid]:
            if arr[lo] <= target < arr[mid]: hi = mid - 1
            else: lo = mid + 1
        else:  # Right half is sorted
            if arr[mid] < target <= arr[hi]: lo = mid + 1
            else: hi = mid - 1
    return -1

print(search_rotated([4,5,6,7,0,1,2], 0))  # 4
print(search_rotated([4,5,6,7,0,1,2], 3))  # -1</code></pre>

<h3>7. Interview Strategy: The 45-Minute Framework</h3>
<div class="info-box important">
<strong>How to approach a new problem in a timed interview:</strong>
<ol>
  <li><strong>Clarify (3 min):</strong> Ask about input size, edge cases (empty input, negatives, duplicates), expected output format, and whether the array is sorted.</li>
  <li><strong>Brute force (3 min):</strong> State the naive solution and its complexity. Do NOT code it — just describe it.</li>
  <li><strong>Optimise (5 min):</strong> Ask "what is redundant computation?" Think: can I use a hash map to trade space for time? Is there a monotonic property I can exploit (two-pointer, binary search)? Is this a DP problem (overlapping subproblems)?</li>
  <li><strong>Code (20 min):</strong> Write clean code top-down, define helper functions first, handle edge cases explicitly.</li>
  <li><strong>Test (7 min):</strong> Walk through your code with: empty input, single element, all-same elements, a normal case, and the provided example.</li>
  <li><strong>Complexity (2 min):</strong> State time and space complexity and be ready to defend it.</li>
</ol>
<strong>Pattern recognition cheat sheet:</strong> If the problem mentions "contiguous subarray" → sliding window. "Sorted array / find element" → binary search. "Shortest path (unweighted)" → BFS. "All paths / detect cycle" → DFS. "Optimal choice at each step with no look-back" → Greedy. "Count ways / min/max over subproblems" → DP.
</div>`,

  exercises: [
    {
      title: "BFS and DFS on a Weighted Graph in Rust",
      description: "Create a Rust program that builds a directed weighted graph with at least 6 nodes using an adjacency list (HashMap<usize, Vec<(usize, u32)>>). Implement BFS to find all nodes reachable from node 0 in order of discovery, and DFS to detect if the graph contains a cycle. Print the BFS order and whether a cycle was detected.",
      hint: "For cycle detection in DFS, maintain two sets: 'visited' (ever seen) and 'in_stack' (currently in the DFS call stack). If you see a node that is in_stack, you have found a back edge and therefore a cycle."
    },
    {
      title: "0/1 Knapsack with Memoization in Python",
      description: "Implement the 0/1 knapsack problem in Python: given a list of items with weights and values, and a capacity W, find the maximum value you can carry. Use top-down memoization with @lru_cache. Then implement the bottom-up tabulation version and verify both give the same answer. Test with items = [(2,6),(2,10),(3,12)] and W=5.",
      hint: "For 0/1 knapsack, each item can be either taken or not. The recurrence is dp(i, w) = max(dp(i-1, w), value[i] + dp(i-1, w-weight[i])) if weight[i] <= w. Convert this to a @lru_cache function with parameters (item_index, remaining_capacity)."
    },
    {
      title: "Longest Substring Without Repeating Characters",
      description: "Implement the sliding-window solution to LeetCode #3: given a string s, find the length of the longest substring without repeating characters. Your solution must run in O(n) time. Also write unit tests for edge cases: empty string, all-same characters, string with all unique characters, and a mixed case like 'pwwkew'.",
      hint: "Use a dictionary mapping each character to its most recent index. When you encounter a duplicate at position hi, move your left pointer lo to max(lo, last_seen[ch] + 1) to skip past the previous occurrence."
    }
  ],

  resources: [
    { title: "LeetCode — Practice Problems", url: "https://leetcode.com/", type: "tool" },
    { title: "NeetCode — Algorithm Patterns YouTube", url: "https://www.youtube.com/@NeetCode", type: "video" },
    { title: "CP-Algorithms — Competitive Programming Reference", url: "https://cp-algorithms.com/", type: "article" },
    { title: "TheAlgorithms/Rust — Community Algorithm Implementations", url: "https://github.com/TheAlgorithms/Rust", type: "tool" },
    { title: "Competitive Programmer's Handbook (Laaksonen)", url: "https://cses.fi/book/book.pdf", type: "book" },
    { title: "Visualgo — Algorithm Visualisation", url: "https://visualgo.net/", type: "tool" },
    { title: "Rust std::collections Documentation", url: "https://doc.rust-lang.org/std/collections/index.html", type: "official" },
    { title: "Python Time Complexity Cheat Sheet — wiki.python.org", url: "https://wiki.python.org/moin/TimeComplexity", type: "article" },
    { title: "MIT OpenCourseWare — Introduction to Algorithms (6.006)", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", type: "course" },
    { title: "Big-O Cheat Sheet", url: "https://www.bigocheatsheet.com/", type: "article" }
  ],

  quiz: [
    {
      question: "An algorithm scans an array once and for each element does a binary search on the same array. What is its overall time complexity?",
      options: ["O(n)", "O(n log n)", "O(log n)", "O(n²)"],
      answer: 1,
      explanation: "The outer loop is O(n) and for each iteration the binary search is O(log n), so the total is O(n log n). This is the same class as merge sort."
    },
    {
      question: "You need to find the shortest path between two nodes in an unweighted graph. Which algorithm should you use?",
      options: ["Depth-First Search", "Breadth-First Search", "Dijkstra's algorithm", "Bellman-Ford"],
      answer: 1,
      explanation: "BFS explores nodes level-by-level and is guaranteed to find the shortest path (fewest edges) in an unweighted graph. DFS does not guarantee shortest paths. Dijkstra and Bellman-Ford handle weighted graphs."
    },
    {
      question: "When should you choose dynamic programming over a greedy algorithm?",
      options: [
        "When the problem has optimal substructure but NOT overlapping subproblems",
        "When a locally optimal choice at each step provably leads to a globally optimal solution",
        "When making a local greedy choice can lead to a globally suboptimal result",
        "DP and greedy are interchangeable for any optimisation problem"
      ],
      answer: 2,
      explanation: "Greedy algorithms are correct when a locally optimal choice always leads to a globally optimal solution (e.g., activity selection, Huffman coding). When greedy fails — meaning a locally good choice can prevent the global optimum — you need DP to explore the full decision space. Coin change with arbitrary denominations is a classic example where greedy fails."
    },
    {
      question: "Which pattern most efficiently solves 'find the minimum-length subarray whose sum is >= target' in an array of positive integers?",
      options: [
        "Prefix sums with nested loop — O(n²)",
        "Variable-size sliding window — O(n)",
        "Binary search on the answer — O(n log n)",
        "Dynamic programming table — O(n²)"
      ],
      answer: 1,
      explanation: "Because all elements are positive, the window sum increases as you expand the right pointer and decreases as you shrink from the left. This monotonic property enables a variable-size sliding window that solves the problem in O(n) with a single pass."
    }
  ]
};
