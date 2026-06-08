export default {
  day: 46, date: "2026-08-10", phase: 3, week: 10, weekday: "Monday",
  type: "project", title: "PROJECT 19: Quantum Computing with Qiskit",
  shortTitle: "Quantum with Qiskit", difficulty: "advanced",
  estimatedTime: "5 hours", techPills: ["python"],
  topics: ["qiskit", "quantum-circuits", "superposition", "entanglement", "measurement", "quantum-gates", "grover", "qft"],
  description: "Master quantum computing fundamentals with Qiskit — build quantum circuits, implement key algorithms, and run on real IBM quantum hardware.",

  objectives: [
    "Understand qubits, superposition, and entanglement",
    "Build quantum circuits with Qiskit",
    "Implement Grover's search algorithm",
    "Implement Quantum Fourier Transform (QFT)",
    "Run circuits on IBM Quantum hardware (real qubits!)",
    "Visualize quantum states with Bloch sphere and histograms"
  ],

  theory: `
<h3>Quantum Computing Fundamentals</h3>
<pre><code class="language-bash">pip install qiskit qiskit-aer qiskit-ibm-runtime
pip install pylatexenc matplotlib
</code></pre>

<pre><code class="language-python">from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister, transpile
from qiskit_aer import AerSimulator
from qiskit.visualization import plot_histogram, plot_bloch_multivector
from qiskit.quantum_info import Statevector
import numpy as np

# ── Qubit Basics ──────────────────────────────────────────────
qc = QuantumCircuit(1, 1)         # 1 qubit, 1 classical bit
qc.h(0)                           # Hadamard: |0⟩ → (|0⟩ + |1⟩)/√2  (superposition!)
qc.measure(0, 0)
print(qc.draw(output="text"))

sim = AerSimulator()
result = sim.run(transpile(qc, sim), shots=1024).result()
print(plot_histogram(result.get_counts()))  # ~512 zeros, ~512 ones

# State vector (before measurement)
qc2 = QuantumCircuit(1)
qc2.h(0)
sv = Statevector.from_instruction(qc2)
print(sv)  # [0.707+0j, 0.707+0j] — equal amplitudes
print(sv.probabilities())  # [0.5, 0.5]

# ── Bell State (Entanglement) ──────────────────────────────────
bell = QuantumCircuit(2, 2)
bell.h(0)            # Qubit 0 into superposition
bell.cx(0, 1)        # CNOT: entangle qubit 0 (control) and qubit 1 (target)
bell.measure([0,1], [0,1])
# Result: always 00 or 11 — never 01 or 10!
result = sim.run(transpile(bell, sim), shots=1024).result()
print(result.get_counts())  # {'00': ~512, '11': ~512}
</code></pre>

<h3>Grover's Search Algorithm</h3>
<pre><code class="language-python">def grovers_algorithm(n_qubits: int, target_state: int) -> QuantumCircuit:
    """
    Grover's search: Find target_state in unsorted database of 2^n_qubits items.
    Classical: O(N). Quantum: O(√N) — quadratic speedup!
    """
    N = 2 ** n_qubits
    optimal_iters = int(np.pi / 4 * np.sqrt(N))

    qc = QuantumCircuit(n_qubits)

    # 1. Initialize: uniform superposition over all states
    qc.h(range(n_qubits))

    for _ in range(optimal_iters):
        # 2. Oracle: flip phase of target state
        # For target=5 (101 in binary): X on qubits where bit is 0, CZ, X back
        target_bits = format(target_state, f'0{n_qubits}b')
        for i, bit in enumerate(reversed(target_bits)):
            if bit == '0': qc.x(i)

        # Multi-controlled Z gate
        qc.h(n_qubits - 1)
        qc.mcx(list(range(n_qubits-1)), n_qubits-1)
        qc.h(n_qubits - 1)

        for i, bit in enumerate(reversed(target_bits)):
            if bit == '0': qc.x(i)

        # 3. Diffusion operator (amplitude amplification)
        qc.h(range(n_qubits))
        qc.x(range(n_qubits))
        qc.h(n_qubits - 1)
        qc.mcx(list(range(n_qubits-1)), n_qubits-1)
        qc.h(n_qubits - 1)
        qc.x(range(n_qubits))
        qc.h(range(n_qubits))

    qc.measure_all()
    return qc

# Find target=5 in 8-qubit database (256 states)
grover_qc = grovers_algorithm(n_qubits=3, target_state=5)
result = sim.run(transpile(grover_qc, sim), shots=1024).result()
print(result.get_counts())  # '101' (binary for 5) should dominate!
</code></pre>

<h3>Quantum Fourier Transform</h3>
<pre><code class="language-python">def qft(qc: QuantumCircuit, n: int) -> QuantumCircuit:
    """Quantum Fourier Transform — key to Shor's and phase estimation."""
    for qubit in range(n):
        qc.h(qubit)
        for rotation_qubit in range(qubit + 1, n):
            k = rotation_qubit - qubit + 1
            qc.cp(2 * np.pi / (2 ** k), rotation_qubit, qubit)

    # Swap qubits for correct bit ordering
    for i in range(n // 2):
        qc.swap(i, n - i - 1)

    return qc

# Build QFT circuit
qft_qc = QuantumCircuit(4)
qft_qc.h(0)  # Prepare some input state
qft_qc = qft(qft_qc, 4)
qft_qc.measure_all()
print(qft_qc.draw(output="text"))
</code></pre>

<h3>Run on Real IBM Quantum Hardware</h3>
<pre><code class="language-python">from qiskit_ibm_runtime import QiskitRuntimeService, SamplerV2 as Sampler

# Register at https://quantum.ibm.com/ — free account!
service = QiskitRuntimeService(channel="ibm_quantum", token="YOUR_API_TOKEN")
service.save_account(channel="ibm_quantum", token="YOUR_API_TOKEN")

# Select least busy backend with >= 2 qubits
backend = service.least_busy(operational=True, simulator=False, min_num_qubits=2)
print(f"Running on: {backend.name}")

# Transpile for this specific hardware topology
bell_transpiled = transpile(bell, backend, optimization_level=3)

# Run
sampler = Sampler(mode=backend)
job = sampler.run([bell_transpiled], shots=1000)
result = job.result()
print(result[0].data.c.get_counts())
# Real hardware shows noise: you might get small counts of 01/10
</code></pre>
  `,

  project: {
    icon: "⚛️",
    num: 19,
    title: "Quantum Computing with Qiskit",
    requirements: [
      "Implement and simulate Bell state (entanglement demonstration)",
      "Implement Grover's algorithm for 3-qubit search",
      "Implement 4-qubit QFT",
      "Visualize: Bloch sphere, state vector, measurement histograms",
      "Run at least one circuit on real IBM Quantum hardware"
    ],
    deliverables: [
      "Jupyter notebook with all circuits, visualizations, results",
      "Grover's search verification: target state dominates histogram",
      "QFT circuit diagram",
      "Real hardware results (with comparison vs simulator)",
      "Notes: what noise effects did you observe on real hardware?"
    ],
    steps: [
      "pip install qiskit qiskit-aer qiskit-ibm-runtime",
      "Implement Bell state and verify entanglement",
      "Implement Grover's for 3 qubits, target=5",
      "Implement QFT for 4 qubits",
      "Plot: histogram, Bloch sphere, circuit diagram",
      "Create IBM Quantum account at quantum.ibm.com",
      "Run Bell state on real hardware",
      "Compare simulator vs hardware results"
    ]
  },

  resources: [
    { title: "IBM Quantum Learning", url: "https://learning.quantum.ibm.com/", type: "official" },
    { title: "Qiskit Documentation", url: "https://qiskit.org/documentation/", type: "official" },
    { title: "Qiskit Textbook (Free)", url: "https://qiskit.org/learn/", type: "article" },
    { title: "Grover's Algorithm Explained", url: "https://learning.quantum.ibm.com/tutorial/grovers-algorithm", type: "official" },
    { title: "IBM Quantum Network", url: "https://quantum.ibm.com/", type: "tool" },
    { title: "Quantum Computing: An Applied Approach", url: "https://link.springer.com/book/10.1007/978-3-030-23922-0", type: "book" }
  ],

  exercises: [
    {
      title: "Deutsch-Jozsa Algorithm",
      description: "Implement the Deutsch-Jozsa algorithm: determine if a function f:{0,1}^n → {0,1} is constant or balanced using just ONE quantum query (vs 2^(n-1)+1 classical queries). Test with n=3 for both constant and balanced functions.",
      hint: "Oracle for constant f: do nothing (or flip all). Oracle for balanced: apply CX targeting ancilla qubit on half the input states."
    },
    {
      title: "Quantum Error Mitigation",
      description: "Run your Bell state circuit 5 times on real hardware. Apply Zero-Noise Extrapolation (ZNE) to mitigate errors: artificially scale circuit noise by 1x, 2x, 3x and extrapolate to 0 noise. Compare mitigated vs raw results.",
      hint: "from qiskit_ibm_runtime import EstimatorOptions. Set resilience_level=1 for readout error mitigation, or implement manual ZNE."
    }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Variational Quantum Eigensolver (VQE) for H2 molecule
from qiskit.circuit.library import TwoLocal
from qiskit_algorithms import VQE, NumPyMinimumEigensolver
from qiskit_algorithms.optimizers import SLSQP
from qiskit.primitives import Estimator
from qiskit_nature.second_q.drivers import PySCFDriver
from qiskit_nature.second_q.mappers import JordanWignerMapper

# Define H2 molecule
driver = PySCFDriver(atom="H .0 .0 .0; H .0 .0 0.735", basis="sto3g")
problem = driver.run()

# Map fermions to qubits
mapper = JordanWignerMapper()
qubit_op = mapper.map(problem.hamiltonian.second_q_op())

# Ansatz circuit
n_qubits = qubit_op.num_qubits
ansatz = TwoLocal(n_qubits, rotation_blocks=["ry","rz"], entanglement_blocks="cx",
                  reps=2, entanglement="full")

# Run VQE
vqe = VQE(estimator=Estimator(), ansatz=ansatz, optimizer=SLSQP(maxiter=300))
result = vqe.compute_minimum_eigenvalue(qubit_op)
print(f"VQE ground state energy: {result.eigenvalue:.6f} Hartree")

# Classical reference
exact = NumPyMinimumEigensolver().compute_minimum_eigenvalue(qubit_op)
print(f"Exact ground state energy: {exact.eigenvalue:.6f} Hartree")
print(f"Error: {abs(result.eigenvalue - exact.eigenvalue)*1000:.2f} mHartree")
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — VQE:</strong>
  <ol>
    <li>VQE is a hybrid quantum-classical algorithm. Identify which part runs on quantum hardware and which runs classically.</li>
    <li>What is the Jordan-Wigner transform doing? Why can't we directly put fermion operators on qubits?</li>
    <li>The ansatz has rotation_blocks=['ry','rz'] — why 2 rotation types? What's the role of expressibility?</li>
    <li>Why is VQE called a "variational" algorithm? What is being minimized? (Variational principle)</li>
  </ol>
</div>
  `,

  quiz: [{
    question: "Why does Grover's algorithm provide only a quadratic speedup (O(√N)) instead of exponential?",
    options: [
      "Quantum computers are limited by error rates",
      "Grover's is proven optimal — quantum mechanics fundamentally limits unstructured search to O(√N) regardless of algorithm. Unlike algorithms exploiting structure (Shor's), unstructured search has a quantum lower bound of Ω(√N).",
      "The algorithm requires measuring mid-circuit, causing decoherence",
      "Quantum entanglement can't persist long enough for more iterations"
    ],
    answer: 1,
    explanation: "Bennett, Bernstein, Brassard, and Vazirani (1997) proved Ω(√N) is the quantum lower bound for unstructured search. Quantum parallelism doesn't allow reading all states simultaneously — measurement collapses superposition to one state. Grover's amplifies the target state's amplitude geometrically, giving √N speedup. This is fundamental — no future improvement will do better for unstructured search."
  }]
};
