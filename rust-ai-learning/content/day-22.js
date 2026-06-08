export default {
  day: 22,
  date: "2026-07-07",
  phase: 2,
  week: 5,
  weekday: "Tuesday",
  type: "lesson",
  title: "PyTorch Custom Datasets, DataLoaders & Transforms",
  shortTitle: "PyTorch Data Layer",
  description: "Build custom data pipelines for any modality — images, text, tabular data — with PyTorch's Dataset and DataLoader APIs.",
  topics: ["dataset", "dataloader", "transforms", "torchvision", "albumentations", "custom-dataset", "sampler"],
  estimatedTime: "3 hours",
  difficulty: "intermediate",
  techPills: ["pytorch", "python"],

  objectives: [
    "Implement the Dataset protocol: __len__ and __getitem__",
    "Build efficient DataLoaders with num_workers, pin_memory, and prefetch_factor",
    "Create custom transform pipelines with torchvision.transforms v2",
    "Use Albumentations for fast, rich image augmentation",
    "Implement WeightedRandomSampler for class imbalance",
    "Profile DataLoader throughput to identify bottlenecks"
  ],

  theory: `
<h3>The PyTorch Dataset Protocol</h3>
<pre><code class="language-python">import torch
from torch.utils.data import Dataset, DataLoader
from pathlib import Path
from PIL import Image
import json, os

# ── Map-style Dataset (most common) ───────────────────────────
class ImageFolderDataset(Dataset):
    """
    Loads images from a directory structure:
    root/
      class_a/img1.jpg, img2.jpg...
      class_b/img1.jpg, img2.jpg...
    """
    def __init__(self, root: str, transform=None):
        self.root = Path(root)
        self.transform = transform

        # Discover classes
        self.classes = sorted([d.name for d in self.root.iterdir() if d.is_dir()])
        self.class_to_idx = {c: i for i, c in enumerate(self.classes)}

        # Build flat index
        self.samples: list[tuple[Path, int]] = []
        for cls_name in self.classes:
            cls_dir = self.root / cls_name
            for img_path in sorted(cls_dir.glob("*.jpg")) + sorted(cls_dir.glob("*.png")):
                self.samples.append((img_path, self.class_to_idx[cls_name]))

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, idx: int) -> tuple[torch.Tensor, int]:
        img_path, label = self.samples[idx]
        img = Image.open(img_path).convert("RGB")
        if self.transform:
            img = self.transform(img)
        return img, label


# ── CSV / Tabular Dataset ─────────────────────────────────────
import pandas as pd
import numpy as np

class TabularDataset(Dataset):
    def __init__(self, csv_path: str, target_col: str, feature_cols: list[str] | None = None):
        df = pd.read_csv(csv_path)
        if feature_cols:
            self.X = df[feature_cols].values.astype(np.float32)
        else:
            self.X = df.drop(columns=[target_col]).values.astype(np.float32)
        self.y = df[target_col].values.astype(np.int64)

    def __len__(self) -> int: return len(self.y)
    def __getitem__(self, idx: int) -> tuple[torch.Tensor, torch.Tensor]:
        return torch.from_numpy(self.X[idx]), torch.tensor(self.y[idx])
</code></pre>

<h3>Transforms v2 — Modern PyTorch Augmentation</h3>
<pre><code class="language-python">from torchvision.transforms import v2  # Use v2, not v1!

# Training transforms
train_transform = v2.Compose([
    v2.RandomResizedCrop(224, scale=(0.7, 1.0)),
    v2.RandomHorizontalFlip(p=0.5),
    v2.TrivialAugmentWide(),       # AutoAugment-style — very powerful!
    v2.ToImage(),
    v2.ToDtype(torch.float32, scale=True),  # [0,255] -> [0.0, 1.0]
    v2.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    v2.RandomErasing(p=0.25),      # Drop random patches
])

# Validation transforms — NO augmentation!
val_transform = v2.Compose([
    v2.Resize(256),
    v2.CenterCrop(224),
    v2.ToImage(),
    v2.ToDtype(torch.float32, scale=True),
    v2.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

# MixUp & CutMix — apply to batches after DataLoader
mixup   = v2.MixUp(num_classes=10, alpha=0.2)
cutmix  = v2.CutMix(num_classes=10, alpha=1.0)
cutmix_or_mixup = v2.RandomChoice([cutmix, mixup])

# Apply during training
for images, labels in train_loader:
    images, labels = cutmix_or_mixup(images, labels)  # labels become soft!
    loss = criterion(model(images), labels)
</code></pre>

<h3>High-Performance DataLoader Configuration</h3>
<pre><code class="language-python">import torch, os
from torch.utils.data import DataLoader, WeightedRandomSampler

# ── Class-balanced sampling ────────────────────────────────────
def make_weighted_sampler(dataset: Dataset) -> WeightedRandomSampler:
    """For imbalanced datasets: ensures each class seen equally."""
    labels = [dataset[i][1] for i in range(len(dataset))]
    class_counts = torch.bincount(torch.tensor(labels))
    weights = 1.0 / class_counts.float()
    sample_weights = weights[torch.tensor(labels)]
    return WeightedRandomSampler(sample_weights, len(sample_weights), replacement=True)

# ── Optimal DataLoader ─────────────────────────────────────────
def make_dataloader(
    dataset: Dataset,
    batch_size: int = 128,
    training: bool = True,
    imbalanced: bool = False,
) -> DataLoader:
    cpu_count = os.cpu_count() or 1
    return DataLoader(
        dataset,
        batch_size=batch_size,
        sampler=make_weighted_sampler(dataset) if (training and imbalanced) else None,
        shuffle=(training and not imbalanced),
        num_workers=min(cpu_count, 8),   # Don't over-use CPUs
        pin_memory=torch.cuda.is_available(),   # Faster CPU->GPU transfer
        prefetch_factor=2 if min(cpu_count, 8) > 0 else None,
        persistent_workers=True,              # Keep workers alive between epochs
        drop_last=training,                   # Drop incomplete last batch during training
    )

train_ds = ImageFolderDataset("data/train", transform=train_transform)
val_ds   = ImageFolderDataset("data/val",   transform=val_transform)

train_loader = make_dataloader(train_ds, batch_size=128, training=True)
val_loader   = make_dataloader(val_ds,   batch_size=256, training=False)
</code></pre>

<h3>Albumentations — Fastest Augmentation Library</h3>
<pre><code class="language-python">import albumentations as A
from albumentations.pytorch import ToTensorV2
import numpy as np

# Albumentations works on NumPy arrays — faster than PIL-based transforms
alb_train = A.Compose([
    A.RandomResizedCrop(224, 224, scale=(0.7, 1.0)),
    A.HorizontalFlip(p=0.5),
    A.OneOf([
        A.GaussNoise(p=1.0),
        A.GaussianBlur(p=1.0),
        A.MotionBlur(p=1.0),
    ], p=0.3),
    A.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2, hue=0.1, p=0.5),
    A.CoarseDropout(max_holes=8, max_height=32, max_width=32, p=0.3),  # Cutout
    A.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ToTensorV2(),  # HWC -> CHW, uint8 -> float32
])

class AlbDataset(Dataset):
    def __init__(self, images: list, labels: list, transform=None):
        self.images, self.labels, self.transform = images, labels, transform

    def __len__(self): return len(self.labels)

    def __getitem__(self, idx):
        img = np.array(self.images[idx])  # PIL -> numpy
        if self.transform:
            img = self.transform(image=img)["image"]  # Albumentations API
        return img, self.labels[idx]
</code></pre>
  `,

  resources: [
    { title: "PyTorch Dataset & DataLoader Tutorial", url: "https://pytorch.org/tutorials/beginner/basics/data_tutorial.html", type: "official" },
    { title: "torchvision.transforms v2 Guide", url: "https://pytorch.org/vision/stable/transforms.html", type: "official" },
    { title: "Albumentations Documentation", url: "https://albumentations.ai/docs/", type: "official" },
    { title: "WeightedRandomSampler Docs", url: "https://pytorch.org/docs/stable/data.html#torch.utils.data.WeightedRandomSampler", type: "official" },
    { title: "MixUp and CutMix in torchvision v2", url: "https://pytorch.org/blog/how-to-use-torchvision-transforms-for-object-detection-segmentation-and-detection/", type: "article" },
    { title: "PyTorch Performance Tuning Guide", url: "https://pytorch.org/tutorials/recipes/recipes/tuning_guide.html", type: "official" }
  ],

  aiCode: `
<pre><code class="language-python"># AI-generated: Streaming dataset for datasets larger than RAM
from torch.utils.data import IterableDataset
import json, gzip
from pathlib import Path

class StreamingJSONLDataset(IterableDataset):
    """Streams NDJSON files — handles TB-scale datasets without loading into RAM."""
    def __init__(self, files: list[str], tokenizer=None, max_length: int = 512):
        self.files = files
        self.tokenizer = tokenizer
        self.max_length = max_length

    def _process(self, line: str) -> dict:
        obj = json.loads(line)
        if self.tokenizer:
            return self.tokenizer(
                obj["text"],
                max_length=self.max_length,
                truncation=True,
                padding="max_length",
                return_tensors="pt",
            )
        return obj

    def __iter__(self):
        worker_info = torch.utils.data.get_worker_info()
        files = self.files
        if worker_info is not None:
            # Split files among workers
            files = files[worker_info.id::worker_info.num_workers]

        for fpath in files:
            opener = gzip.open if fpath.endswith(".gz") else open
            with opener(fpath, "rt", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if line:
                        yield self._process(line)
</code></pre>
<div class="info-box note">
  <strong>AI Code Analysis — IterableDataset:</strong>
  <ol>
    <li>IterableDataset doesn't have __len__ — what does this mean for DataLoader behavior? (Shuffling? drop_last?)</li>
    <li>The worker splitting logic (files[worker_info.id::worker_info.num_workers]) — what happens if num_workers > len(files)?</li>
    <li>The dataset handles .gz files — but doesn't handle .bz2 or .zst. How would you add pluggable decompressor support?</li>
    <li>For LLM pre-training, why is streaming essential? What would happen if you tried to load The Pile (825GB) into RAM?</li>
  </ol>
</div>
  `,

  exercises: [
    {
      title: "Custom Medical Image Dataset",
      description: "Build a Dataset for a chest X-ray dataset (use the NIH ChestXray14 or COVID-QU-Ex dataset). Support: multi-label classification (multiple diagnoses per image), image caching for small datasets, class frequency logging. Verify with DataLoader(num_workers=4).",
      hint: "Multi-label: return torch.tensor(labels, dtype=torch.float32) and use BCEWithLogitsLoss. Load labels from CSV with pandas."
    },
    {
      title: "DataLoader Throughput Benchmark",
      description: "Benchmark your DataLoader with num_workers=[0,1,2,4,8]. For each config, load 5 full epochs and record images/second. Plot the speedup vs num_workers=0. Identify where you hit diminishing returns.",
      hint: "from torch.utils.data import DataLoader; import time. Measure time for full iteration over loader: t=time.time(); for x,y in loader: pass; elapsed=time.time()-t"
    }
  ],

  quiz: [
    {
      question: "What does pin_memory=True in DataLoader do and when should you use it?",
      options: [
        "It prevents the dataset from being garbage collected",
        "It allocates data in pinned (page-locked) CPU memory, enabling faster async CPU→GPU transfers via DMA. Use only when training on GPU.",
        "It pins the DataLoader workers to specific CPU cores",
        "It caches the entire dataset in RAM"
      ],
      answer: 1,
      explanation: "Pinned memory is a special CPU memory region that is not swappable. GPU DMA can transfer from pinned memory directly, bypassing the CPU. Combined with non_blocking=True in .to(device), this overlaps data transfer with computation. Only beneficial on GPU — on CPU it wastes memory."
    }
  ]
};
