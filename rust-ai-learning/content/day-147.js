// ═══════════════════════════════════════════════════════════════
// DAY 147 — PROJECT 56: Continuous ML Training & Shadow Serving Plane — Part 3
// Phase 12, Week 30 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 147, phase: 12, week: 30,
  weekday: "Tuesday",
  type: "project",
  title: "PROJECT 56: Continuous ML Training & Shadow Serving Plane — Part 3: Weights Validation",
  shortTitle: "Weights Validation",
  description: "Capstone 4 Final Stage: Develop a Rust validation service checking model weights for bias and speed benchmarks before pushing updates automatically via GitOps.",
  topics: ["weights-validation", "rust-performance-testing", "gitops-model-delivery", "e2e-deployment"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["rust", "python", "gitops", "ai"],

  objectives: [
    "Design automated validation gates to inspect newly trained model checkpoints before production deployment",
    "Implement binary weights header validation and hash verification in Rust",
    "Develop speed benchmark runs in Rust (asserting latency bounds on model inference)",
    "Automate GitOps workflows pushing validated model metadata configurations to Git repositories",
    "Orchestrate model rollouts using ArgoCD progressive delivery rules"
  ],

  theory: `<h3>Model Validation Gates</h3>
<p>Automating model retraining introduces a new risk: corrupt weights, overfitted epochs, or degraded performance could be deployed directly to production. To prevent this, we insert a **Validation Gate** after retraining. The validation service runs benchmarks on the new weights: checking files for corruption, evaluating performance against a static test set, and comparing latencies against the production baseline. Only weights that pass all checks are promoted to production.</p>

<h3>GitOps for Model Delivery</h3>
<p>In modern MLOps pipelines, models are treated as configurations. Promoting a model involves writing the validated model path or Git tag (e.g. <code>model_v147.bin</code>) into a configuration file inside your GitOps repository, triggering ArgoCD to reconcile and deploy the update.</p>`,

  project: {
    icon: "🏆",
    num: 56,
    title: "Shadow Serving Plane: Recommender / Retrainer Reconciler",
    requirements: [
      "Combine the Routing Gateway (Day 145) and Retraining Engine (Day 146) with a Rust validation service",
      "Write Rust validation code checking newly compiled weights: verify size bounds, run performance checks on a test dataset, and ensure average inference latency is below 10ms",
      "Write a Git pipeline script in Rust/Go that updates the deployment configurations with the new model path and commits changes",
      "Trigger ArgoCD application synchronization to deploy the validated model",
      "Verify the gateway transitions traffic to the new model without packet drops or routing crashes"
    ],
    deliverables: [
      "Validation service source code (`validate.rs`) implementing weight header checks and latency benchmarks",
      "GitOps update configurations and console logs demonstrating: Retraining complete -> Validation passed -> Git committed -> ArgoCD deployed"
    ],
    steps: [
      "In the Rust project, add dependencies: `sqlx`, `git2`, `tokio` to Cargo.toml",
      "Write weights parser in Rust: read the SavedModel/H5 file path, check size bounds, and inspect the binary signature",
      "Run the performance gate: load a validation test dataset, run 100 dummy inferences, and check that latency is under 10ms",
      "If the validation passes, update the `model_spec.json` config file with the new path",
      "Use Git libraries in Rust to commit and push: `git commit -m 'MLOps Auto-Promote: Model Retrained'`",
      "Execute curl calls to the ArgoCD API to sync the application namespace",
      "Send request loads to the Go reverse proxy, and verify that the shadow model updates and starts answering requests cleanly"
    ]
  },

  exercises: [
    {
      title: "Add Validation Rollback",
      description: "Extend your validation service: if the retrained model fails the latency or score thresholds, delete the new weights and send a slack or log alert detailing the metrics.",
      hint: "Clean up local temporary weights using standard filesystem utilities: `std::fs::remove_file`."
    }
  ],

  resources: [
    { title: "Continuous Delivery for Machine Learning (CD4ML)", url: "https://martinfowler.com/articles/cd4ml.html", type: "article" },
    { title: "ArgoCD Application Management APIs", url: "https://pkg.go.dev/github.com/argoproj/argo-cd/v2/pkg/apiclient", type: "official" }
  ],

  quiz: [
    {
      question: "Which of the following describes the role of a model validation gate in a continuous retraining pipeline?",
      options: [
        "It compiles python files into binaries automatically",
        "It acts as a quality gate, testing new weights for accuracy, bias, and inference speed before promotion to prevent deploying degraded models to production",
        "It registers the API endpoint on GCP routers",
        "It encrypts database transaction credentials"
      ],
      answer: 1,
      explanation: "A validation gate ensures that automatically retrained models meet performance standards (accuracy, bias, speed) before deployment, preventing regression bugs from reaching production users."
    }
  ]
};
