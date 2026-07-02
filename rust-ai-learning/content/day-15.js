// ═══════════════════════════════════════════════════════════════
// DAY 15 — Restructured Lesson
// Phase 1, Week 3
// ═══════════════════════════════════════════════════════════════

export default {
  day: 15,
  date: "2026-06-26",
  phase: 1,
  week: 3,
  weekday: "Thursday",
  type: "lesson",
  title: "Advanced Python: Type System, Protocols & Generics",
  shortTitle: "Python Type System",
  description: "Master Python's modern type system for safer, more maintainable AI engineering code with mypy and Protocols.",
  topics: ["type-hints", "protocols", "generics", "pep-695", "mypy", "runtime-checking", "TypedDict"],
  estimatedTime: "3 hours",
  difficulty: "intermediate",
  techPills: ["python"],

  objectives: [
    "Use Protocol for structural subtyping without inheritance",
    "Write generic classes and functions with TypeVar (Python 3.9+) and new syntax (3.12+)",
    "Annotate complex types: Callable, Iterator, Generator, AsyncGenerator",
    "Use TypedDict for structured dictionaries",
    "Configure mypy for strict type checking on an AI project",
    "Understand @runtime_checkable and isinstance with Protocols"
  ],

  theory: `
<h3>Protocols — Duck Typing With Types</h3>
<p>Protocols enable structural subtyping — a class satisfies a Protocol without inheriting from it. This is how Python's built-in types work (list is Sequence without inheriting Sequence).</p>

<pre><code class="language-python">from typing import Protocol, runtime_checkable
from collections.abc import Iterator, Sequence

@runtime_checkable
class Drawable(Protocol):
    def draw(self) -> None: ...
    def area(self) -> float: ...

class Circle:
    def __init__(self, r: float): self.r = r
    def draw(self) -> None: print(f"Circle r={self.r}")
    def area(self) -> float: return 3.14159 * self.r ** 2

# Circle is Drawable without inheriting it!
c = Circle(5.0)
assert isinstance(c, Drawable)  # True (runtime_checkable!)
print(c.area())  # 78.54

def render_all(shapes: Sequence[Drawable]) -> float:
    return sum(s.area() for s in shapes)

# Works with any class that has draw() and area()
total = render_all([Circle(1), Circle(2)])
</code></pre>

<h3>Generics — Python 3.12+ New Syntax</h3>
<pre><code class="language-python"># Python 3.12+ syntax (cleaner, less boilerplate)
class Stack[T]:
    def __init__(self) -> None: self._items: list[T] = []
    def push(self, item: T) -> None: self._items.append(item)
    def pop(self) -> T:
        if not self._items: raise IndexError("Stack is empty")
        return self._items.pop()
    def peek(self) -> T | None:
        return self._items[-1] if self._items else None
    def __len__(self) -> int: return len(self._items)
    def __iter__(self) -> Iterator[T]: return iter(reversed(self._items))

# Generic functions
def first[T](items: list[T]) -> T | None:
    return items[0] if items else None

def chunk[T](items: list[T], size: int) -> list[list[T]]:
    return [items[i:i+size] for i in range(0, len(items), size)]

# Bounded generics
from typing import SupportsFloat

def to_float[T: SupportsFloat](val: T) -> float:
    return float(val)

s: Stack[int] = Stack()
s.push(1); s.push(2); s.push(3)
print(s.pop())  # 3
</code></pre>

<h3>TypedDict — Typed Dictionaries</h3>
<pre><code class="language-python">from typing import TypedDict, Literal, Required, NotRequired

class ModelConfig(TypedDict):
    name: Required[str]
    architecture: Required[Literal["transformer", "cnn", "rnn", "mlp"]]
    hidden_dim: Required[int]
    num_layers: Required[int]
    dropout: NotRequired[float]    # Optional with default
    batch_size: NotRequired[int]   # Optional with default

def train_model(config: ModelConfig) -> None:
    dropout = config.get("dropout", 0.1)
    batch_size = config.get("batch_size", 32)
    print(f"Training {config['name']} with dropout={dropout}")

# Type-safe dictionary — mypy catches typos!
config: ModelConfig = {
    "name": "bert-base",
    "architecture": "transformer",
    "hidden_dim": 768,
    "num_layers": 12,
    "dropout": 0.1,
}
train_model(config)
</code></pre>

<h3>Callable Types & Higher-Order Functions</h3>
<pre><code class="language-python">from collections.abc import Callable
from typing import TypeVar

T = TypeVar("T")
U = TypeVar("U")

# Callable[[ArgTypes...], ReturnType]
TransformFn = Callable[[float], float]
PredicateFn = Callable[[int], bool]

def apply_twice(f: TransformFn, x: float) -> float:
    return f(f(x))

def compose[T, U, V](f: Callable[[U], V], g: Callable[[T], U]) -> Callable[[T], V]:
    def composed(x: T) -> V: return f(g(x))
    return composed

# Generator types
from collections.abc import Generator

def fibonacci() -> Generator[int, None, None]:
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

fib = fibonacci()
for _ in range(10):
    print(next(fib), end=" ")
</code></pre>

<h3>Configuring mypy for AI Projects</h3>
<pre><code class="language-toml"># pyproject.toml
[tool.mypy]
python_version = "3.12"
strict = true            # Enable all strict checks
ignore_missing_imports = false  # Error on missing stubs
warn_return_any = true
warn_unused_ignores = true
disallow_untyped_defs = true    # All functions must be annotated
disallow_any_generics = false   # Allow list without [T] in some cases

# Per-module overrides
[[tool.mypy.overrides]]
module = ["torch.*", "tensorflow.*"]
ignore_missing_imports = true   # These have partial stubs
</code></pre>
  `,

  resources: [
    { title: "Python Typing Docs", url: "https://docs.python.org/3/library/typing.html", type: "official" },
    { title: "PEP 695 — Type Parameter Syntax", url: "https://peps.python.org/pep-0695/", type: "official" },
    { title: "mypy Documentation", url: "https://mypy.readthedocs.io/", type: "official" },
    { title: "Pyright — Fast Type Checker", url: "https://github.com/microsoft/pyright", type: "tool" },
    { title: "Python Protocols — Real Python", url: "https://realpython.com/python-protocol/", type: "article" },
    { title: "PEP 544 — Protocols", url: "https://peps.python.org/pep-0544/", type: "official" },
    { title: "Real Python — Python Type Checking Guide", url: "https://realpython.com/python-type-checking/", type: "article" },
    { title: "PEP 604 — Union Types as X | Y", url: "https://peps.python.org/pep-0604/", type: "official" },
    { title: "typing — TypedDict Reference", url: "https://docs.python.org/3/library/typing.html#typing.TypedDict", type: "official" },
    { title: "typing — Generics Reference", url: "https://docs.python.org/3/library/typing.html#generics", type: "official" }
  ],

  exercises: [
    {
      title: "Type-Safe Neural Network Config",
      description: "Define TypedDict types for: LayerConfig (type: Literal, units, activation), ModelConfig (name, layers, optimizer), TrainingConfig (batch_size, epochs, lr). Write a function build_model(config: ModelConfig) -> tf.keras.Model with full type annotations. Run mypy --strict on it.",
      hint: "Use list[LayerConfig] for the layers field. mypy should accept this without errors."
    },
    {
      title: "Generic Data Batch Processor",
      description: "Write a generic BatchProcessor[T] class that: accepts a list of T items, processes them in batches of configurable size, applies a transform function T -> T to each item, returns a list[T]. Make the transform Callable[[T], T] in the type annotation.",
      hint: "class BatchProcessor[T]: def __init__(self, batch_size: int, transform: Callable[[T], T]): ..."
    }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Type-safe repository pattern
from typing import Protocol, TypeVar, Generic
from abc import abstractmethod

T = TypeVar("T")
ID = TypeVar("ID")

class Repository(Protocol[T, ID]):
    @abstractmethod
    async def get(self, id: ID) -> T | None: ...
    @abstractmethod
    async def save(self, entity: T) -> T: ...
    @abstractmethod
    async def delete(self, id: ID) -> bool: ...
    @abstractmethod
    async def list_all(self, limit: int = 100) -> list[T]: ...

# Concrete implementation
class InMemoryRepo(Generic[T, ID]):
    def __init__(self): self._store: dict[ID, T] = {}
    async def get(self, id: ID) -> T | None: return self._store.get(id)
    async def save(self, entity: T) -> T:
        # BUG: How do we get the ID from the entity?
        self._store[entity.id] = entity  # type: ignore — AI left this untyped!
        return entity
    async def delete(self, id: ID) -> bool:
        if id in self._store: del self._store[id]; return True
        return False
    async def list_all(self, limit=100) -> list[T]:
        return list(self._store.values())[:limit]
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis:</strong>
  <ol>
    <li>The AI uses both Protocol and Generic together — is InMemoryRepo a Repository? How would you check?</li>
    <li>The save() method has a # type: ignore comment. What's the real problem and how would you fix it properly?</li>
    <li>Redesign: add a HasId protocol (has .id attribute) as a type constraint. How does that fix the save() problem?</li>
  </ol>
</div>
  `,

  quiz: [
    {
      question: "What is the key advantage of Protocol over abstract base classes (ABC) in Python?",
      options: [
        "Protocols are faster at runtime",
        "Protocols support structural subtyping — a class satisfies a Protocol without explicit inheritance",
        "ABCs don't support type checking",
        "Protocols are required for async methods"
      ],
      answer: 1,
      explanation: "ABCs require explicit inheritance: class MyClass(ABC). Protocols use structural (duck) typing: any class with the right methods satisfies the Protocol. This is how TypeScript works and how Python's built-in protocols (Iterable, Sized, etc.) work. It's more flexible and avoids tight coupling."
    }
  ]
};
