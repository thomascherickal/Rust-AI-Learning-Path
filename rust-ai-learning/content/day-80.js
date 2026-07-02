// ═══════════════════════════════════════════════════════════════
// DAY 80 — Lesson: Edge AI & WebAssembly AI
// Phase 7, Week 16 | Friday | 4 hours
// ═══════════════════════════════════════════════════════════════

export default {
  day: 80, phase: 7, week: 16,
  weekday: "Friday",
  type: "lesson",
  title: "Edge AI & WebAssembly: On-Device Models, Browser AI & IoT Deployment",
  shortTitle: "Edge AI & WASM",
  description: "Deploy AI at the edge: run SLMs on Raspberry Pi and Jetson Nano, implement WebLLM for browser-native inference, use TensorFlow Lite and ONNX Runtime for IoT, and build real-time AI pipelines for resource-constrained hardware.",
  topics: ["edge-ai", "webllm", "tensorflow-lite", "onnx-runtime-edge", "raspberry-pi", "jetson-nano", "browser-inference"],
  estimatedTime: "4 hours",
  difficulty: "advanced",
  techPills: ["rust", "python", "ai"],

  objectives: [
    "Deploy a quantised SLM (Q4_K_M GGUF) on a Raspberry Pi 4 and optimise for throughput: threading, memory mapping, and context length tuning",
    "Use WebLLM to run a language model entirely in the browser using WebGPU — build a Chrome extension with offline AI capabilities",
    "Convert a PyTorch model to TensorFlow Lite for Android/iOS deployment: understand the quantisation path and runtime optimisations available on mobile",
    "Deploy ONNX Runtime on a Jetson Nano (ARM64 + CUDA): configure provider priorities (CUDA > TensorRT > CPU) for optimal hardware utilisation",
    "Build a real-time edge AI pipeline: camera → ONNX object detection → decision logic → action, running at 15+ FPS on embedded hardware",
    "Profile battery and power consumption of edge AI: measure mAh per inference on mobile and optimise the inference graph for energy efficiency"
  ],

  theory: `<h3>1. Edge AI Deployment Targets and Their Constraints</h3>
<table class="comparison-table">
  <tr><th>Target</th><th>RAM</th><th>Compute</th><th>Power Budget</th><th>Max Model Size</th></tr>
  <tr><td>Browser (WebGPU)</td><td>4-16 GB shared</td><td>dGPU / iGPU</td><td>Unlimited (plugged)</td><td>7B Q4 (if 8GB VRAM)</td></tr>
  <tr><td>Raspberry Pi 4</td><td>4 or 8 GB</td><td>4-core ARM Cortex-A72</td><td>~5W</td><td>3B Q4_K_M</td></tr>
  <tr><td>Jetson Nano</td><td>4 GB (shared CPU/GPU)</td><td>128-core Maxwell GPU</td><td>~10W</td><td>3B Q4_K_M (GPU)</td></tr>
  <tr><td>Raspberry Pi 5</td><td>4 or 8 GB</td><td>4-core ARM Cortex-A76</td><td>~8W</td><td>7B Q4_K_M (slow)</td></tr>
  <tr><td>Android (mid-range)</td><td>4-8 GB</td><td>ARM Mali GPU</td><td>~3W (battery)</td><td>1-3B Q4 via MNN/ONNX</td></tr>
  <tr><td>iPhone 15 (Neural Engine)</td><td>6 GB</td><td>Apple Neural Engine</td><td>~2W (battery)</td><td>3B (Llama via CoreML)</td></tr>
</table>

<h3>2. Raspberry Pi Deployment with llama.cpp</h3>
<pre><code class="language-bash"># On Raspberry Pi 4 (8GB RAM recommended)

# Install build dependencies
sudo apt-get update && sudo apt-get install -y cmake build-essential

# Build llama.cpp with optimisations for ARM
git clone https://github.com/ggerganov/llama.cpp && cd llama.cpp

# For Raspberry Pi 4/5: ARM NEON optimisations
cmake -B build \
  -DGGML_NATIVE=ON \       # Use CPU-specific optimisations (NEON for ARM)
  -DGGML_OPENMP=ON \       # Multi-thread with OpenMP
  -DGGML_RPC=OFF \
  -DCMAKE_BUILD_TYPE=Release

cmake --build build --config Release -j4   # 4 cores on Pi 4

# Download a small model (~2.5 GB for Phi-4-mini Q4_K_M)
wget https://huggingface.co/bartowski/Phi-4-mini-instruct-GGUF/resolve/main/Phi-4-mini-instruct-Q4_K_M.gguf

# Optimised inference for Pi 4
./build/bin/llama-cli \
  --model ./Phi-4-mini-instruct-Q4_K_M.gguf \
  --n-threads 4 \          # Use all 4 cores
  --ctx-size 512 \         # Small context to reduce RAM
  --batch-size 8 \         # Small batch for memory efficiency  
  --mlock \                # Lock model in RAM (prevent SD card thrashing)
  --prompt "Explain Rust in one sentence."

# Expected throughput: ~2-5 tokens/second on Pi 4 with Q4_K_M</code></pre>

<h3>3. WebLLM: Browser-Native AI with WebGPU</h3>
<pre><code class="language-html"><!DOCTYPE html>
<html>
<head>
  <title>Browser AI — No Server Required</title>
  <script type="module">
    import { CreateMLCEngine } from "https://esm.run/@mlc-ai/web-llm";
    
    let engine = null;
    
    async function initModel() {
      const statusEl = document.getElementById("status");
      
      // ── WebLLM: downloads and runs model entirely in browser ─────────────
      // Uses WebGPU for acceleration (Chrome 113+, Edge 113+)
      // First run: downloads model to browser cache (IndexedDB) — ~2GB for Phi-1.5
      engine = await CreateMLCEngine(
        "Phi-1_5-q4f16_1-MLC",   // Small model for browser deployment
        {
          initProgressCallback: (progress) => {
            statusEl.textContent = \`Loading: \${Math.round(progress.progress * 100)}%\`;
          },
        }
      );
      
      statusEl.textContent = "✓ Model loaded — 100% local, no API calls!";
    }
    
    async function generate() {
      if (!engine) {
        alert("Click 'Load Model' first!");
        return;
      }
      
      const prompt    = document.getElementById("prompt").value;
      const outputEl  = document.getElementById("output");
      outputEl.textContent = "";
      
      // Streaming generation directly in the browser
      const stream = await engine.chat.completions.create({
        messages: [{ role: "user", content: prompt }],
        stream: true,
        max_tokens: 200,
      });
      
      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content || "";
        outputEl.textContent += delta;
      }
    }
    
    document.getElementById("loadBtn").onclick   = initModel;
    document.getElementById("generateBtn").onclick = generate;
  </script>
</head>
<body>
  <h1>🌐 Browser AI (WebGPU)</h1>
  <p>This demo runs an LLM entirely in your browser. No server. No API calls. 100% local.</p>
  
  <button id="loadBtn">Load AI Model (~2GB download, cached after first run)</button>
  <p id="status">Model not loaded</p>
  
  <textarea id="prompt" rows="4" cols="60" placeholder="Enter your prompt..."></textarea>
  <br>
  <button id="generateBtn">Generate</button>
  
  <h3>Output:</h3>
  <pre id="output"></pre>
</body>
</html></code></pre>

<h3>4. ONNX Runtime on Jetson Nano</h3>
<pre><code class="language-python"># On Jetson Nano (ARM64 + 128-core Maxwell GPU)
# ONNX Runtime with CUDA + TensorRT providers

import onnxruntime as ort
import numpy as np

def create_jetson_session(model_path: str) -> ort.InferenceSession:
    """
    Configure ONNX Runtime with optimal provider order for Jetson Nano.
    Provider priority: TensorRT (fastest) > CUDA > CPU
    """
    # TensorRT provider: compiles model to TensorRT engine on first run (~2 min)
    # Subsequent runs use cached engine — much faster
    trt_options = {
        "device_id": 0,
        "trt_max_workspace_size": 1 << 30,   # 1GB TensorRT workspace
        "trt_fp16_enable": True,              # FP16 inference on Maxwell GPU
        "trt_engine_cache_enable": True,
        "trt_engine_cache_path": "./trt_cache",
    }
    
    cuda_options = {
        "device_id": 0,
        "cudnn_conv_algo_search": "HEURISTIC",
    }
    
    providers = [
        ("TensorrtExecutionProvider", trt_options),
        ("CUDAExecutionProvider", cuda_options),
        "CPUExecutionProvider",   # Fallback if GPU unavailable
    ]
    
    return ort.InferenceSession(model_path, providers=providers)

# ── Real-time Edge AI Pipeline ─────────────────────────────────────────────
# Camera → ONNX Inference → Decision → Action
import cv2
import time

def real_time_detection_pipeline(
    model_path: str,
    confidence_threshold: float = 0.5,
    target_fps: int = 15,
) -> None:
    """
    Real-time object detection pipeline optimised for Jetson Nano.
    """
    session = create_jetson_session(model_path)
    
    cap = cv2.VideoCapture(0)   # USB camera
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
    
    frame_time = 1.0 / target_fps
    
    while True:
        loop_start = time.perf_counter()
        
        ret, frame = cap.read()
        if not ret:
            break
        
        # Preprocess: resize + normalize
        input_frame = cv2.resize(frame, (640, 640))
        input_array = input_frame.astype(np.float32) / 255.0
        input_array = np.transpose(input_array, (2, 0, 1))   # HWC → CHW
        input_array = np.expand_dims(input_array, 0)          # Add batch dim
        
        # ONNX inference
        infer_start = time.perf_counter()
        outputs = session.run(None, {"images": input_array})
        infer_time_ms = (time.perf_counter() - infer_start) * 1000
        
        # Post-process detections
        detections = outputs[0][0]   # Shape: (N, 6) — x1,y1,x2,y2,conf,cls
        
        for det in detections:
            if det[4] > confidence_threshold:
                x1, y1, x2, y2 = int(det[0]), int(det[1]), int(det[2]), int(det[3])
                cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
        
        # Display FPS and inference time
        cv2.putText(frame, f"{infer_time_ms:.0f}ms  {1000/infer_time_ms:.0f} FPS",
                    (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
        cv2.imshow("Edge AI", frame)
        
        # Maintain target FPS
        elapsed = time.perf_counter() - loop_start
        if elapsed < frame_time:
            time.sleep(frame_time - elapsed)
        
        if cv2.waitKey(1) & 0xFF == ord("q"):
            break
    
    cap.release()
    cv2.destroyAllWindows()</code></pre>`,

  exercises: [
    {
      title: "Build a Browser AI Chrome Extension",
      description: "Create a Chrome extension that adds an AI assistant powered by WebLLM (running 100% in the browser). The extension: (1) adds a side panel that opens when you click the extension icon, (2) loads Phi-1.5-q4f16 on first open (shows download progress bar), (3) on subsequent opens, loads from IndexedDB cache (~2 seconds), (4) allows: 'Summarise this page' (extracts page text via content script), 'Explain selected text' (reads selection), 'Answer a question' (free-form chat). All computation happens in the browser tab — no server, no API calls. Verify with the Network DevTools tab that zero external API requests are made during inference.",
      hint: "Chrome extension manifest v3 with side_panel support. Content script reads document.body.innerText for page content. The WebLLM engine runs in the side panel's JavaScript context. Loading: if (await IndexedDB.has('webllm_model_phi')) { load from cache } else { download and cache }. The WebLLM library (web-llm npm package) handles model caching in IndexedDB automatically. Summarisation prompt: 'Summarise this webpage in 3 bullet points: {page_text[:2000]}'"
    },
    {
      title: "Optimise a Model for Raspberry Pi Deployment",
      description: "Take a 3B GGUF model (Phi-4-mini or Llama-3.2-3B). Systematically test optimisation parameters on a Raspberry Pi (or simulate with CPU-only llama.cpp on your laptop with --n-gpu-layers 0). For each configuration, measure: tokens/second, peak RAM usage, inference latency for a 100-word prompt, and model quality (5 representative prompts, GPT-4 judge score). Test configurations: (A) Q4_K_M + 4 threads + 512 context, (B) Q4_K_M + 4 threads + 2048 context, (C) Q4_0 + 4 threads + 512 context, (D) Q2_K + 4 threads + 512 context, (E) Q4_K_M + 2 threads + 512 context. Create a recommendation: which configuration gives the best quality-speed tradeoff for a Raspberry Pi 4 with 4GB RAM?",
      hint: "Run with CPU-only on your laptop: ./llama-cli --n-gpu-layers 0 --n-threads 4 --ctx-size 512 --model phi4mini-Q4_K_M.gguf --prompt 'test'. Measure tokens/sec from the output (llama.cpp prints 'eval time: Xms, N tokens, X t/s'). RAM: use htop or /proc/PID/status VmRSS field. Expected results: Q4_K_M at 512 context is the recommended default; Q2_K is 30% faster but significantly lower quality; larger context significantly increases RAM."
    }
  ],

  resources: [
    { title: "WebLLM — Browser-Native LLM Inference", url: "https://webllm.mlc.ai/", type: "official" },
    { title: "MLC LLM — Efficient LLM Deployment for Any Platform", url: "https://llm.mlc.ai/", type: "official" },
    { title: "ONNX Runtime — Edge and Mobile", url: "https://onnxruntime.ai/docs/tutorials/mobile/", type: "official" },
    { title: "TensorFlow Lite Guide", url: "https://www.tensorflow.org/lite/guide", type: "official" },
    { title: "Jetson Nano Getting Started", url: "https://developer.nvidia.com/embedded/learn/get-started-jetson-nano-devkit", type: "official" },
    { title: "llama.cpp Android Build Guide", url: "https://github.com/ggerganov/llama.cpp/blob/master/docs/android.md", type: "article" },
    { title: "WebGPU — W3C Specification", url: "https://www.w3.org/TR/webgpu/", type: "official" },
    { title: "MLC-LLM — GitHub Repository", url: "https://github.com/mlc-ai/mlc-llm", type: "github" },
    { title: "Raspberry Pi Documentation", url: "https://www.raspberrypi.com/documentation/", type: "official" },
    { title: "ONNX — Open Neural Network Exchange Docs", url: "https://onnx.ai/onnx/", type: "official" }
  ],

  quiz: [
    {
      question: "WebLLM runs language models entirely in the browser using WebGPU. What is the fundamental difference between WebGPU and WebGL that makes WebGPU suitable for ML inference?",
      options: [
        "WebGPU supports larger textures than WebGL, allowing bigger model weights to be stored",
        "WebGPU exposes compute shaders — general-purpose GPU programs that can execute arbitrary parallel computations like matrix multiplications. WebGL only exposes graphics rendering pipelines (vertex + fragment shaders) that are not designed for general compute",
        "WebGPU is faster than WebGL because it uses Vulkan instead of OpenGL as the underlying API",
        "WebGPU supports FP16 precision while WebGL only supports FP32"
      ],
      answer: 1,
      explanation: "This is the key architectural difference. WebGL was designed for 3D graphics: its pipeline is vertex shader → rasterisation → fragment shader, which maps well to rendering 3D scenes but poorly to ML computations like matrix multiplication. You could abuse fragment shaders to do some compute, but it was hacky and inefficient. WebGPU introduces compute shaders — programs that run in parallel on the GPU without any rendering pipeline involvement. This is the same concept as CUDA kernels, but portable across all GPU vendors (NVIDIA, AMD, Apple Silicon, Intel Arc) and accessible from browsers without plugins. WebGPU compute shaders can implement attention, matrix multiplication, and other ML operations with near-native GPU efficiency, enabling WebLLM to run 1-7B parameter models at 10-40 tokens/second in Chrome."
    }
  ]
};
