// ═══════════════════════════════════════════════════════════════
// DAY 13 — Restructured Lesson
// Phase 1, Week 3
// ═══════════════════════════════════════════════════════════════

export default {
  day: 13,
  date: "2026-06-24",
  phase: 1,
  week: 3,
  weekday: "Tuesday",
  type: "lesson",
  title: "Advanced Python: Async/Await, asyncio & aiohttp",
  shortTitle: "Python Async",
  description: "Write high-performance async Python for I/O-bound workloads — the backbone of modern AI services and data pipelines.",
  topics: ["asyncio", "aiohttp", "event-loop", "coroutines", "tasks", "gather", "semaphore"],
  estimatedTime: "3 hours",
  difficulty: "intermediate",
  techPills: ["python"],
  objectives: [
    "Understand the asyncio event loop and cooperative multitasking model",
    "Write coroutines and create tasks with asyncio.create_task()",
    "Use asyncio.gather() and asyncio.wait() for concurrent I/O",
    "Implement rate limiting with asyncio.Semaphore",
    "Make concurrent HTTP requests with aiohttp",
    "Build async queues for producer-consumer patterns"
  ],
  theory: `
<h3>Python asyncio — The Event Loop Model</h3>
<p>asyncio uses a single-threaded event loop with cooperative multitasking. Coroutines yield control at await points, allowing other coroutines to run.</p>

<pre><code class="language-python">import asyncio, aiohttp, time
from typing import Any

# Basic coroutine — must use async def
async def sleep_then_return(n: int) -> str:
    await asyncio.sleep(n)   # yield control to event loop
    return f"Done after {n}s"

# Multiple concurrent — takes max(1,2,3)=3s NOT 1+2+3=6s!
async def concurrent():
    t = time.monotonic()
    results = await asyncio.gather(
        sleep_then_return(1),
        sleep_then_return(2),
        sleep_then_return(3),
    )
    print(f"All done in {time.monotonic()-t:.2f}s: {results}")

# asyncio.create_task — fire-and-forget
async def fire_and_forget():
    task = asyncio.create_task(sleep_then_return(5))
    print("Task created, doing other work...")
    await asyncio.sleep(1)
    # task is still running in background
    result = await task  # Wait for it now
    return result

asyncio.run(concurrent())
</code></pre>

<h3>aiohttp — Async HTTP Client</h3>
<pre><code class="language-python">import asyncio, aiohttp, time

async def fetch_json(session: aiohttp.ClientSession, url: str) -> dict:
    async with session.get(url, timeout=aiohttp.ClientTimeout(total=10)) as r:
        r.raise_for_status()
        return {"url": url, "status": r.status, "data": await r.json()}

async def fetch_many(urls: list[str], max_concurrent=5) -> list[dict]:
    sem = asyncio.Semaphore(max_concurrent)  # Rate limiting!
    async def limited(session, url):
        async with sem:
            return await fetch_json(session, url)
    async with aiohttp.ClientSession(
        connector=aiohttp.TCPConnector(limit=max_concurrent)
    ) as session:
        tasks = [asyncio.create_task(limited(session, url)) for url in urls]
        results = await asyncio.gather(*tasks, return_exceptions=True)
    return [r for r in results if isinstance(r, dict)]

t = time.monotonic()
urls = [f"https://jsonplaceholder.typicode.com/posts/{i}" for i in range(1, 21)]
results = asyncio.run(fetch_many(urls, max_concurrent=5))
print(f"Fetched {len(results)} URLs in {time.monotonic()-t:.2f}s")  # ~0.5s not 10s!
</code></pre>

<h3>Async Queues — Producer-Consumer</h3>
<pre><code class="language-python">import asyncio

async def producer(q: asyncio.Queue, items: list, workers: int):
    for item in items:
        await q.put(item)
    for _ in range(workers):
        await q.put(None)  # Sentinel — one per worker!

async def worker(id_: int, q: asyncio.Queue, results: list):
    while True:
        item = await q.get()
        if item is None: break  # Shutdown signal
        await asyncio.sleep(0.01)  # Simulate work
        results.append(f"Worker {id_} processed {item}")
        q.task_done()

async def run():
    WORKERS, ITEMS = 3, 20
    q = asyncio.Queue(maxsize=10)
    results = []
    await asyncio.gather(
        producer(q, list(range(ITEMS)), WORKERS),
        *[worker(i, q, results) for i in range(WORKERS)],
    )
    print(f"Processed {len(results)} items")

asyncio.run(run())
</code></pre>

<h3>asyncio.timeout — Cancellation (Python 3.11+)</h3>
<pre><code class="language-python">import asyncio

async def with_timeout():
    try:
        async with asyncio.timeout(2.0):  # Cancel if > 2s
            result = await fetch_json(session, slow_url)
    except TimeoutError:
        print("Request timed out!")
        result = None
    return result
</code></pre>
  `,
  resources: [
    { title: "asyncio Official Docs", url: "https://docs.python.org/3/library/asyncio.html", type: "official" },
    { title: "aiohttp Documentation", url: "https://docs.aiohttp.org/", type: "official" },
    { title: "asyncio.Semaphore", url: "https://docs.python.org/3/library/asyncio-sync.html#asyncio.Semaphore", type: "official" },
    { title: "Lynn Root — Asyncio Talk", url: "https://www.youtube.com/watch?v=M-UcUs7IMIM", type: "video" },
    { title: "Real Python — Async IO in Python", url: "https://realpython.com/async-io-python/", type: "article" },
    { title: "asyncio Tasks and Coroutines — Official Docs", url: "https://docs.python.org/3/library/asyncio-task.html", type: "official" },
    { title: "asyncio Queues — Official Docs", url: "https://docs.python.org/3/library/asyncio-queue.html", type: "official" },
    { title: "aiofiles — GitHub Repo", url: "https://github.com/Tinche/aiofiles", type: "tool" },
    { title: "PEP 492 — Coroutines with async and await syntax", url: "https://peps.python.org/pep-0492/", type: "official" },
    { title: "Real Python — Speed Up Your Python Program With Concurrency", url: "https://realpython.com/python-concurrency/", type: "article" }
  ],
  exercises: [
    {
      title: "Concurrent GitHub Repo Stats Fetcher",
      description: "Fetch stats for 20 GitHub repos concurrently using aiohttp and the GitHub API (no auth needed for public repos). Rate-limit to 5 concurrent requests. Print: repo name, stars, forks, open issues.",
      hint: "URL: https://api.github.com/repos/{owner}/{repo}. Add a User-Agent header — GitHub API requires it."
    },
    {
      title: "Async File Processor",
      description: "Write an async pipeline that: reads 10 text files concurrently with aiofiles, counts words in each, sorts results by word count descending, writes a summary to output.txt. Limit to 3 concurrent file reads.",
      hint: "Use asyncio.Semaphore(3) and aiofiles.open(). Collect results with asyncio.gather()."
    }
  ],
  aiCode: `
<pre><code class="language-python"># AI-generated: Async retry with exponential backoff
import asyncio, math
from typing import TypeVar, Callable, Awaitable

T = TypeVar("T")

async def retry_async(
    coro_fn: Callable[..., Awaitable[T]],
    *args,
    max_retries=3,
    base_delay=0.5,
    **kwargs,
) -> T:
    last_exc = None
    for attempt in range(max_retries + 1):
        try:
            return await coro_fn(*args, **kwargs)
        except Exception as e:
            last_exc = e
            if attempt < max_retries:
                delay = base_delay * (2 ** attempt)  # Exponential backoff
                jitter = delay * 0.1 * (0.5 - math.random())  # AI BUG: math.random() doesn't exist!
                await asyncio.sleep(delay + jitter)
    raise last_exc
</code></pre>
<div class="info-box note">
  <strong>AI Code Reading — there's a bug!</strong>
  <ol>
    <li>Find and fix the bug: math.random() doesn't exist in Python. What should it be?</li>
    <li>What is "jitter" for in exponential backoff? Why is it important for distributed systems?</li>
    <li>The TypeVar T — what does it allow callers to do that a plain return type annotation wouldn't?</li>
  </ol>
</div>
  `,
  quiz: [
    {
      question: "Why does asyncio.gather() make 10 HTTP requests much faster than sequential await statements?",
      options: [
        "It uses multiple threads internally",
        "It starts all coroutines concurrently — while one waits for a network response, others can run",
        "It caches the responses",
        "It uses HTTP/2 multiplexing automatically"
      ],
      answer: 1,
      explanation: "asyncio.gather() schedules all coroutines as tasks. When one awaits a network response, the event loop runs other tasks. Total time ≈ max(individual_times) rather than sum. This is cooperative concurrency — no threads, no OS context switches, very low overhead."
    }
  ]
};
