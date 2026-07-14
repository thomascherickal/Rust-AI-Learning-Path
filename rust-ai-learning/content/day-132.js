// ═══════════════════════════════════════════════════════════════
// DAY 132 — LLM Orchestration in Go: LangChainGo & Ollama Go API
// Phase 11, Week 27 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 132, phase: 11, week: 27,
  weekday: "Tuesday",
  type: "lesson",
  title: "LLM Orchestration in Go: LangChainGo & Ollama Go API",
  shortTitle: "LLM Orchestration in Go",
  description: "Integrate LLMs in Go: build prompt templates and chains via LangChainGo, and launch local LLM models locally via the Ollama Go client library.",
  topics: ["langchaingo", "ollama-go-client", "prompt-templates", "chains", "llm-agents"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["golang", "ai"],

  objectives: [
    "Differentiate dynamic orchestration patterns in Go compared to Python-centric stacks",
    "Configure local LLM generations using the Ollama Go client API",
    "Build prompt templates and format variables safely inside Go templates",
    "Implement sequential chains executing dependent LLM calls using LangChainGo",
    "Execute basic Tool Calling and structured LLM outputs using Go parameters"
  ],

  theory: `<h3>Go in the GenAI Ecosystem</h3>
<p>While Python dominates research, Go is increasingly chosen for production AI backend engineering. Go binaries are compiled, start instantly, consume minimal memory, and offer excellent concurrency. Stacks like **LangChainGo** port python patterns to Go, maintaining strict type safety.</p>

<h3>Ollama Go API</h3>
<p>Ollama lets you run LLMs locally (e.g. Llama-3, Qwen-2). The official Ollama Go library (<code>github.com/ollama/ollama/api</code>) provides a type-safe client wrapper for local models:</p>
<pre><code class="language-go">client, err := api.ClientFromEnvironment()
req := &api.ChatRequest{
    Model: "llama3",
    Messages: []api.ChatMessage{
        {Role: "user", Content: "Hello!"},
    },
}
err = client.Chat(ctx, req, func(resp api.ChatResponse) error {
    fmt.Print(resp.Message.Content) // Stream response
    return nil
})
</code></pre>

<h3>LangChainGo</h3>
<p>LangChainGo (<code>github.com/tmc/langchaingo</code>) exposes interfaces for LLM prompts, chains, memory, and document loaders. The framework provides unified abstractions across providers (OpenAI, Ollama, Anthropic, Cohere):</p>
<pre><code class="language-go">// Define prompt template
template := prompts.NewPromptTemplate(
    "Translate the following text to {{.language}}: {{.text}}",
    []string{"language", "text"},
)

// Generate model client
llm, err := openai.New()
</code></pre>`,

  exercises: [
    {
      title: "Local Prompt Template Chain",
      description: "Build a program using LangChainGo and Ollama. Instantiate a prompt template, generate formatted prompts with variables, run predictions against a local Llama model, and print outputs.",
      hint: "Use `ollama.New(ollama.WithModel(\"llama3\"))` to create the LangChainGo LLM instance."
    },
    {
      title: "Sequential Translator Chain",
      description: "Write a program that takes raw input: (1) Summarizes it, (2) Translates the summary to Spanish using two dependent LLM chain executions.",
      hint: "Create two prompt templates and feed the output string of the first chain as an input variable to the second."
    }
  ],

  resources: [
    { title: "LangChainGo GitHub Repository", url: "https://github.com/tmc/langchaingo", type: "official" },
    { title: "Ollama Go Client Guide", url: "https://github.com/ollama/ollama/tree/main/api", type: "official" }
  ],

  quiz: [
    {
      question: "Which advantage does LangChainGo provide when building production enterprise AI backends?",
      options: [
        "It translates Python code to Go automatically",
        "It provides a unified, type-safe API abstraction allowing developers to swap LLM providers (e.g. Ollama to OpenAI) with minimal code changes",
        "It speeds up GPU training loops",
        "It is required to run local models on CPU"
      ],
      answer: 1,
      explanation: "LangChainGo abstracts model clients, memory stores, and vector backends behind common interfaces, letting you swap LLM providers (like local Ollama to cloud-hosted OpenAI) by changing only client initialization code."
    }
  ]
};
