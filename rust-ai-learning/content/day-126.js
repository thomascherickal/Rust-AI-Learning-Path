// ═══════════════════════════════════════════════════════════════
// DAY 126 — PROJECT 49: CLI App with Cobra and Viper
// Phase 11, Week 26 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 126, phase: 11, week: 26,
  weekday: "Monday",
  type: "project",
  title: "PROJECT 49: CLI App with Cobra and Viper",
  shortTitle: "Cobra & Viper CLI",
  description: "Build a production-grade command line interface using Cobra, managing configurations via Viper, reading configs from YAML files and environment variables.",
  topics: ["cobra-cli", "viper-config", "subcommands", "env-variables", "config-files"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["golang"],

  objectives: [
    "Design CLI tools featuring nested commands using the Cobra library",
    "Configure flag priorities (persistent flags, local flags, and default overrides)",
    "Load system configurations from YAML, JSON, or TOML files using Viper",
    "Enable environment variable overriding to support container configuration practices",
    "Bind Cobra command-line flags directly to Viper configuration variables"
  ],

  theory: `<h3>Cobra CLI Framework</h3>
<p>Cobra is the standard framework for building command-line applications in Go (used by projects like Kubernetes, Hugo, and GitHub CLI). Cobra organizes CLI structures around <strong>Commands</strong> (actions), <strong>Args</strong> (parameters), and <strong>Flags</strong> (modifiers). Commands represent subcommands (e.g., <code>git clone</code> is a subcommand of <code>git</code>):</p>
<pre><code class="language-go">var rootCmd = &cobra.Command{Use: "app"}
var versionCmd = &cobra.Command{
    Use:   "version",
    Short: "Print the version number",
    Run: func(cmd *cobra.Command, args []string) {
        fmt.Println("v1.0.0")
    },
}
rootCmd.AddCommand(versionCmd)
</code></pre>

<h3>Viper Configuration Management</h3>
<p>Viper handles project configurations. It parses configuration variables from different sources in a pre-defined priority order:</p>
<ol>
  <li>Explicit overrides via <code>viper.Set()</code></li>
  <li>Command line flags</li>
  <li>Environment variables</li>
  <li>Configuration files (YAML, JSON, TOML)</li>
  <li>Default values</li>
</ol>
<p>Viper automatically translates environment variable patterns (e.g., matching <code>DB_PORT</code> to config key <code>db.port</code> by using `viper.AutomaticEnv()` and `viper.SetEnvKeyReplacer(strings.NewReplacer(".", "_"))`).</p>`,

  project: {
    icon: "🐍",
    num: 49,
    title: "Cobra-Viper Configured CLI Tool",
    requirements: [
      "A Go CLI app named `configctl` implemented via Cobra",
      "Support subcommands: `config show` (print settings) and `config validate` (check configurations)",
      "Manage configurations using Viper, reading from a file named `config.yaml` if present",
      "Support environment variable overrides prefix matching: `CONFIGCTL_PORT`",
      "Bind CLI flags directly to configuration options (e.g., `-p` / `--port` overrides `port` setting)"
    ],
    deliverables: [
      "Completed CLI source structure: cmd/root.go, cmd/config.go, and main.go",
      "Sample config.yaml showing defaults, alongside execution logs verifying env overrides and command outputs"
    ],
    steps: [
      "Create project folder, run `go mod init configctl` and get dependencies: `go get github.com/spf13/cobra` and `go get github.com/spf13/viper`",
      "Initialize cobra project structure: create directories `cmd/` in the root",
      "In cmd/root.go, declare the `rootCmd` struct, bind flags, and configure `init()` loops",
      "Setup Viper config path loaders inside `init()`: `viper.SetConfigName(\"config\")` and `viper.AddConfigPath(\".\")`",
      "Write `AutomaticEnv` bindings and specify key prefix replacers",
      "Add a `config` command group: `configCmd = &cobra.Command{Use: \"config\"}`",
      "Define subcommands `showCmd` and `validateCmd` and add them to `configCmd`",
      "In `showCmd`'s Run function, print Viper configuration values to stdout",
      "Test execution: run `./configctl config show`, set an env var `CONFIGCTL_PORT=9090` and verify the values change dynamically"
    ]
  },

  exercises: [
    {
      title: "Write Config File on Command",
      description: "Add a subcommand `config init` that creates a default `config.yaml` file in the current directory if it does not already exist.",
      hint: "Use `viper.SafeWriteConfig()` to generate the file without overwriting existing files."
    }
  ],

  resources: [
    { title: "Cobra CLI GitHub Repository", url: "https://github.com/spf13/cobra", type: "official" },
    { title: "Viper Configuration Manager", url: "https://github.com/spf13/viper", type: "official" }
  ],

  quiz: [
    {
      question: "Which configuration source holds the highest priority in Viper's lookup order?",
      options: [
        "Default values set in code",
        "Explicit runtime overrides using `viper.Set()`",
        "Values read from configuration files (like YAML)",
        "Environment variables"
      ],
      answer: 1,
      explanation: "Viper prioritizes values explicitly modified in code via `viper.Set()`, followed by command-line flags, environment variables, configuration files, and finally fallback defaults."
    }
  ]
};
