export default {
  day: 47, date: "2026-08-11", phase: 3, week: 10, weekday: "Tuesday",
  type: "lesson", title: "Quantum Gates, Circuits & Quantum Error Correction",
  shortTitle: "Quantum Gates & QEC", difficulty: "advanced",
  estimatedTime: "3.5 hours", techPills: ["python"],
  topics: ["quantum-gates", "pauli", "cnot", "toffoli", "qec", "surface-code", "stabilizers"],
  description: "Master all essential quantum gates and understand how quantum error correction protects qubits from decoherence.",
  objectives: [
    "Apply all single-qubit gates: H, X, Y, Z, S, T, Rx, Ry, Rz",
    "Understand multi-qubit gates: CNOT, CZ, SWAP, Toffoli",
    "Implement quantum teleportation protocol",
    "Understand decoherence and error types: bit-flip, phase-flip",
    "Build a 3-qubit bit-flip error correction code",
    "Learn about surface codes (the path to fault-tolerance)"
  ],
  theory: `
<h3>Complete Quantum Gate Reference</h3>
<pre><code class="language-python">from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector
import numpy as np

# ── Single-Qubit Gates ────────────────────────────────────────
qc = QuantumCircuit(1)
qc.x(0)    # Pauli-X (NOT gate): |0⟩↔|1⟩
qc.y(0)    # Pauli-Y: |0⟩→i|1⟩, |1⟩→-i|0⟩
qc.z(0)    # Pauli-Z (phase flip): |1⟩→-|1⟩
qc.h(0)    # Hadamard: |0⟩→|+⟩, |1⟩→|-⟩ (superposition)
qc.s(0)    # Phase gate: adds π/2 phase to |1⟩ (= T²)
qc.t(0)    # T gate: adds π/4 phase (= S^(1/2))
qc.rx(np.pi/4, 0)  # Rotation around X-axis by π/4
qc.ry(np.pi/3, 0)  # Rotation around Y-axis
qc.rz(np.pi/2, 0)  # Rotation around Z-axis (ZS gate)
qc.p(np.pi/4, 0)   # Phase gate: |1⟩→e^(iθ)|1⟩

# ── Two-Qubit Gates ───────────────────────────────────────────
qc = QuantumCircuit(2)
qc.cx(0, 1)    # CNOT: flip qubit 1 if qubit 0 is |1⟩
qc.cz(0, 1)    # Controlled-Z: phase flip if both |1⟩
qc.swap(0, 1)  # SWAP: exchange qubit states
qc.ecr(0, 1)   # Echoed cross-resonance (native IBM gate)

# ── Three-Qubit Gates ─────────────────────────────────────────
qc = QuantumCircuit(3)
qc.ccx(0, 1, 2)   # Toffoli (CCNOT): AND gate equivalent
qc.cswap(0, 1, 2) # Fredkin: swap 1,2 if 0 is |1⟩

# Gate matrices for understanding
import numpy as np
X = np.array([[0,1],[1,0]])      # Bit flip
Z = np.array([[1,0],[0,-1]])     # Phase flip
H = np.array([[1,1],[1,-1]])/np.sqrt(2)  # Hadamard
CNOT = np.array([[1,0,0,0],[0,1,0,0],[0,0,0,1],[0,0,1,0]])

print("H|0⟩ =", H @ np.array([1,0]))   # [0.707, 0.707]
print("H|1⟩ =", H @ np.array([0,1]))   # [0.707, -0.707]
print("X|0⟩ =", X @ np.array([1,0]))   # [0, 1] = |1⟩
</code></pre>

<h3>Quantum Teleportation Protocol</h3>
<pre><code class="language-python">from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister

def quantum_teleportation() -> QuantumCircuit:
    """
    Teleport an arbitrary qubit state from Alice to Bob.
    Requires: 1 shared entangled pair + 2 classical bits.
    """
    # Registers
    alice_qubit = QuantumRegister(1, "alice_msg")  # State to teleport
    entangled   = QuantumRegister(2, "entangled")  # Shared Bell pair
    alice_bits  = ClassicalRegister(2, "alice_classical")
    bob_qubit   = ClassicalRegister(1, "bob_result")

    qc = QuantumCircuit(alice_qubit, entangled, alice_bits, bob_qubit)

    # --- PREPARATION ---
    # Prepare Alice's message qubit (arbitrary state)
    qc.h(alice_qubit[0])
    qc.t(alice_qubit[0])   # Message state: T·H|0⟩

    qc.barrier()

    # Create Bell pair between Alice's and Bob's entangled qubits
    qc.h(entangled[0])
    qc.cx(entangled[0], entangled[1])

    qc.barrier()

    # --- ALICE'S OPERATIONS ---
    qc.cx(alice_qubit[0], entangled[0])  # Entangle message with her half
    qc.h(alice_qubit[0])                  # H on message

    # Alice measures
    qc.measure(alice_qubit[0], alice_bits[0])
    qc.measure(entangled[0], alice_bits[1])

    qc.barrier()

    # --- BOB'S CORRECTIONS (based on Alice's classical bits) ---
    with qc.if_test((alice_bits[1], 1)):
        qc.x(entangled[1])  # Bit correction
    with qc.if_test((alice_bits[0], 1)):
        qc.z(entangled[1])  # Phase correction

    qc.measure(entangled[1], bob_qubit[0])
    return qc

teleport_qc = quantum_teleportation()
print(teleport_qc.draw(output="text"))
</code></pre>

<h3>3-Qubit Bit Flip Error Correction</h3>
<pre><code class="language-python">def bit_flip_code(noise_prob: float = 0.1) -> dict:
    """Encode logical |0⟩ or |1⟩ in 3 qubits and correct bit-flip errors."""
    from qiskit_aer.noise import NoiseModel, depolarizing_error

    # Noise model: 10% chance of bit flip on each qubit
    noise_model = NoiseModel()
    error = depolarizing_error(noise_prob, 1)
    noise_model.add_all_qubit_quantum_error(error, ['x', 'cx', 'h'])

    qc = QuantumCircuit(3, 3)

    # Encoding: |0⟩_L = |000⟩, |1⟩_L = |111⟩
    # Start with |1⟩ (logical 1)
    qc.x(0)  # Prepare |1⟩
    qc.cx(0, 1)  # |100⟩ → |110⟩
    qc.cx(0, 2)  # |110⟩ → |111⟩  = |1⟩_L

    qc.barrier()

    # Syndrome measurement (which qubit flipped?)
    # Compare qubit pairs: if they disagree, one flipped
    # Ancilla-based approach (simplified)
    qc.measure_all()  # Simplified: just measure

    sim = AerSimulator(noise_model=noise_model)
    result = sim.run(transpile(qc, sim), shots=1000).result()
    counts = result.get_counts()

    # Majority voting correction
    corrected = 0
    for state, cnt in counts.items():
        # Majority vote: if 2 or more qubits are 1, logical result is 1
        if state.count('1') >= 2:
            corrected += cnt

    return {"corrected_1_rate": corrected / 1000, "raw_counts": counts}

print(bit_flip_code(noise_prob=0.1))
# corrected_1_rate should be close to 1.0 — error correction works!
</code></pre>
  `,
  resources: [
    { title: "Quantum Gates Reference", url: "https://qiskit.org/documentation/apidoc/circuit_library.html", type: "official" },
    { title: "IBM Quantum Error Correction Tutorial", url: "https://learning.quantum.ibm.com/course/foundations-of-quantum-error-correction", type: "official" },
    { title: "Nielsen & Chuang — QCQI (The Bible)", url: "https://www.cambridge.org/9781107002173", type: "book" },
    { title: "Surface Code Introduction", url: "https://arxiv.org/abs/1208.0928", type: "article" },
    { title: "Quantum Teleportation Explained", url: "https://learning.quantum.ibm.com/tutorial/explore-quantum-teleportation", type: "official" }
  ],
  exercises: [
    { title: "Implement Phase-Flip Code", description: "The 3-qubit bit-flip code corrects X errors. Implement the 3-qubit phase-flip code that corrects Z errors (Hadamard-encoded version). Then implement the Shor code (9-qubit) that corrects BOTH bit and phase flips.", hint: "Phase-flip code encodes in X basis: |0⟩_L = |+++⟩, |1⟩_L = |---⟩. H gates before and after the bit-flip code give the phase-flip code." },
    { title: "Superdense Coding", description: "Implement superdense coding: Alice sends 2 classical bits of information using only 1 qubit by exploiting a pre-shared entangled pair. This is the inverse of teleportation. Demonstrate all 4 possible 2-bit messages.", hint: "To send 00: do nothing. 01: apply X. 10: apply Z. 11: apply ZX. Then Bob applies CNOT + H to decode." }
  ],
  aiCode: `
<pre><code class="language-python"># AI-generated: Quantum phase estimation
def quantum_phase_estimation(unitary_matrix, n_counting_qubits=4):
    """
    Estimate the eigenphase θ of unitary U where U|ψ⟩ = e^(2πiθ)|ψ⟩.
    Used as subroutine in: Shor's algorithm, HHL, quantum simulation.
    """
    from qiskit import QuantumCircuit
    from qiskit.circuit.library import QFT
    from qiskit.extensions import UnitaryGate
    n_state_qubits = int(np.log2(unitary_matrix.shape[0]))

    qpe = QuantumCircuit(n_counting_qubits + n_state_qubits, n_counting_qubits)

    # 1. Superposition over counting qubits
    qpe.h(range(n_counting_qubits))

    # 2. Prepare eigenstate (simplified: |1⟩ for T gate's eigenstate)
    qpe.x(n_counting_qubits)

    # 3. Controlled unitary applications: U^(2^j)
    U_gate = UnitaryGate(unitary_matrix, label="U")
    for j in range(n_counting_qubits):
        controlled_U = U_gate.control(1)
        for _ in range(2**j):
            qpe.append(controlled_U, [j, n_counting_qubits])

    # 4. Inverse QFT to extract phase
    qpe.append(QFT(n_counting_qubits, inverse=True), range(n_counting_qubits))
    qpe.measure(range(n_counting_qubits), range(n_counting_qubits))
    return qpe

# T gate has eigenphase 1/8 (T|1⟩ = e^(iπ/4)|1⟩ = e^(2πi·1/8)|1⟩)
T_matrix = np.array([[1, 0], [0, np.exp(1j * np.pi / 4)]])
qpe_circuit = quantum_phase_estimation(T_matrix, n_counting_qubits=4)
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — QPE:</strong>
  <ol>
    <li>QPE applies U^(2^j) — what is the computational cost of this? For j=10, that's 1024 U applications!</li>
    <li>Why is Inverse QFT applied at the end rather than forward QFT?</li>
    <li>QPE is the subroutine in Shor's algorithm for factoring. What does "eigenphase" correspond to in factoring?</li>
    <li>For n_counting_qubits=4: what is the phase resolution? What's the smallest phase difference detectable?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "Why is the Toffoli gate important for quantum computing theory?",
    options: [
      "It's the fastest quantum gate to implement",
      "The Toffoli gate is universal for classical reversible computing — any classical circuit can be implemented with Toffoli gates, proving quantum computers can simulate classical computers. Combined with H, it's universal for quantum computing.",
      "It creates entanglement more efficiently than CNOT",
      "It's the only gate that can be applied to 3 qubits"
    ],
    answer: 1,
    explanation: "The Toffoli gate (CCNOT) is a controlled-controlled-NOT. Because it implements AND + NOT reversibly, and any classical boolean function can be built from NAND gates, Toffoli enables any classical computation on a quantum computer. This proves quantum computers are at least as powerful as classical computers. Adding the Hadamard gate achieves universal quantum computation."
  }]
};
