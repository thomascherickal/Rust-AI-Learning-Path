export default {
  day: 48, date: "2026-08-12", phase: 3, week: 10, weekday: "Wednesday",
  type: "lesson", title: "Quantum Algorithms: Shor's, HHL & QAOA",
  shortTitle: "Quantum Algorithms", difficulty: "expert",
  estimatedTime: "4 hours", techPills: ["python"],
  topics: ["shor", "hhl", "qaoa", "quantum-speedup", "bqp", "cryptography", "optimization"],
  description: "Study the most important quantum algorithms — Shor's factoring, HHL for linear systems, and QAOA for combinatorial optimization.",
  objectives: [
    "Understand why Shor's algorithm threatens RSA cryptography",
    "Implement a small-scale Shor's algorithm with Qiskit",
    "Understand HHL for solving Ax=b exponentially faster",
    "Implement QAOA for the MaxCut optimization problem",
    "Understand quantum speedup: BQP vs NP relationships",
    "Survey post-quantum cryptography (NIST standards)"
  ],
  theory: `
<h3>Shor's Algorithm: Why Quantum Breaks RSA</h3>
<p>RSA security rests on the hardness of factoring N=p×q. Classical best: O(exp(N^(1/3))). Shor's: O((log N)^3) — exponential speedup.</p>

<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.circuit.library import QFT
from qiskit_aer import AerSimulator
from math import gcd, isqrt
import numpy as np

def find_period_quantum(a: int, N: int, n_qubits: int = 8) -> int | None:
    """
    Quantum period finding — the hard part of Shor's algorithm.
    Finds period r such that a^r ≡ 1 (mod N).
    """
    # Build QPE circuit for modular exponentiation
    qc = QuantumCircuit(2 * n_qubits)

    # Superposition on counting register
    for i in range(n_qubits): qc.h(i)

    # Controlled modular exponentiation (simplified for small N)
    # In reality: quantum circuit for a^(2^j) mod N
    # Here: represent classically for educational purposes

    # Inverse QFT
    qc.append(QFT(n_qubits, inverse=True), range(n_qubits))
    return None  # Full implementation requires hardware-efficient circuits

def shors_classical_part(N: int) -> tuple[int, int] | None:
    """
    Shor's algorithm structure (classical parts demonstrated):
    """
    if N % 2 == 0: return 2, N // 2

    # Check if N is a perfect power
    for b in range(2, isqrt(N) + 1):
        for p in range(2, 20):
            if b**p == N: return b, b**(p-1)

    # Pick random a coprime to N
    import random
    for _ in range(50):
        a = random.randint(2, N - 1)
        if gcd(a, N) > 1:
            return gcd(a, N), N // gcd(a, N)

        # Quantum part would find r here
        # For demo: find r classically
        r = 1
        while pow(a, r, N) != 1 and r < N:
            r += 1

        if r % 2 != 0: continue

        x = pow(a, r // 2, N)
        p = gcd(x + 1, N)
        q = gcd(x - 1, N)

        if 1 < p < N: return p, N // p
        if 1 < q < N: return q, N // q

    return None

result = shors_classical_part(15)  # Factor 15 = 3 × 5
print(f"15 = {result[0]} × {result[1]}")  # (3, 5)
</code></pre>

<h3>QAOA: Quantum Approximate Optimization</h3>
<pre><code class="language-python">import networkx as nx
from qiskit.circuit.library import QAOAAnsatz
from qiskit_algorithms import QAOA, NumPyMinimumEigensolver
from qiskit_algorithms.optimizers import COBYLA
from qiskit.primitives import Sampler
from qiskit_optimization.applications import Maxcut
from qiskit_optimization.converters import QuadraticProgramToQubo

# MaxCut problem: partition graph vertices into 2 sets maximizing cut edges
G = nx.Graph()
G.add_edges_from([(0,1),(1,2),(2,3),(3,0),(0,2)])  # 5-node graph

maxcut = Maxcut(G)
qp = maxcut.to_quadratic_program()
print(qp.export_as_lp_string())

# Convert to QUBO (Quadratic Unconstrained Binary Optimization)
qubo = QuadraticProgramToQubo().convert(qp)
operator, offset = qubo.to_ising()

# Classical exact solution for comparison
exact = NumPyMinimumEigensolver().compute_minimum_eigenvalue(operator)
print(f"Exact minimum eigenvalue: {exact.eigenvalue + offset:.4f}")

# QAOA (p=1 layers)
qaoa = QAOA(sampler=Sampler(), optimizer=COBYLA(maxiter=100), reps=2)
result = qaoa.compute_minimum_eigenvalue(operator)
print(f"QAOA result: {result.eigenvalue + offset:.4f}")
print(f"Best solution: {result.best_measurement['bitstring']}")
# Decode: which nodes are in set 0, which in set 1
</code></pre>
  `,
  resources: [
    { title: "Shor's Algorithm Tutorial (Qiskit)", url: "https://learning.quantum.ibm.com/tutorial/shors-algorithm", type: "official" },
    { title: "QAOA Paper (Farhi et al.)", url: "https://arxiv.org/abs/1411.4028", type: "article" },
    { title: "HHL Algorithm Explained", url: "https://arxiv.org/abs/0811.3171", type: "article" },
    { title: "NIST Post-Quantum Cryptography", url: "https://www.nist.gov/pqcrypto", type: "official" },
    { title: "Quantum Algorithm Zoo", url: "https://quantumalgorithmzoo.org/", type: "article" }
  ],
  exercises: [
    { title: "Post-Quantum Cryptography", description: "Implement CRYSTALS-Kyber (NIST-standardized KEM) key exchange using the kyber-pke Python library. Compare key generation time, key size, and ciphertext size vs RSA-2048 and ECDH-P256.", hint: "pip install pyca/cryptography for ECDH. For Kyber: pip install crystals-kyber-python or use the C reference implementation." },
    { title: "QAOA Hyperparameter Tuning", description: "Run QAOA on MaxCut with p=[1,2,3,4,5] layers. For each p, optimize the β and γ parameters, record the approximation ratio (QAOA_value / optimal_value). Plot approximation ratio vs circuit depth.", hint: "Approximation ratio should approach 1.0 as p increases. Use the same random graph (seed=42) for fair comparison." }
  ],
  aiCode: `
<pre><code class="language-python"># AI-generated: Quantum annealing simulation with D-Wave Ocean
# D-Wave uses quantum annealing (different from gate-based QC)
from dwave.system import DWaveSampler, EmbeddingComposite
from dwave.cloud import Client
import dimod

# TSP formulation as QUBO (Traveling Salesman Problem)
# This shows quantum annealing for combinatorial optimization
def create_tsp_qubo(cities: list[tuple[float,float]], penalty: float = 10.0) -> dimod.BinaryQuadraticModel:
    n = len(cities)
    bqm = dimod.BinaryQuadraticModel(vartype='BINARY')
    dist = lambda a, b: ((a[0]-b[0])**2 + (a[1]-b[1])**2)**0.5

    # Variables: x[i][j] = 1 if city i is visited at position j
    for i in range(n):
        for j in range(n):
            bqm.add_variable((i, j), 0.0)

    # Constraint: each city visited exactly once
    for i in range(n):
        bqm.add_linear((i, i), -penalty)
        for j in range(n):
            for k in range(j+1, n):
                bqm.add_quadratic((i, j), (i, k), 2 * penalty)

    # Objective: minimize total distance
    for i in range(n):
        for j in range(n):
            for k in range(n):
                next_k = (k + 1) % n
                bqm.add_quadratic((i, k), (j, next_k), dist(cities[i], cities[j]))
    return bqm
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Quantum Annealing:</strong>
  <ol>
    <li>D-Wave's quantum annealing is different from gate-based QC. What is the key algorithmic difference?</li>
    <li>TSP is NP-hard. Does quantum annealing provide a provable speedup? What does the evidence show?</li>
    <li>The penalty parameter controls constraint satisfaction vs objective optimization. How would you tune it?</li>
    <li>For n=10 cities, how many binary variables are needed? What happens to problem size as n grows?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "Why does Shor's algorithm break RSA but NOT AES or SHA-256?",
    options: [
      "Shor's only works on odd numbers",
      "Shor's exploits the mathematical structure of modular exponentiation (period finding). RSA is based on factoring which reduces to period finding. AES and SHA-256 have no such algebraic structure — Grover's only gives a quadratic speedup (AES-256 becomes effectively AES-128 strength).",
      "AES keys are too short for quantum attacks",
      "SHA-256 uses randomness that confuses quantum algorithms"
    ],
    answer: 1,
    explanation: "Quantum speedup requires exploiting structure. RSA = factoring = period finding (Shor's gives exponential speedup). AES is an S-box substitution network with no exploitable period structure — Grover's search halves the key length strength (AES-256 → equivalent 128-bit security). SHA-256 uses chaotic mixing — Grover reduces collision resistance from 2^128 to 2^85. This is why NIST recommends AES-256 and SHA-384+ for post-quantum security."
  }]
};
