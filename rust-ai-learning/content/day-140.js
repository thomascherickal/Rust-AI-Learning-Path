// ═══════════════════════════════════════════════════════════════
// DAY 140 — PROJECT 54: Self-Healing SecOps Agent Loop — Part 2
// Phase 12, Week 28 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 140, phase: 12, week: 28,
  weekday: "Friday",
  type: "project",
  title: "PROJECT 54: Self-Healing SecOps Agent Loop — Part 2: Local SLM Patch Generator",
  shortTitle: "SLM Patch Generator",
  description: "Capstone 2 Continued: Deploy a local, quantized Gemma-3 model via llama.cpp, feeding security logs to generate automated fix suggestions and patch files.",
  topics: ["local-slm-inference", "llama-cpp", "prompt-engineering", "patch-synthesis"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["golang", "rust", "ai", "slm"],

  objectives: [
    "Run local SLM models (like Gemma-3) on developer machines using llama.cpp and Ollama engines",
    "Design robust prompt templates that instruct models to synthesize structured patch files",
    "Stream model tokens incrementally in Go/Rust pipelines to reduce latency",
    "Extract code patches and validate patch syntax before committing writes",
    "Integrate context timeouts to abort inference runs if models enter infinite generation loops"
  ],

  theory: `<h3>Local SLMs for Security Remediation</h3>
<p>Small Language Models (SLMs, typically 3B to 8B parameters, like Gemma-3) have advanced significantly. When quantized to 4-bit (using GGUF format), they run efficiently on consumer laptop CPUs and GPUs, enabling offline, privacy-first security automation. In a self-healing loop, we feed log descriptions of security violations (e.g. <code>User wrote to disallowed config file</code>) to the model and instruct it to generate the specific configurations or code patches required to fix the vulnerability.</p>

<h3>Structuring Output Patches</h3>
<p>To automate healing, we need predictable output formats. Instructing the model to return outputs in JSON schema or as unified diff patches allows the user-space daemon to parse, validate, and write changes to disk programmatically.</p>`,

  project: {
    icon: "⚡",
    num: 54,
    title: "Self-Healing SecOps Agent: Local SLM Integration",
    requirements: [
      "Deploy a local quantized Gemma-3 model via Ollama or llama.cpp",
      "Write a Go or Rust handler that receives security alerts from the monitor daemon (from Day 139)",
      "Construct a prompt template containing details of the alert (affected process, resource path, file status)",
      "Call the local model client and stream the synthesized fix patches (e.g. Kubernetes NetworkPolicies or Dockerfile modifications)",
      "Parse and isolate the patch blocks using markdown code block extractions"
    ],
    deliverables: [
      "Remediation agent source code (`patcher.go` or `patcher.rs`) containing client logic and prompt templates",
      "Structured system prompt file (`system_prompt.txt`) instructing the model on code patch generation constraints",
      "Inference console output displaying real-time streaming patch synthesis for a simulated config file breach"
    ],
    steps: [
      "Start a local model using Ollama: `ollama run gemma3` or download a GGUF binary and run `llama.cpp` server",
      "Verify the local model endpoint is accessible over HTTP on port 11434 or 8080",
      "In Go/Rust, write a client mapping to the model's completions API using structured JSON payloads",
      "Define the prompt template: specify that the model must only return the patch (e.g. enclosed within \`\`\`yaml ... \`\`\` blocks)",
      "Connect the alert channel from Day 139 to the model query handler",
      "Trigger a simulated alert, read the streaming model response, write the output block to a temp patch file, and test parsing"
    ]
  },

  exercises: [
    {
      title: "Add Validation Checks to Patch",
      description: "Extend your agent to validate the output YAML structure of the generated patch before writing it, returning an error if the model produced invalid syntax.",
      hint: "Use a standard YAML parser (like `gopkg.in/yaml.v3` in Go) to unmarshal the extracted patch."
    }
  ],

  resources: [
    { title: "llama.cpp Github Repository", url: "https://github.com/ggerganov/llama.cpp", type: "official" },
    { title: "Ollama API Reference Documentation", url: "https://github.com/ollama/ollama/blob/main/docs/api.md", type: "official" }
  ],

  quiz: [
    {
      question: "Which of the following describes the GGUF model format used in local SLM deployments?",
      options: [
        "A Python script containing model training weights",
        "A binary file format optimized for single-file model distribution and fast CPU/GPU inference loading in tools like llama.cpp",
        "An API protocol wrapper used to query OpenAI",
        "A Kubernetes pod deployment YAML format"
      ],
      answer: 1,
      explanation: "GGUF is a binary format designed to package all model weights and metadata into a single file. It supports memory mapping (mmap) for instant loads and is optimized for quantized execution in llama.cpp."
    }
  ]
};
