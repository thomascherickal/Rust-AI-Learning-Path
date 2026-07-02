// ═══════════════════════════════════════════════════════════════
// DAY 17 — PyTorch Custom Datasets, DataLoaders & Augmentation
// Phase 2, Week 4 | Monday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 17, phase: 2, week: 4,
  weekday: "Monday",
  type: "lesson",
  title: "PyTorch Custom Datasets, DataLoaders & Augmentation",
  shortTitle: "Datasets & DataLoaders",
  description: "Build custom Dataset classes, configure high-performance DataLoaders with multiprocessing, and apply GPU-accelerated augmentation with torchvision transforms v2.",
  topics: ["pytorch-dataset", "dataloader", "transforms", "augmentation", "collate-fn", "prefetching"],
  estimatedTime: "4 hours",
  difficulty: "intermediate",
  techPills: ["pytorch", "python"],

  objectives: [
    "Subclass torch.utils.data.Dataset to wrap any data source",
    "Configure DataLoader with num_workers, pin_memory, and prefetch_factor for maximum throughput",
    "Apply deterministic and random transforms using torchvision.transforms.v2",
    "Write custom collate_fn for variable-length sequences and nested data",
    "Use WeightedRandomSampler for class-imbalanced datasets",
    "Profile DataLoader bottlenecks and eliminate I/O as the training bottleneck"
  ],

  theory: `<h3>Custom Dataset — Wrap Any Data Source</h3>
<pre><code class="language-python">import torch
from torch.utils.data import Dataset, DataLoader
from pathlib import Path
from PIL import Image
import torchvision.transforms.v2 as T

class ImageClassDataset(Dataset):
    # Generic image classification dataset from folder structure.
    def __init__(self, root: str, transform=None):
        self.root = Path(root)
        self.classes = sorted([d.name for d in self.root.iterdir() if d.is_dir()])
        self.class_to_idx = {c: i for i, c in enumerate(self.classes)}
        self.samples = []
        for cls in self.classes:
            for img_path in (self.root / cls).glob("*.jpg"):
                self.samples.append((img_path, self.class_to_idx[cls]))
        self.transform = transform

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, idx: int):
        img_path, label = self.samples[idx]
        img = Image.open(img_path).convert("RGB")
        if self.transform:
            img = self.transform(img)
        return img, label</code></pre>

<h3>High-Performance DataLoader Configuration</h3>
<pre><code class="language-python">import torch, os
from torch.utils.data import DataLoader, WeightedRandomSampler

# Transforms v2 — composable, GPU-acceleratable
train_transform = T.Compose([
    T.RandomResizedCrop(224, scale=(0.7, 1.0)),
    T.RandomHorizontalFlip(p=0.5),
    T.ColorJitter(brightness=0.3, contrast=0.3, saturation=0.2),
    T.RandomGrayscale(p=0.05),
    T.ToImage(),
    T.ToDtype(torch.float32, scale=True),   # [0,255] → [0.0,1.0]
    T.Normalize(mean=[0.485,0.456,0.406], std=[0.229,0.224,0.225]),
])
val_transform = T.Compose([
    T.Resize(256), T.CenterCrop(224),
    T.ToImage(), T.ToDtype(torch.float32, scale=True),
    T.Normalize(mean=[0.485,0.456,0.406], std=[0.229,0.224,0.225]),
])

train_ds = ImageClassDataset("data/train", transform=train_transform)
val_ds   = ImageClassDataset("data/val",   transform=val_transform)

# WeightedRandomSampler for class imbalance
labels = [label for _, label in train_ds.samples]
class_counts = torch.bincount(torch.tensor(labels))
weights = 1.0 / class_counts.float()
sample_weights = weights[torch.tensor(labels)]
sampler = WeightedRandomSampler(sample_weights, num_samples=len(train_ds), replacement=True)

# Optimal DataLoader settings
n_cpus = os.cpu_count() or 4
train_loader = DataLoader(
    train_ds, batch_size=64, sampler=sampler,
    num_workers=min(n_cpus, 8),   # Parallel loading workers
    pin_memory=True,              # Page-lock memory for faster GPU transfer
    prefetch_factor=2,            # Pre-fetch 2 batches per worker
    persistent_workers=True,      # Keep workers alive between epochs
    drop_last=True,               # Avoid partial batches messing up BatchNorm
)
val_loader = DataLoader(val_ds, batch_size=128, shuffle=False,
                        num_workers=4, pin_memory=True)</code></pre>

<h3>Custom collate_fn for Variable-Length Data</h3>
<pre><code class="language-python">from torch.nn.utils.rnn import pad_sequence

def text_collate_fn(batch):
    # Pad token sequences to same length within a batch.
    tokens, labels = zip(*batch)
    padded = pad_sequence(tokens, batch_first=True, padding_value=0)
    lengths = torch.tensor([len(t) for t in tokens])
    labels  = torch.tensor(labels)
    return padded, lengths, labels

text_loader = DataLoader(text_ds, batch_size=32, collate_fn=text_collate_fn)</code></pre>

<div class="info-box important">⚠️ <strong>DataLoader Bottleneck Check:</strong> If GPU utilisation is below 90%, your DataLoader is the bottleneck. Profile with <code>torch.utils.benchmark</code> and increase <code>num_workers</code>, enable <code>pin_memory=True</code>, and use faster storage (NVMe SSD or RAM disk).</div>`,

  resources: [
    { title: "PyTorch Dataset & DataLoader Tutorial", url: "https://pytorch.org/tutorials/beginner/basics/data_tutorial.html", type: "official" },
    { title: "torchvision.transforms.v2 Reference", url: "https://pytorch.org/vision/stable/transforms.html", type: "official" },
    { title: "PyTorch Performance Tuning \u2014 DataLoader", url: "https://pytorch.org/tutorials/recipes/recipes/tuning_guide.html#dataloader", type: "official" },
    { title: "WeightedRandomSampler Docs", url: "https://pytorch.org/docs/stable/data.html#torch.utils.data.WeightedRandomSampler", type: "official" },
    { title: "torch.utils.data Full Reference", url: "https://pytorch.org/docs/stable/data.html", type: "official" },
    { title: "Writing Custom Datasets, DataLoaders and Transforms", url: "https://pytorch.org/tutorials/beginner/data_loading_tutorial.html", type: "official" },
    { title: "torchvision transforms v2 Getting Started", url: "https://pytorch.org/vision/stable/auto_examples/transforms/plot_transforms_getting_started.html", type: "official" },
    { title: "pad_sequence Docs", url: "https://pytorch.org/docs/stable/generated/torch.nn.utils.rnn.pad_sequence.html", type: "official" },
    { title: "torch.utils.benchmark Docs", url: "https://pytorch.org/docs/stable/benchmark_utils.html", type: "official" },
    { title: "NVIDIA DALI Documentation", url: "https://docs.nvidia.com/deeplearning/dali/user-guide/docs/", type: "official" }
  ],

  exercises: [
    { title: "Build a Text Token Dataset", description: "Create a TextDataset class that reads a .txt file, tokenises by whitespace, and converts words to integer IDs using a vocabulary dict. Implement __len__ and __getitem__. Wrap it in a DataLoader with the text_collate_fn above.", hint: "Build vocab with {word: idx for idx, word in enumerate(sorted(set(words)))}. Return torch.tensor(token_ids)." },
    { title: "Measure DataLoader Throughput", description: "Measure how many samples/second your DataLoader delivers for num_workers in [0, 2, 4, 8]. Print a comparison table. At what num_workers does throughput plateau?", hint: "Use time.perf_counter() around a full iteration loop. samples_per_sec = total_samples / elapsed." }
  ],

  quiz: [
    { question: "What is the purpose of `pin_memory=True` in DataLoader?", options: ["It caches data on the GPU", "It locks host memory pages so GPU DMA transfers are faster", "It prevents CPU memory from being freed", "It duplicates data for safety"], answer: 1, explanation: "Page-locked (pinned) memory can be transferred to the GPU much faster than pageable memory because the OS guarantees it won't be swapped. It's critical for high-throughput training pipelines." },
    { question: "Why use `drop_last=True` in training DataLoaders?", options: ["To reduce dataset size", "To avoid partial batches that break BatchNorm statistics and skew gradient estimates", "To speed up DataLoader", "To prevent data leakage"], answer: 1, explanation: "BatchNorm computes mean and variance per batch. A partial batch of size 1 causes division issues. drop_last=True ensures all batches have exactly batch_size samples." }
  ]
};
