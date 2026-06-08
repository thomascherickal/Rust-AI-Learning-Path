export default {
  day: 50, date: "2026-08-14", phase: 3, week: 10, weekday: "Friday",
  type: "lesson", title: "Rust Quantum: roqoqo & OpenQASM",
  shortTitle: "Rust + Quantum", difficulty: "expert",
  estimatedTime: "3 hours", techPills: ["rust"],
  topics: ["roqoqo", "openqasm", "quantum-rust", "circuit-generation", "noise-models", "qoqo"],
  description: "Explore quantum computing with Rust using roqoqo — HQS Quantum Simulator's Rust quantum circuit framework.",
  objectives: [
    "Build quantum circuits programmatically in Rust",
    "Understand OpenQASM 3.0 — the quantum assembly language",
    "Use roqoqo for circuit optimization and backend dispatch",
    "Simulate quantum circuits with noise models in Rust",
    "Interface with real quantum hardware backends via Rust",
    "Generate circuits algorithmically with Rust's type safety"
  ],
  theory: `
<h3>Quantum Computing in Rust with roqoqo</h3>
<pre><code class="language-toml">[dependencies]
roqoqo = "1.15"
roqoqo-test = "1.15"
qoqo_calculator = "1.2"
serde = { version = "1", features = ["derive"] }
</code></pre>

<pre><code class="language-rust">use roqoqo::{Circuit, operations::*};

fn build_bell_circuit() -> Circuit {
    let mut circuit = Circuit::new();
    circuit.add_operation(Hadamard::new(0));          // H on qubit 0
    circuit.add_operation(CNOT::new(0, 1));            // CNOT(ctrl=0, tgt=1)
    circuit.add_operation(MeasureQubit::new(0, "c0".to_string(), 0));
    circuit.add_operation(MeasureQubit::new(1, "c1".to_string(), 1));
    circuit
}

fn build_grovers_oracle(n_qubits: usize, target: usize) -> Circuit {
    let mut oracle = Circuit::new();
    let bits = format!("{:0>width$b}", target, width = n_qubits);

    // Flip qubits where target bit is 0
    for (i, bit) in bits.chars().rev().enumerate() {
        if bit == '0' { oracle.add_operation(PauliX::new(i)); }
    }

    // Multi-controlled Z (simplified for 3 qubits)
    oracle.add_operation(Hadamard::new(n_qubits - 1));
    oracle.add_operation(Toffoli::new(0, 1, 2));
    oracle.add_operation(Hadamard::new(n_qubits - 1));

    for (i, bit) in bits.chars().rev().enumerate() {
        if bit == '0' { oracle.add_operation(PauliX::new(i)); }
    }
    oracle
}

fn grovers_full(n_qubits: usize, target: usize) -> Circuit {
    let n = (n_qubits as f64).exp2() as usize;
    let iters = ((std::f64::consts::PI / 4.0) * (n as f64).sqrt()) as usize;

    let mut circuit = Circuit::new();

    // Initialize
    for i in 0..n_qubits { circuit.add_operation(Hadamard::new(i)); }

    for _ in 0..iters {
        // Oracle
        let oracle = build_grovers_oracle(n_qubits, target);
        circuit = circuit + oracle;

        // Diffusion
        for i in 0..n_qubits { circuit.add_operation(Hadamard::new(i)); }
        for i in 0..n_qubits { circuit.add_operation(PauliX::new(i)); }
        circuit.add_operation(Hadamard::new(n_qubits - 1));
        circuit.add_operation(Toffoli::new(0, 1, 2));
        circuit.add_operation(Hadamard::new(n_qubits - 1));
        for i in 0..n_qubits { circuit.add_operation(PauliX::new(i)); }
        for i in 0..n_qubits { circuit.add_operation(Hadamard::new(i)); }
    }

    for i in 0..n_qubits {
        circuit.add_operation(MeasureQubit::new(i, format!("c{i}"), i));
    }
    circuit
}

fn main() {
    let bell = build_bell_circuit();
    println!("Bell circuit operations: {}", bell.count_operations());

    let grover = grovers_full(3, 5);
    println!("Grover circuit operations: {}", grover.count_operations());

    // Export to OpenQASM 3.0
    // (requires roqoqo-qasm backend)
}
</code></pre>

<h3>OpenQASM 3.0 — Quantum Assembly</h3>
<pre><code class="language-qasm">// OpenQASM 3.0 — Bell State
OPENQASM 3.0;
include "stdgates.inc";

qubit[2] q;
bit[2] c;

h q[0];          // Hadamard
cx q[0], q[1];   // CNOT
measure q -> c;

// Conditional operations (dynamic circuits)
if (c[0] == 1) {
    x q[1];  // Correction based on measurement
}
</code></pre>
  `,
  resources: [
    { title: "roqoqo Documentation", url: "https://hqsquantumsimulations.github.io/roqoqo/", type: "official" },
    { title: "OpenQASM 3.0 Specification", url: "https://openqasm.com/", type: "official" },
    { title: "HQS Quantum Simulators", url: "https://quantumsimulations.de/", type: "official" },
    { title: "Quantum Rust Ecosystem (arewelearningyet)", url: "https://www.arewelearningyet.com/quantum/", type: "article" }
  ],
  exercises: [
    { title: "Circuit Optimization in Rust", description: "Write a Rust function that optimizes a quantum circuit by: (1) cancelling adjacent inverse gates (H H = I, X X = I), (2) commuting single-qubit gates past CNOTs when possible, (3) reporting gate count before/after. Test on a 10-qubit Grover circuit.", hint: "Use roqoqo's circuit iterator. Check pairs of adjacent operations. Build a new optimized circuit." },
    { title: "Quantum Circuit Code Generator", description: "Write a Rust CLI tool that generates Grover's or QFT circuits for arbitrary n_qubits and outputs either: roqoqo Rust code, OpenQASM 3.0, or JSON. Use clap for the CLI interface.", hint: "cargo add clap --features derive. enum OutputFormat { Rust, QASM, JSON }. Match on format and serialize." }
  ],
  aiCode: `
<pre><code class="language-rust">// AI-generated: Parametric quantum circuit for VQC in Rust
use roqoqo::{Circuit, operations::*, OperateOnQubits};
use qoqo_calculator::CalculatorFloat;

fn variational_circuit(n_qubits: usize, params: &[f64]) -> Circuit {
    let mut circuit = Circuit::new();
    let params_per_qubit = 3;

    // Data encoding
    for i in 0..n_qubits {
        circuit.add_operation(RotateX::new(i, CalculatorFloat::from(params[i])));
    }

    // Variational layers
    let n_layers = params.len() / (n_qubits * params_per_qubit);
    for layer in 0..n_layers {
        let offset = layer * n_qubits * params_per_qubit + n_qubits;
        for i in 0..n_qubits {
            let base = offset + i * params_per_qubit;
            circuit.add_operation(RotateX::new(i, CalculatorFloat::from(params[base])));
            circuit.add_operation(RotateY::new(i, CalculatorFloat::from(params[base+1])));
            circuit.add_operation(RotateZ::new(i, CalculatorFloat::from(params[base+2])));
        }
        for i in 0..n_qubits-1 {
            circuit.add_operation(CNOT::new(i, i+1));
        }
    }
    circuit
}
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis:</strong>
  <ol>
    <li>CalculatorFloat::from(params[i]) — why isn't it just f64? What does CalculatorFloat add?</li>
    <li>The data encoding uses params[0..n_qubits] — what range of angles are these? What preprocessing should be done on classical data?</li>
    <li>Rust guarantees type safety for quantum circuit construction — what errors does this prevent vs Python Qiskit?</li>
    <li>How would you implement gradient computation (parameter-shift rule) in Rust? What's the formula?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "What is the parameter-shift rule in quantum machine learning?",
    options: [
      "It shifts parameters to avoid local minima",
      "The gradient of a quantum expectation value can be computed exactly using two circuit evaluations: ∂⟨O⟩/∂θ = (1/2)[⟨O(θ + π/2)⟩ - ⟨O(θ - π/2)⟩]. No numerical finite differences needed!",
      "It adjusts learning rate based on quantum noise",
      "It shifts all parameters simultaneously for efficiency"
    ],
    answer: 1,
    explanation: "The parameter-shift rule is quantum computing's version of automatic differentiation. For gates of the form e^(-iθP/2) where P is a Pauli operator, the exact gradient is computable using two circuit evaluations with θ±π/2. This enables training VQCs with gradient descent on quantum hardware — no approximation needed. PennyLane implements this automatically when diff_method='parameter-shift'."
  }]
};
