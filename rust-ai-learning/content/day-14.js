export default {
  day: 14,
  date: "2026-06-25",
  phase: 1,
  week: 3,
  weekday: "Thursday",
  type: "project",
  title: "PROJECT 6: Async Data Pipeline with asyncio",
  shortTitle: "Async Pipeline",
  description: "Build a production-grade async ingestion, transformation, and storage pipeline for real-world data.",
  topics: ["asyncio", "aiofiles", "pipeline", "producer-consumer", "queues", "rate-limiting"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["python"],
  objectives: [
    "Design a multi-stage pipeline: Fetch → Validate → Transform → Store",
    "Use asyncio.Queue for back-pressure between stages",
    "Implement proper rate limiting with Semaphore",
    "Handle partial failures gracefully — log errors but continue",
    "Write pipeline statistics and metrics",
    "Benchmark the async pipeline vs sequential approach"
  ],
  theory: `
<h3>Three-Stage Async Pipeline Architecture</h3>
<pre><code class="language-python">import asyncio, aiohttp, aiofiles, json, time
from dataclasses import dataclass, asdict, field
from typing import Optional
from pathlib import Path

@dataclass
class Record:
    id: int
    url: str
    raw: dict = field(default_factory=dict)
    processed: Optional[dict] = None
    error: Optional[str] = None
    fetch_ms: float = 0.0

class AsyncPipeline:
    def __init__(self, concurrency=10, output="output.ndjson"):
        self.sem = asyncio.Semaphore(concurrency)
        self.raw_q: asyncio.Queue[Optional[Record]] = asyncio.Queue(maxsize=200)
        self.out_q: asyncio.Queue[Optional[Record]] = asyncio.Queue(maxsize=200)
        self.output = Path(output)
        self.stats = {
            "total": 0, "fetched": 0, "transformed": 0,
            "saved": 0, "errors": 0, "start_time": 0.0
        }

    # ─── Stage 1: Fetch ───────────────────────────────────────
    async def fetch(self, session: aiohttp.ClientSession, rec: Record):
        async with self.sem:
            t = time.monotonic()
            try:
                async with session.get(rec.url, timeout=aiohttp.ClientTimeout(total=5)) as r:
                    rec.raw = await r.json()
                    rec.fetch_ms = (time.monotonic() - t) * 1000
                    self.stats["fetched"] += 1
            except Exception as e:
                rec.error = f"Fetch error: {e}"
                self.stats["errors"] += 1
            finally:
                await self.raw_q.put(rec)

    # ─── Stage 2: Transform ───────────────────────────────────
    async def transform_stage(self, num_workers=1):
        sentinel_count = 0
        while True:
            rec = await self.raw_q.get()
            if rec is None:
                sentinel_count += 1
                if sentinel_count >= num_workers:
                    await self.out_q.put(None)
                    break
                continue
            if not rec.error:
                rec.processed = {
                    "id": rec.id,
                    "fields": len(rec.raw),
                    "title": rec.raw.get("title", "")[:50],
                    "body_words": len(rec.raw.get("body", "").split()),
                    "fetch_ms": round(rec.fetch_ms, 1),
                }
                self.stats["transformed"] += 1
            self.raw_q.task_done()
            await self.out_q.put(rec)

    # ─── Stage 3: Save ────────────────────────────────────────
    async def save_stage(self):
        async with aiofiles.open(self.output, "w") as f:
            while True:
                rec = await self.out_q.get()
                if rec is None:
                    break
                await f.write(json.dumps(asdict(rec)) + "\n")
                self.stats["saved"] += 1
                self.out_q.task_done()

    async def run(self, urls: list[str]) -> dict:
        self.stats["total"] = len(urls)
        self.stats["start_time"] = time.monotonic()

        records = [Record(i, url) for i, url in enumerate(urls)]

        async with aiohttp.ClientSession(
            connector=aiohttp.TCPConnector(limit=10, limit_per_host=5),
            headers={"User-Agent": "asyncio-pipeline/1.0"}
        ) as session:
            fetch_tasks = [self.fetch(session, r) for r in records]

            await asyncio.gather(
                asyncio.gather(*fetch_tasks),  # All fetches run concurrently
                self.transform_stage(),
                self.save_stage(),
            )

        elapsed = time.monotonic() - self.stats["start_time"]
        self.stats["elapsed_s"] = round(elapsed, 2)
        self.stats["throughput"] = round(len(urls) / elapsed, 1)
        return self.stats

if __name__ == "__main__":
    URLS = [f"https://jsonplaceholder.typicode.com/posts/{i}" for i in range(1, 101)]
    pipeline = AsyncPipeline(concurrency=20, output="output.ndjson")
    stats = asyncio.run(pipeline.run(URLS))
    print(f"Pipeline stats: {stats}")
    # Expected: 100 records in ~1-2s at ~50-100 req/s
</code></pre>
  `,
  project: {
    icon: "⚡",
    num: 6,
    title: "Async Data Pipeline with asyncio",
    requirements: [
      "Three distinct stages: Fetch, Transform, Store",
      "asyncio.Queue for back-pressure between stages",
      "Semaphore-based rate limiting (configurable)",
      "Graceful error handling — log errors, continue pipeline",
      "Pipeline statistics: total, fetched, errors, elapsed, throughput"
    ],
    deliverables: [
      "Working pipeline that processes 100 URLs to an NDJSON output file",
      "Benchmark comparison: async vs sequential (measure with time)",
      "README.md with architecture diagram (text art is fine)",
      "Unit tests for the transform stage (pure Python, no network)"
    ],
    steps: [
      "Define the Record dataclass with all needed fields",
      "Implement the AsyncPipeline class with 3 async methods",
      "Wire all stages with asyncio.gather()",
      "Add Semaphore rate limiting to the fetch stage",
      "Add statistics collection (fetched, errors, elapsed, throughput)",
      "Run with 100 JSONPlaceholder URLs and verify output.ndjson",
      "Compare runtime to a sequential for loop implementation"
    ]
  },
  resources: [
    { title: "asyncio.Queue Docs", url: "https://docs.python.org/3/library/asyncio-queue.html", type: "official" },
    { title: "aiofiles — Async File I/O", url: "https://github.com/Tinche/aiofiles", type: "tool" },
    { title: "aiohttp Documentation", url: "https://docs.aiohttp.org/en/stable/", type: "official" },
    { title: "Python Performance Tips for async", url: "https://docs.python.org/3/library/asyncio-dev.html", type: "official" }
  ],
  exercises: [
    {
      title: "Add Retry Logic",
      description: "Add exponential backoff retry to the fetch stage. If a request fails, retry up to 3 times with delays of 0.5s, 1s, 2s. Only mark as error after all retries fail.",
      hint: "Use a for loop inside the fetch method. Track attempts and implement await asyncio.sleep(0.5 * 2**attempt)."
    },
    {
      title: "Parallel Transform Workers",
      description: "Run 4 transform workers in parallel (all reading from the same raw_q). Track which worker processed each record. Hint: you'll need to handle the sentinel properly for multiple workers.",
      hint: "Send N sentinels to the queue (one per worker). Each worker stops when it receives one. The save stage gets ONE sentinel after all workers finish."
    }
  ],
  aiCode: `
<pre><code class="language-python"># AI-generated: Back-pressure implementation
import asyncio

class BackpressureQueue:
    def __init__(self, maxsize=100, high_watermark=0.8):
        self.queue = asyncio.Queue(maxsize=maxsize)
        self.high = int(maxsize * high_watermark)
        self.paused = False

    async def put(self, item):
        await self.queue.put(item)
        if self.queue.qsize() >= self.high:
            self.paused = True  # Signal producer to slow down

    async def get(self):
        item = await self.queue.get()
        if self.queue.qsize() < self.high // 2:
            self.paused = False
        return item
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — Back-pressure:</strong>
  <ol>
    <li>This sets self.paused = True, but nothing checks it in the producer. How would you wire this up?</li>
    <li>Is this implementation thread-safe? What about asyncio tasks?</li>
    <li>The high watermark is 80% full. Why not 100%? What's the risk at 100%?</li>
  </ol>
</div>
  `,
  quiz: [
    {
      question: "What is 'back-pressure' in a pipeline?",
      options: [
        "CPU pressure from compute-intensive transforms",
        "A mechanism where fast producers slow down when downstream stages are overwhelmed",
        "Network back-pressure from server-side rate limiting",
        "Memory pressure from buffering too many records"
      ],
      answer: 1,
      explanation: "Back-pressure prevents fast producers from overwhelming slow consumers. asyncio.Queue(maxsize=N) implements this automatically: put() blocks when the queue is full, naturally throttling the producer until the consumer catches up."
    }
  ]
};
