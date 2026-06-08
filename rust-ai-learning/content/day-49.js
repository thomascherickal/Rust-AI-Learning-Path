export default {
  day: 49, date: "2026-08-13", phase: 3, week: 10, weekday: "Thursday",
  type: "project", title: "PROJECT 20: Quantum Machine Learning with PennyLane",
  shortTitle: "Quantum ML (PennyLane)", difficulty: "expert",
  estimatedTime: "5 hours", techPills: ["python", "ai"],
  topics: ["pennylane", "qml", "vqc", "quantum-kernel", "quantum-nn", "hybrid-model"],
  description: "Build hybrid quantum-classical neural networks with PennyLane — train variational quantum circuits as differentiable ML models.",
  project: {
    icon: "🔬",
    num: 20,
    title: "Quantum Machine Learning with PennyLane",
    requirements: [
      "Variational Quantum Classifier (VQC) for binary classification",
      "Quantum kernel method for SVM",
      "Hybrid quantum-classical neural network with PyTorch",
      "Training with automatic differentiation (PennyLane + PyTorch)",
      "Comparison: VQC vs classical MLP on same dataset"
    ],
    deliverables: [
      "VQC classifier achieving >85% accuracy on Iris (binary)",
      "Quantum kernel SVM comparison vs RBF kernel",
      "Training convergence plot for VQC",
      "Hybrid model architecture diagram",
      "Analysis: when might VQC outperform classical models?"
    ],
    steps: [
      "pip install pennylane pennylane-lightning torch",
      "Implement VQC: data encoding + variational layers",
      "Train VQC with gradient descent (parameter-shift rule)",
      "Implement quantum kernel with pennylane",
      "Build hybrid model: classical CNN + quantum layer",
      "Compare VQC vs classical neural network on same data",
      "Plot training curves side by side",
      "Document: resource requirements and scaling challenges"
    ]
  },
  theory: `
<h3>Variational Quantum Classifier</h3>
<pre><code class="language-bash">pip install pennylane pennylane-lightning
</code></pre>
<pre><code class="language-python">import pennylane as qml
from pennylane import numpy as np
import torch, torch.nn as nn
from sklearn.datasets import load_iris
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split

# ── DEVICE ────────────────────────────────────────────────────
dev = qml.device("lightning.qubit", wires=4)  # lightning.qubit is faster!

# ── QUANTUM CIRCUIT ────────────────────────────────────────────
@qml.qnode(dev, interface="torch", diff_method="parameter-shift")
def vqc(inputs, weights):
    """
    Variational Quantum Circuit:
    1. Encode classical data as qubit rotation angles
    2. Apply trainable rotations (variational layers)
    3. Measure expectation value
    """
    # Data encoding: angle embedding
    qml.AngleEmbedding(inputs, wires=range(4), rotation="X")

    # Variational layers (trainable)
    n_layers = weights.shape[0]
    for layer in range(n_layers):
        for i in range(4):
            qml.RY(weights[layer, i, 0], wires=i)
            qml.RZ(weights[layer, i, 1], wires=i)
        # Entanglement
        for i in range(3):
            qml.CNOT(wires=[i, i+1])
        qml.CNOT(wires=[3, 0])  # Circular entanglement

    # Measure: expectation of Pauli-Z on qubit 0
    return qml.expval(qml.PauliZ(0))  # Returns value in [-1, 1]

# ── HYBRID MODEL ───────────────────────────────────────────────
class QuantumClassifier(nn.Module):
    def __init__(self, n_qubits=4, n_layers=3):
        super().__init__()
        # Classical preprocessing
        self.classical_layer = nn.Linear(4, 4)

        # Quantum weights: [n_layers, n_qubits, n_rotations]
        weight_shapes = {"weights": (n_layers, n_qubits, 2)}
        self.qlayer = qml.qnn.TorchLayer(vqc, weight_shapes)

        # Classical postprocessing
        self.output = nn.Linear(1, 2)  # Binary classification

    def forward(self, x):
        x = torch.tanh(self.classical_layer(x))  # Preprocess to [-1, 1]
        x = self.qlayer(x)                         # Quantum layer
        x = x.unsqueeze(1)                         # [batch] → [batch, 1]
        return self.output(x)                      # [batch, 2]

# ── TRAINING ──────────────────────────────────────────────────
iris = load_iris()
X = iris.data[iris.target != 2]  # Binary: classes 0 and 1
y = iris.target[iris.target != 2]

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)
X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.3, random_state=42)

model = QuantumClassifier(n_qubits=4, n_layers=3)
optimizer = torch.optim.Adam(model.parameters(), lr=0.01)
criterion = nn.CrossEntropyLoss()

X_train_t = torch.FloatTensor(X_train)
y_train_t  = torch.LongTensor(y_train)

for epoch in range(100):
    optimizer.zero_grad()
    outputs = model(X_train_t)
    loss = criterion(outputs, y_train_t)
    loss.backward()
    optimizer.step()
    if epoch % 20 == 0:
        acc = (outputs.argmax(1) == y_train_t).float().mean()
        print(f"Epoch {epoch}: loss={loss.item():.4f}, acc={acc:.4f}")
</code></pre>
  `,
  resources: [
    { title: "PennyLane Documentation", url: "https://docs.pennylane.ai/", type: "official" },
    { title: "PennyLane QML Demos", url: "https://pennylane.ai/qml/demonstrations/", type: "official" },
    { title: "Quantum Machine Learning Survey", url: "https://arxiv.org/abs/2108.01797", type: "article" },
    { title: "TensorFlow Quantum", url: "https://www.tensorflow.org/quantum", type: "official" },
    { title: "qiskit-machine-learning", url: "https://qiskit-community.github.io/qiskit-machine-learning/", type: "official" }
  ],
  exercises: [
    { title: "Quantum Kernel SVM", description: "Implement a quantum kernel for SVM: compute kernel matrix K[i,j] = |⟨φ(x_i)|φ(x_j)⟩|² using the fidelity kernel. Train sklearn SVM with this kernel. Compare with RBF kernel SVM on the Iris dataset.", hint: "from pennylane import kernels; kernel_matrix = qml.kernels.kernel_matrix(X_train, X_test, kernel_fn)" },
    { title: "Barren Plateau Analysis", description: "Demonstrate the barren plateau problem: train a VQC with 2, 4, 6, 8, 10 qubits. For each width, record the average gradient magnitude at initialization. Show that gradients vanish exponentially with qubit count.", hint: "Compute: grad = torch.autograd.grad(loss, model.qlayer.weights). Mean absolute gradient vs n_qubits." }
  ],
  aiCode: `
<pre><code class="language-python"># AI-generated: Quantum Transfer Learning
import pennylane as qml
import torch.nn as nn

# Freeze a pretrained classical network, replace final layer with VQC
class QuantumTransferModel(nn.Module):
    def __init__(self, classical_backbone, n_qubits=4, n_layers=2):
        super().__init__()

        # Freeze pretrained backbone
        self.backbone = classical_backbone
        for param in self.backbone.parameters():
            param.requires_grad = False

        # Adapter: reduce classical features to n_qubits
        self.adapter = nn.Linear(classical_backbone.fc.in_features, n_qubits)

        dev = qml.device("default.qubit", wires=n_qubits)

        @qml.qnode(dev, interface="torch")
        def circuit(inputs, weights):
            qml.AngleEmbedding(inputs, wires=range(n_qubits))
            qml.StronglyEntanglingLayers(weights, wires=range(n_qubits))
            return [qml.expval(qml.PauliZ(i)) for i in range(n_qubits)]

        self.qlayer = qml.qnn.TorchLayer(
            circuit, {"weights": (n_layers, n_qubits, 3)}
        )

    def forward(self, x):
        # Extract features (no grad through backbone)
        with torch.no_grad():
            features = self.backbone.avgpool(self.backbone.layer4(
                self.backbone.layer3(self.backbone.layer2(
                    self.backbone.layer1(self.backbone.maxpool(
                        self.backbone.relu(self.backbone.bn1(
                            self.backbone.conv1(x)))))))))
        features = features.flatten(1)
        adapted = torch.tanh(self.adapter(features))  # Scale to [-π, π]
        return self.qlayer(adapted)
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Quantum Transfer Learning:</strong>
  <ol>
    <li>The classical backbone is frozen — only the quantum layer trains. What is the benefit of this approach?</li>
    <li>The adapter projects features to n_qubits dims then applies tanh — why tanh specifically here?</li>
    <li>StronglyEntanglingLayers has 3 parameters per qubit per layer — what rotations do they correspond to?</li>
    <li>Does quantum transfer learning have any PROVEN advantage over classical transfer learning? What does current research suggest?</li>
  </ol>
</div>
  `,
  quiz: [{
    question: "What is the 'barren plateau' problem in Variational Quantum Circuits?",
    options: [
      "VQCs can only run on flat quantum circuits",
      "As circuit width (qubits) and depth (layers) increase, gradients of the cost function vanish exponentially — making training impossible. Random initialization causes all gradients to be ~0 for large circuits.",
      "Barren plateaus occur only on noisy quantum hardware",
      "The optimizer gets stuck in a local minimum on the loss landscape"
    ],
    answer: 1,
    explanation: "For a VQC with n qubits and deep random layers, the gradient magnitude scales as O(2^-n). With 20 qubits, gradients are ~10^-6 — indistinguishable from noise. This fundamentally limits trainable VQC depth. Mitigations: layer-by-layer training, parameter initialization near identity, correlating parameters, or problem-specific ansatz design."
  }]
};
