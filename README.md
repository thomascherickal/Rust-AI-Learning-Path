# 150-Day Rust + AI + Go Engineering Mastery

A self-paced learning platform that takes you through 150 weekday lessons and projects: Rust, Python, Docker, TensorFlow, PyTorch, Hugging Face, AI engineering, MLOps, LLM and SLM engineering, AI agents, Claude Code, and Go with generative AI. It runs entirely in your browser and installs as an app (PWA). There is no server, no account and no tracking.

**Live app:** https://thomascherickal.github.io/Rust-AI-Learning-Path/

## Quick start

1. Open the live app, or run it locally:
   ```bash
   git clone https://github.com/thomascherickal/Rust-AI-Learning-Path.git
   cd Rust-AI-Learning-Path
   python3 -m http.server 8765   # or ./launch.sh, which also opens your browser
   ```
2. Go to http://localhost:8765. The app uses ES modules and fetches its lessons as JSON, so it must be served over HTTP; opening `index.html` from disk will not work.
3. To install it, use your browser's **Install app** button (Chrome, Edge) or **Share › Add to Home Screen** (Safari).

```mermaid
flowchart LR
  A[Open the app]:::step --> B[Today's lesson on the dashboard]:::step
  B --> C[Read theory, run code, do exercises]:::work
  C --> D[Take the quiz and write notes]:::work
  D --> E[Mark the day complete]:::done
  E --> F[Progress and streak update]:::done
  classDef step fill:#b7410e,stroke:#7a2a08,color:#ffffff
  classDef work fill:#1e40af,stroke:#172f7a,color:#ffffff
  classDef done fill:#046049,stroke:#03402f,color:#ffffff
```

## What you get

- **150 days in 12 phases**: 82 lessons and 68 hands-on projects, scheduled Monday to Friday from a start date you choose.
- **Every day** has objectives, theory, a project brief, runnable code, exercises, a quiz and curated resources.
- **Progress tracking**: completed days, quiz scores, a daily streak and per-phase progress bars.
- **Notes**: a general notes page and a note box on every lesson, all kept in your browser.
- **Search** across every day, a **resource library** (16 collections) and 23 technology cards.
- **Schedule**: change the start date in the app and preview the new calendar; on weekdays at 12:00 it reminds you of today's lesson while the app is open.
- **Light and dark themes**, a mobile sidebar, and **offline use** once installed.

### The 12 phases

| Phase | Days | Focus |
| --- | --- | --- |
| 1 | 1–15 | Foundations: Rust, Python, Docker, TensorFlow, PyTorch |
| 2 | 16–28 | AI + Rust for ML: Hugging Face, Candle, Burn, SLMs |
| 3 | 29–40 | AI engineering and GCP: RAG, agents, LLMOps |
| 4 | 41–60 | Operations and design patterns: algorithms, system design, DevOps, MLOps, AIOps, DataOps, GitOps, SecOps |
| 5 | 61–70 | LLM engineering |
| 6 | 71–75 | SLM engineering and deployment |
| 7 | 76–80 | Local LLM deployment |
| 8 | 81–90 | Interview prep, portfolio and career launch |
| 9 | 91–100 | AI agents |
| 10 | 101–105 | Claude Code |
| 11 | 106–135 | Go and generative AI |
| 12 | 136–150 | Final capstones |

## How it works

```mermaid
flowchart TB
  H[index.html]:::shell --> APP[scripts/app.js]:::code
  APP --> SYL[data/syllabus.json<br/>start date, phases, 150 days]:::data
  APP --> RES[data/resources.json]:::data
  APP --> R[router.js<br/>hash routes]:::code
  R --> V[view-*.js<br/>dashboard, phase, day, resources, notes]:::code
  V --> CL[content-loader.js]:::code --> DAY[content/day-NN.json]:::data
  V --> ST[storage*.js]:::code --> LS[(localStorage)]:::store
  SW[sw.js]:::code -.caches.-> H
  classDef shell fill:#b7410e,stroke:#7a2a08,color:#ffffff
  classDef code fill:#1e40af,stroke:#172f7a,color:#ffffff
  classDef data fill:#8a4a0a,stroke:#5c3107,color:#ffffff
  classDef store fill:#046049,stroke:#03402f,color:#ffffff
```

- `index.html` is the app shell. `scripts/` holds plain ES modules, each at most 100 lines.
- `data/syllabus.json` defines the start date, phases, technology cards and the 150-day outline. `content/day-NN.json` holds each day's full lesson and is fetched only when you open that day.
- Progress, notes and preferences are saved in `localStorage` on your device; nothing is sent anywhere.
- `sw.js` and `pwa-register.js` make it installable and available offline; `manifest.webmanifest` and `icons/` hold the app details and icons.

## Project layout

```
index.html             App shell
manifest.webmanifest   PWA manifest
sw.js, pwa-register.js Service worker and its registration
scripts/               App modules (router, views, renderers, storage, scheduler, search)
data/                  syllabus.json and resources.json
content/               day-01.json … day-150.json
styles/                main.css, components.css, animations.css
icons/                 App icons (SVG, 180, 192, 512, maskable)
tests/                 node:test + jsdom suites
tools/check-lines.cjs  Fails if a code file is over 100 lines
launch.sh              Starts a local server on port 8765 and opens the browser
update_dates.py        Sets a new course start date
deployment.md          Detailed deployment and cron guide
```

## Changing the start date

Use the schedule button in the app, or from the command line:

```bash
python3 update_dates.py --start 2026-09-01 --preview   # show the new calendar
python3 update_dates.py --start 2026-09-01             # write it to data/syllabus.json
```

Weekends are skipped, so 150 lessons take 30 weeks.

## Development

Requires Node 22 or later.

```bash
npm ci
npm run check:lines     # every code file is at most 100 lines
npm test                # run the tests
npm run test:coverage   # tests with 100% line, branch and function coverage required
```

```mermaid
flowchart LR
  P[Push or pull request]:::start --> T[PWA tests workflow<br/>line limit + 100% coverage]:::check
  T -->|main only| D[Deploy to GitHub Pages workflow]:::ship
  D --> L[Live app]:::live
  classDef start fill:#374151,stroke:#1f2937,color:#ffffff
  classDef check fill:#1e40af,stroke:#172f7a,color:#ffffff
  classDef ship fill:#b7410e,stroke:#7a2a08,color:#ffffff
  classDef live fill:#046049,stroke:#03402f,color:#ffffff
```

Every push to `main` is published to GitHub Pages by `.github/workflows/pages.yml`. `.github/workflows/pwa-tests.yml` runs the line check and the coverage suite on every push and pull request.

## License

MIT © Thomas Cherickal. See [LICENSE](LICENSE).
