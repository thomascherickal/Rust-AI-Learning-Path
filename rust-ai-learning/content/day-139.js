// ═══════════════════════════════════════════════════════════════
// DAY 139 — PROJECT 54: Self-Healing SecOps Agent Loop — Part 1
// Phase 12, Week 28 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 139, phase: 12, week: 28,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 54: Self-Healing SecOps Agent Loop — Part 1: eBPF Monitoring & Log Scanners",
  shortTitle: "Rust eBPF Monitor",
  description: "Begin Capstone 2: Construct a Rust daemon using eBPF or Falco log parsing to monitor container system calls and detect privilege escalation in real-time.",
  topics: ["ebpf-monitoring", "falco-rules", "log-parsing", "anomaly-detection"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["rust", "security"],

  objectives: [
    "Explain how extended Berkeley Packet Filters (eBPF) enable safe kernel-level monitoring without modifying source code",
    "Develop a Rust security daemon that monitors container events and system calls",
    "Parse and extract security violations from live Falco json logs",
    "Identify privilege escalation attempts (e.g. unexpected root transitions or container escapes)",
    "Implement high-performance stream parsers in Rust to process system logs with zero-copy decoding"
  ],

  theory: `<h3>eBPF: Safe Kernel-Level Observability</h3>
<p>Extended Berkeley Packet Filter (eBPF) is a revolutionary technology that allows running sandboxed programs inside the Linux kernel without changing kernel source code or loading kernel modules. In security engineering (SecOps), eBPF is used to monitor system calls (like <code>execve</code>, <code>openat</code>, or <code>clone</code>) with minimal CPU overhead, providing deep visibility into what processes are running inside containers.</p>

<h3>Rust for System Security Daemons</h3>
<p>Rust is the preferred language to build security daemons due to its zero-cost abstractions, memory safety (preventing vulnerability exploits in the daemon itself), and excellent low-level integration with the Linux kernel APIs. Libbpf bindings in Rust (like <code>aya</code> or <code>libbpf-rs</code>) allow writing both kernel-space eBPF programs and user-space collectors in Rust.</p>`,

  project: {
    icon: "🛡️",
    num: 54,
    title: "Self-Healing SecOps Agent: Event Monitoring Daemon",
    requirements: [
      "A Rust daemon that connects to a live Falco log stream or queries kernel events",
      "Monitor system logs to detect: (1) root privilege escalations, (2) unauthorized file reads inside `/etc/`, and (3) unexpected shells spawned inside running containers",
      "Implement a zero-copy JSON log parser using `serde_json` to extract event metadata",
      "Publish detected security alerts to a buffered channel for downstream remediation",
      "Optimize log parsing throughput and handle file-io edge cases safely"
    ],
    deliverables: [
      "Rust source code (`main.rs`, `parser.rs`) for the security monitoring daemon",
      "Falco rule configuration file (`rules.yaml`) specifying custom triggers for container exploits",
      "Terminal recording showing the daemon logging alert triggers when a privilege exploit is executed"
    ],
    steps: [
      "Create project folder, run `cargo new secops_monitor` and add dependencies to `Cargo.toml`: `serde`, `serde_json`, `tokio`, `futures`",
      "Write `parser.rs`: define structures for Falco log outputs containing process name, container ID, user, and alert priority",
      "Write the log listener: read from a JSON log file or listen on a Unix socket where Falco writes its outputs",
      "Use `serde_json::from_slice` to parse incoming bytes with zero allocation",
      "Implement the detection logic: if the alert indicates shell execution or privilege escalation, package the event into an `Alert` object and push it to a channel",
      "Start Falco in a local container, run a test exploit (e.g. spawn a bash shell in a test pod), and verify the Rust daemon captures and prints the alert"
    ]
  },

  exercises: [
    {
      title: "Write Custom Falco Rule",
      description: "Add a custom Falco rule that alerts when a process writes to any system binaries folder (e.g. `/bin/` or `/usr/bin/`) and test it.",
      hint: "Use the `open_write` macro combined with the target directory paths in the rule condition."
    }
  ],

  resources: [
    { title: "Aya: eBPF in Rust Guide", url: "https://aya-rs.dev/book/", type: "official" },
    { title: "Falco Rules Schema Reference", url: "https://falco.org/docs/rules/", type: "official" }
  ],

  quiz: [
    {
      question: "Why is eBPF preferred over traditional kernel modules for running real-time container security checks?",
      options: [
        "eBPF programs are compiled into Python files",
        "eBPF programs are verified by the kernel before execution, guaranteeing they cannot crash the host OS, hang in infinite loops, or compromise memory",
        "eBPF bypasses all container isolation checks",
        "eBPF does not require root permissions to load"
      ],
      answer: 1,
      explanation: "Kernel modules can crash the OS if they contain bugs. eBPF programs pass through a strict kernel verifier that ensures safety (e.g., checking bounds, ensuring no infinite loops, and validating memory accesses) before they are allowed to run, protecting system stability."
    }
  ]
};
