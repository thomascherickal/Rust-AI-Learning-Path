// ═══════════════════════════════════════════════════════════════
// DAY 18 — HuggingFace Tokenizers: BPE, WordPiece & Rust-Powered Pipelines
// Phase 2, Week 4 | Tuesday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 18, phase: 2, week: 4,
  weekday: "Tuesday",
  type: "lesson",
  title: "HuggingFace Tokenizers: BPE, WordPiece & Rust-Powered Pipelines",
  shortTitle: "HF Tokenizers Deep Dive",
  description: "Master tokenization algorithms (BPE, WordPiece, SentencePiece), train custom tokenizers, and use the Rust-native HF Tokenizers library for 100x faster processing.",
  topics: ["tokenizers", "bpe", "wordpiece", "sentencepiece", "rust-tokenizers", "vocab-training"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["python", "rust"],

  objectives: [
    "Explain the difference between character, word, and subword tokenization strategies",
    "Train a custom BPE tokenizer on a domain-specific corpus using HuggingFace Tokenizers",
    "Load and apply pre-trained tokenizers with padding, truncation, and attention masks",
    "Use the tokenizers library from Rust via the tokenizers crate",
    "Examine token offsets and alignment for NER and span classification tasks",
    "Benchmark tokenizer throughput and compare fast vs slow tokenizers"
  ],

  theory: `<h3>Why Tokenization Matters</h3>
<p>Tokenization converts raw text into integer IDs that LLMs process. The choice of tokenization strategy determines vocabulary size, out-of-vocabulary handling, and multilingual capability. HuggingFace's <code>tokenizers</code> library is written in Rust — it's 100x faster than pure Python tokenizers.</p>

<table class="comparison-table">
  <tr><th>Algorithm</th><th>Strategy</th><th>Used In</th></tr>
  <tr><td>BPE</td><td>Merge frequent byte pairs iteratively</td><td>GPT-2, GPT-4, LLaMA</td></tr>
  <tr><td>WordPiece</td><td>Maximise LM probability of training data</td><td>BERT, DistilBERT</td></tr>
  <tr><td>SentencePiece</td><td>Unigram language model on raw text</td><td>T5, Gemma, Mistral</td></tr>
  <tr><td>Tiktoken</td><td>BPE with regex pre-tokeniser</td><td>GPT-4o, o3</td></tr>
</table>

<h3>Training a Custom BPE Tokenizer</h3>
<pre><code class="language-python">from tokenizers import Tokenizer, models, trainers, pre_tokenizers, decoders, processors

# 1. Initialise BPE model
tokenizer = Tokenizer(models.BPE(unk_token="[UNK]"))

# 2. Pre-tokeniser (split on whitespace + punctuation)
tokenizer.pre_tokenizer = pre_tokenizers.ByteLevel(add_prefix_space=False)

# 3. Trainer configuration
trainer = trainers.BpeTrainer(
    vocab_size=32_000,
    min_frequency=2,
    special_tokens=["[UNK]", "[CLS]", "[SEP]", "[PAD]", "[MASK]"],
    show_progress=True,
)

# 4. Train on corpus files
files = ["data/corpus.txt", "data/extra.txt"]
tokenizer.train(files, trainer)

# 5. Post-processor (add [CLS]/[SEP] like BERT)
tokenizer.post_processor = processors.TemplateProcessing(
    single="[CLS] $A [SEP]",
    pair="[CLS] $A [SEP] $B:1 [SEP]:1",
    special_tokens=[("[CLS]", tokenizer.token_to_id("[CLS]")),
                    ("[SEP]", tokenizer.token_to_id("[SEP]"))],
)

# 6. Decoder
tokenizer.decoder = decoders.ByteLevel()

# 7. Save
tokenizer.save("my_tokenizer.json")</code></pre>

<h3>Using Pre-Trained Tokenizers (Fast API)</h3>
<pre><code class="language-python">from transformers import AutoTokenizer

# Fast tokenizer (Rust-backed)
tok = AutoTokenizer.from_pretrained("bert-base-uncased")

# Basic encoding
enc = tok("Hello world! This is a test.", return_tensors="pt")
print(enc.input_ids)         # tensor([[101, 7592, 2088, 999, ...]])
print(enc.attention_mask)    # tensor([[1, 1, 1, ...]])

# Batch encoding with padding/truncation
batch = tok(
    ["Short sentence.", "This is a much longer sentence that needs truncation."],
    padding=True,           # Pad to longest in batch
    truncation=True,        # Truncate to max_length
    max_length=128,
    return_offsets_mapping=True,   # Token → char spans (for NER)
    return_tensors="pt",
)
print(batch.input_ids.shape)  # (2, 128)

# Decode back to text
tokens = tok.convert_ids_to_tokens(enc.input_ids[0].tolist())
print(tokens)   # ['[CLS]', 'hello', 'world', '!', ...]

# Throughput benchmark
import time
texts = ["Sample sentence number " + str(i) for i in range(10000)]
t0 = time.perf_counter()
_ = tok(texts, truncation=True, max_length=128)
print(f"Tokenized {len(texts):,} sequences in {time.perf_counter()-t0:.2f}s")</code></pre>

<div class="info-box tip">💡 <strong>Fast vs Slow Tokenizers:</strong> AutoTokenizer returns a FastTokenizer (Rust-backed) when available. Fast tokenizers support <code>return_offsets_mapping=True</code> for token-to-character alignment — essential for NER and QA span extraction.</div>`,

  resources: [
    { title: "HuggingFace Tokenizers Documentation", url: "https://huggingface.co/docs/tokenizers/index", type: "official" },
    { title: "HuggingFace Tokenizers Python Quickstart", url: "https://huggingface.co/docs/tokenizers/quicktour", type: "official" },
    { title: "tokenizers Rust Crate (crates.io)", url: "https://crates.io/crates/tokenizers", type: "official" },
    { title: "BPE Algorithm Explained \u2014 HF NLP Course", url: "https://huggingface.co/learn/nlp-course/chapter6/5", type: "tutorial" },
    { title: "Tiktoken (OpenAI BPE Tokenizer)", url: "https://github.com/openai/tiktoken", type: "tool" },
    { title: "SentencePiece (Google) GitHub", url: "https://github.com/google/sentencepiece", type: "github" },
    { title: "WordPiece Algorithm — HF NLP Course", url: "https://huggingface.co/learn/nlp-course/chapter6/6", type: "tutorial" },
    { title: "Neural Machine Translation of Rare Words with Subword Units (BPE Paper)", url: "https://arxiv.org/abs/1508.07909", type: "paper" },
    { title: "tokenizers Rust Crate Docs (docs.rs)", url: "https://docs.rs/tokenizers/latest/tokenizers/", type: "official" },
    { title: "HuggingFace NLP Course — Chapter 6 Intro", url: "https://huggingface.co/learn/nlp-course/chapter6/1", type: "tutorial" }
  ],

  exercises: [
    { title: "Train domain tokenizer", description: "Download the WikiText-2 dataset and train a BPE tokenizer with vocab_size=8000 on it. Encode the sentence 'The transformer architecture revolutionised natural language processing.' and print the token IDs and decoded tokens.", hint: "Use datasets.load_dataset('wikitext','wikitext-2-raw-v1') and write splits to temp files for the trainer." },
    { title: "Offset mapping for NER", description: "Tokenize 'Apple is headquartered in Cupertino, California.' with return_offsets_mapping=True. For each token print: token string, token_id, and character span (start, end).", hint: "Use zip(tokens, offsets) where offsets = encoding.offset_mapping[0].tolist()" }
  ],

  quiz: [
    { question: "Why do subword tokenizers handle unseen words better than word-level tokenizers?", options: ["They use a larger vocabulary", "They split unknown words into known subword units, avoiding a single [UNK] token", "They skip unknown words", "They require less training data"], answer: 1, explanation: "Subword tokenizers (BPE, WordPiece) decompose rare words into common subword units. 'unhappiness' \u2192 ['un', '##happ', '##iness'] in WordPiece \u2014 each piece is known, so no information is lost." },
    { question: "What does `return_offsets_mapping=True` provide?", options: ["The GPU memory offset for tensors", "A mapping from each token to its (start, end) character positions in the original string", "The byte offsets of the tokenizer file", "Token frequencies in the training corpus"], answer: 1, explanation: "Offset mapping lets you align model outputs (which operate on tokens) back to character positions in the original text \u2014 critical for NER, QA span extraction, and highlighting." }
  ]
};
