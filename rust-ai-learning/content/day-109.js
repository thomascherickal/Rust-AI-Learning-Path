// ═══════════════════════════════════════════════════════════════
// DAY 109 — PROJECT 42: CLI Task Manager in Go
// Phase 11, Week 22 | Thursday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 109, phase: 11, week: 22,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 42: CLI Task Manager in Go",
  shortTitle: "Go CLI Task Manager",
  description: "Build a command-line task manager in Go that parses flags, performs file I/O, and serializes task data to JSON.",
  topics: ["cli-flags", "json-storage", "file-io", "struct-tagging", "error-handling"],
  estimatedTime: "4 hours",
  difficulty: "beginner",
  techPills: ["golang"],

  objectives: [
    "Use Go's standard `flag` library to parse command-line options and parameters",
    "Encode and decode nested structs to and from JSON formats using `encoding/json`",
    "Write and read data files safely on the filesystem using Go's `os` and `io` packages",
    "Apply struct tagging to control JSON key formatting (e.g., lowerCamelCase conversions)",
    "Handle system errors gracefully by writing informative feedback to stderr and returning exit status codes"
  ],

  theory: `<h3>Standard Flag Parsing in Go</h3>
<p>The standard <code>flag</code> package provides flag parsing. You define variables associated with specific command-line flags, call <code>flag.Parse()</code>, and read values using pointers:</p>
<pre><code class="language-go">cmd := flag.String("add", "", "Add a new task description")
flag.Parse()

if *cmd != "" {
    fmt.Printf("Adding task: %s\n", *cmd)
}
</code></pre>

<h3>JSON Serialization & Struct Tags</h3>
<p>Go leverages runtime struct tags to customize how values map during serialization. When marshaling structs to JSON via <code>encoding/json</code>, fields default to their literal names unless annotated with struct tags:</p>
<pre><code class="language-go">type Task struct {
    ID        int    `json:"id"`
    Title     string `json:"title"`
    Completed bool   `json:"completed"`
}
</code></pre>
<p>Note: Only exported fields (starting with a capital letter) can be serialized or deserialized by the `encoding/json` package.</p>

<h3>File I/O Conventions</h3>
<p>Reading files in Go commonly uses <code>os.ReadFile(filepath)</code> which reads an entire file into memory as a byte slice. For writing files, <code>os.WriteFile(filepath, data, permission)</code> writes a byte slice with defined UNIX file permissions (e.g., <code>0644</code> for user read/write, group/others read-only).</p>`,

  project: {
    icon: "📋",
    num: 42,
    title: "CLI Task Manager with JSON Storage",
    requirements: [
      "A Go CLI application supporting three commands: add, list, and complete",
      "All task state must be persisted as a JSON array inside a file named `tasks.json` in the active directory",
      "Each task struct must include: ID (int), Title (string), and Completed (bool)",
      "Strict error handling: notify users on file read/write issues and print to stderr if inputs are invalid"
    ],
    deliverables: [
      "Completed main.go file implementing CLI routing, flags, operations, and file storage logic",
      "Sample tasks.json file containing serialized task structures created by the app"
    ],
    steps: [
      "Create a new directory for the task manager and run `go mod init taskmanager`",
      "Define the `Task` struct with fields: ID, Title, Completed (include JSON struct tags)",
      "Use `flag.String` and `flag.Int` to declare parameters for CLI inputs (e.g., `-add`, `-complete`, `-list`)",
      "Write a utility function `loadTasks() ([]Task, error)` to read and parse `tasks.json`",
      "Write a utility function `saveTasks(tasks []Task) error` to encode and write back to the filesystem",
      "Implement the 'add' logic: read input string, instantiate Task with unique ID, append to slice, and save",
      "Implement the 'list' logic: output list of tasks displaying their IDs, descriptions, and checkmarks (e.g., [x] or [ ])",
      "Implement the 'complete' logic: search for target ID in slice, flip completed status to true, save changes, or return error if not found",
      "Test build binary locally: `go build -o taskmgr` and run verification cycles"
    ]
  },

  exercises: [
    {
      title: "Add a Delete Command",
      description: "Extend the flags and main routing logic to support a `-delete <id>` flag that deletes tasks from the JSON slice entirely.",
      hint: "Filter the tasks slice by keeping all tasks *except* the one matching the given ID, then write the updated slice back."
    }
  ],

  resources: [
    { title: "Go Command-line Flags Tutorial", url: "https://gobyexample.com/command-line-flags", type: "official" },
    { title: "JSON and Go Reference", url: "https://go.dev/blog/json", type: "official" },
    { title: "Go os package file utilities", url: "https://pkg.go.dev/os", type: "official" }
  ],

  quiz: [
    {
      question: "Why must struct fields start with an uppercase letter to be processed by `json.Marshal`?",
      options: [
        "Go compilers enforce uppercase letters for all struct fields",
        "Lowercase fields indicate pointer types, which cannot be marshaled",
        "Only exported fields (beginning with an uppercase letter) are accessible from external packages like `encoding/json`",
        "It is a style preference, not a hard language requirement"
      ],
      answer: 2,
      explanation: "Go package boundaries are strictly enforced. Lowercase identifiers are private to the package. Since the `encoding/json` package runs outside your main package, it cannot read unexported (lowercase) fields via reflection, so they are ignored during marshaling and unmarshaling."
    }
  ]
};
