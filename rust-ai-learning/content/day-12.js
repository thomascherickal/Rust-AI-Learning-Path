// ═══════════════════════════════════════════════════════════════
// DAY 12 — Restructured Lesson
// Phase 1, Week 3
// ═══════════════════════════════════════════════════════════════

export default {
  day: 12,
  date: "2026-06-23",
  phase: 1,
  week: 3,
  weekday: "Monday",
  type: "lesson",
  title: "Advanced Python: Decorators, Context Managers & Metaclasses",
  shortTitle: "Python Deep Magic",
  description: "Unlock Python meta-programming — the power behind Django, FastAPI, SQLAlchemy, and modern AI frameworks.",
  topics: ["decorators", "context-managers", "metaclasses", "descriptors", "dunder-methods", "functools"],
  estimatedTime: "3 hours",
  difficulty: "intermediate",
  techPills: ["python"],

  objectives: [
    "Write parametrized decorator factories with functools.wraps",
    "Implement context managers using both __enter__/__exit__ and @contextmanager",
    "Understand metaclasses and when to use them vs class decorators",
    "Implement the Singleton, Registry, and Observer patterns using metaclasses",
    "Use descriptors to add computed properties to classes"
  ],

  theory: `
<h3>Decorators — Composable Behavior Modification</h3>
<pre><code class="language-python">import functools, time, logging

def timer(func):
    @functools.wraps(func)  # Preserves __name__, __doc__, __annotations__!
    def wrapper(*args, **kwargs):
        t = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed = time.perf_counter() - t
        print(f"{func.__name__}: {elapsed*1000:.2f}ms")
        return result
    return wrapper

# Parametrized decorator factory
def retry(max_attempts=3, delay=0.5, exceptions=(Exception,)):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, max_attempts + 1):
                try:
                    return func(*args, **kwargs)
                except exceptions as e:
                    if attempt == max_attempts:
                        raise
                    time.sleep(delay * attempt)
        return wrapper
    return decorator

# Class-based decorator — stateful
class cache:
    def __init__(self, func):
        self.func = func
        self.store = {}
        functools.update_wrapper(self, func)
    def __call__(self, *args):
        if args not in self.store:
            self.store[args] = self.func(*args)
        return self.store[args]

@timer
@retry(max_attempts=3, exceptions=(IOError,))
def unstable_fetch(url: str) -> str:
    import urllib.request
    return urllib.request.urlopen(url).read().decode()

@cache
def fib(n: int) -> int:
    if n < 2: return n
    return fib(n-1) + fib(n-2)
</code></pre>

<h3>Context Managers</h3>
<pre><code class="language-python">from contextlib import contextmanager, suppress

class ManagedFile:
    def __init__(self, path, mode='r'):
        self.path = path; self.mode = mode; self.file = None
    def __enter__(self):
        self.file = open(self.path, self.mode)
        return self.file
    def __exit__(self, exc_type, exc_val, exc_tb):
        if self.file: self.file.close()
        return False  # Don't suppress exceptions

@contextmanager
def timer_ctx(name="block"):
    t = time.perf_counter()
    try:
        yield  # Body of 'with' statement runs here
    finally:
        print(f"{name}: {(time.perf_counter()-t)*1000:.2f}ms")

# Use multiple at once
with timer_ctx("test"), suppress(FileNotFoundError), ManagedFile("data.txt") as f:
    data = f.read()
</code></pre>

<h3>Metaclasses — Control Class Creation</h3>
<pre><code class="language-python">class SingletonMeta(type):
    _instances: dict = {}
    def __call__(cls, *args, **kwargs):
        if cls not in cls._instances:
            cls._instances[cls] = super().__call__(*args, **kwargs)
        return cls._instances[cls]

class RegistryMeta(type):
    """Auto-registers all subclasses."""
    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        if not hasattr(cls, '_registry'):
            cls._registry = {}
        cls._registry[cls.__name__] = cls

class Plugin(metaclass=RegistryMeta):
    def run(self): ...

class MyPlugin(Plugin):
    def run(self): print("MyPlugin running!")

# Auto-registered: Plugin._registry == {"MyPlugin": MyPlugin}
Plugin._registry["MyPlugin"]().run()
</code></pre>

<h3>Descriptors — Property Protocol</h3>
<pre><code class="language-python">class Validated:
    """Descriptor that validates on assignment."""
    def __set_name__(self, owner, name):
        self.name = name
        self.private = f"_{name}"

    def __get__(self, obj, objtype=None):
        if obj is None: return self
        return getattr(obj, self.private, None)

    def __set__(self, obj, value):
        value = self.validate(value)
        setattr(obj, self.private, value)

    def validate(self, value): return value  # Override in subclasses

class PositiveFloat(Validated):
    def validate(self, value):
        value = float(value)
        if value <= 0: raise ValueError(f"{self.name} must be positive, got {value}")
        return value

class Circle:
    radius = PositiveFloat()  # Descriptor instance!
    def __init__(self, r): self.radius = r
    def area(self): return 3.14159 * self.radius**2

c = Circle(5.0)
print(c.area())   # 78.54
c.radius = -1     # ValueError: radius must be positive
</code></pre>
  `,

  resources: [
    { title: "Python Decorator Docs", url: "https://docs.python.org/3/glossary.html#term-decorator", type: "official" },
    { title: "Python Data Model — Context Managers", url: "https://docs.python.org/3/reference/datamodel.html#context-managers", type: "official" },
    { title: "Real Python — Decorators Primer", url: "https://realpython.com/primer-on-python-decorators/", type: "article" },
    { title: "contextlib Module Docs", url: "https://docs.python.org/3/library/contextlib.html", type: "official" },
    { title: "Real Python — Python Metaclasses", url: "https://realpython.com/python-metaclasses/", type: "article" },
    { title: "Real Python — Python Descriptors: An Introduction", url: "https://realpython.com/python-descriptors/", type: "article" },
    { title: "Python Data Model — Implementing Descriptors", url: "https://docs.python.org/3/reference/datamodel.html#implementing-descriptors", type: "official" },
    { title: "functools — Official Docs", url: "https://docs.python.org/3/library/functools.html", type: "official" },
    { title: "Python Data Model — Customizing Class Creation", url: "https://docs.python.org/3/reference/datamodel.html#customizing-class-creation", type: "official" },
    { title: "PEP 3129 — Class Decorators", url: "https://peps.python.org/pep-3129/", type: "official" }
  ],

  exercises: [
    {
      title: "Build a Rate Limiter Decorator",
      description: "Write a @rate_limit(calls_per_second=5) decorator that raises RateLimitError if the function is called more than N times per second. Use time.monotonic() internally. Test it with a fast loop.",
      hint: "Track the last N call timestamps in a collections.deque(maxlen=N). If deque is full and the oldest call was < 1s ago, raise the error."
    },
    {
      title: "Registry Pattern for AI Models",
      description: "Create a MODEL_REGISTRY dict and a @register('name') decorator that adds any class to the registry. Then write load_model(name, **kwargs) that looks up the class and instantiates it. Register LinearModel, TreeModel, NeuralModel.",
      hint: "The decorator factory: def register(name): def decorator(cls): MODEL_REGISTRY[name] = cls; return cls; return decorator"
    }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Async context manager for connection pools
import asyncio
from contextlib import asynccontextmanager

class ConnectionPool:
    def __init__(self, size=10):
        self._pool: asyncio.Queue = asyncio.Queue(size)
        self._size = size

    async def init(self):
        for i in range(self._size):
            conn = await self._create_connection(i)
            await self._pool.put(conn)

    async def _create_connection(self, id_): return {"id": id_, "active": True}

    @asynccontextmanager
    async def acquire(self):
        conn = await self._pool.get()
        try:
            yield conn
        finally:
            await self._pool.put(conn)  # Always return to pool!

pool = ConnectionPool(5)
async def main():
    await pool.init()
    async with pool.acquire() as conn:
        print(f"Using: {conn}")
    # conn is automatically returned to pool here
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis:</strong>
  <ol>
    <li>What happens if the pool is empty and we call acquire()? (Check the asyncio.Queue docs)</li>
    <li>Why is the finally block critical here? What would happen without it?</li>
    <li>Is this implementation thread-safe (os-threads via threading)? Why or why not?</li>
  </ol>
</div>
  `,

  quiz: [
    {
      question: "Why must a decorator factory like @retry(max_attempts=3) return a decorator?",
      options: [
        "It must because Python requires two levels of nesting",
        "Because @retry(3) CALLS retry(3) immediately, which must RETURN the actual decorator function",
        "It doesn't — you can return the result directly",
        "Only class-based decorators need this pattern"
      ],
      answer: 1,
      explanation: "@retry(max_attempts=3) is evaluated as: (1) Call retry(3), get back a decorator. (2) Apply that decorator to the function. So retry() is a 'decorator factory' that returns the real decorator. Without this pattern, you'd write @retry instead of @retry()."
    }
  ]
};
