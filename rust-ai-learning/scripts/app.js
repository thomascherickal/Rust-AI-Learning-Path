// ═══════════════════════════════════════════════════════════════
// APP.JS — Main SPA Controller
// Entry point: orchestrates routing, views, and global state
// ═══════════════════════════════════════════════════════════════

import { SYLLABUS, PHASES, TECH_CARDS } from '../data/syllabus.js';
import * as storage from './storage.js';
import { saveStartDate, clearStartDate, getStartDate } from './storage.js';
import { getTodayLesson, getCurrentDay, getNextDay, getPrevDay,
         getDaysForPhase, getThisWeekDays, humanDate, shortDate,
         relativeDate, isToday, isInPast, setupNoonCheck, applyStartDate } from './scheduler.js';
import { loadDayContent, renderDayContent } from './content-loader.js';
import {
  showToast, setBreadcrumb, showView, setActiveNav,
  initMobileSidebar, initThemeToggle, celebrateComplete, scrollToTop
} from './ui.js';

// ── State ──
let currentDayNum = null;
let currentView = 'dashboard';
let quizAnswers = {}; // track which quiz questions answered this session

// ── Init ──
document.addEventListener('DOMContentLoaded', async () => {
  // Apply theme
  initThemeToggle(storage.getTheme, storage.saveTheme);

  // Mobile sidebar
  initMobileSidebar();

  // Schedule modal
  setupScheduleModal();

  // Register global callbacks (used by inline handlers in content)
  window.__toggleComplete = toggleComplete;
  window.__setObjCheck = (day, idx, checked) => storage.setObjCheck(day, idx, checked);
  window.__saveNote = (day, text) => storage.saveNote(day, text);
  window.__navToDay = navigateToDay;
  window.__answerQuiz = handleQuizAnswer;

  // Setup sidebar navigation
  setupNavigation();

  // Setup search
  setupSearch();

  // Setup noon notification
  setupNoonCheck((lesson) => {
    showToast(`📚 Noon Digest: Today's lesson — "${lesson.title}"`, 'info', 8000);
  });

  // Expose syllabus ref for schedule modal
  window.__syllabusRef = { SYLLABUS };

  // Handle hash routing on load
  handleHash();
  window.addEventListener('hashchange', handleHash);

  // Update top-level UI
  updateProgressUI();
  updateStreakUI();
  updateTodayBadge();

  // Show welcome toast if first visit
  const lastVisit = storage.getLastVisit();
  if (!lastVisit) {
    setTimeout(() => showToast('🐹 Welcome to your 150-Day Rust + AI + Go journey! Learn any stage at any time!', 'success', 6000), 500);
  }
});

// ── Hash Router ──
function handleHash() {
  const hash = window.location.hash.replace('#', '') || '/dashboard';
  const parts = hash.split('/').filter(Boolean);

  if (!parts.length || parts[0] === 'dashboard') {
    navigateToDashboard();
  } else if (parts[0] === 'phase' && parts[1]) {
    navigateToPhase(parseInt(parts[1]));
  } else if (parts[0] === 'day' && parts[1]) {
    navigateToDay(parseInt(parts[1]));
  } else if (parts[0] === 'resources') {
    navigateToResources();
  } else if (parts[0] === 'notes') {
    navigateToNotes();
  } else {
    navigateToDashboard();
  }
}

// ── Navigation Setup ──
function setupNavigation() {
  document.getElementById('navDashboard')?.addEventListener('click', () => {
    window.location.hash = '/dashboard';
  });
  document.getElementById('navPhase1')?.addEventListener('click', () => {
    window.location.hash = '/phase/1';
  });
  document.getElementById('navPhase2')?.addEventListener('click', () => {
    window.location.hash = '/phase/2';
  });
  document.getElementById('navPhase3')?.addEventListener('click', () => {
    window.location.hash = '/phase/3';
  });
  document.getElementById('navPhase4')?.addEventListener('click', () => {
    window.location.hash = '/phase/4';
  });
  document.getElementById('navPhase5')?.addEventListener('click', () => {
    window.location.hash = '/phase/5';
  });
  document.getElementById('navPhase6')?.addEventListener('click', () => {
    window.location.hash = '/phase/6';
  });
  document.getElementById('navPhase7')?.addEventListener('click', () => {
    window.location.hash = '/phase/7';
  });
  document.getElementById('navPhase8')?.addEventListener('click', () => {
    window.location.hash = '/phase/8';
  });
  document.getElementById('navPhase9')?.addEventListener('click', () => {
    window.location.hash = '/phase/9';
  });
  document.getElementById('navPhase10')?.addEventListener('click', () => {
    window.location.hash = '/phase/10';
  });
  document.getElementById('navPhase11')?.addEventListener('click', () => {
    window.location.hash = '/phase/11';
  });
  document.getElementById('navPhase12')?.addEventListener('click', () => {
    window.location.hash = '/phase/12';
  });
  document.getElementById('navResources')?.addEventListener('click', () => {
    window.location.hash = '/resources';
  });
  document.getElementById('navNotes')?.addEventListener('click', () => {
    window.location.hash = '/notes';
  });

  // Dashboard action buttons
  document.getElementById('startTodayBtn')?.addEventListener('click', () => {
    const today = getTodayLesson() || getCurrentDay();
    if (today) window.location.hash = `/day/${today.day}`;
  });

  document.getElementById('viewSyllabusBtn')?.addEventListener('click', () => {
    window.location.hash = '/phase/1';
  });

  document.getElementById('goTodayBtn')?.addEventListener('click', () => {
    const today = getTodayLesson() || getCurrentDay();
    if (today) window.location.hash = `/day/${today.day}`;
  });
}

// ── Views ──

// DASHBOARD
function navigateToDashboard() {
  currentView = 'dashboard';
  showView('dashboard');
  setActiveNav('navDashboard');
  setBreadcrumb('Dashboard');
  renderDashboard();
}

function renderDashboard() {
  renderTechGrid();
  renderWeekCalendar();
  renderActivityFeed();
  updateProgressUI();
}

function renderTechGrid() {
  const grid = document.getElementById('techGrid');
  if (!grid) return;
  grid.innerHTML = TECH_CARDS.map((card, i) => `
    <div class="tech-card anim-fade-up delay-${(i % 4) * 100}" style="--card-accent:${card.accent}"
         onclick="navigateToCategory('${card.pill}')">
      <span class="tech-icon">${card.icon}</span>
      <div class="tech-name">${card.name}</div>
      <div class="tech-desc">${card.desc}</div>
    </div>`).join('');
}

function renderWeekCalendar() {
  const container = document.getElementById('weekCalendar');
  if (!container) return;

  const days = getThisWeekDays();
  const weekDayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

  if (!days.length) {
    container.innerHTML = '<p class="empty-state">No lessons this week. Check back Monday!</p>';
    return;
  }

  // Fill in all 5 weekdays
  container.innerHTML = weekDayNames.map((wdn, i) => {
    const lesson = days.find(d => d.weekday.startsWith(wdn.slice(0,3).toLowerCase())
      || d.weekday.toLowerCase().startsWith(wdn.toLowerCase()));
    if (!lesson) {
      return `<div class="day-chip" style="opacity:0.4">
        <div class="chip-day">${wdn}</div>
        <div class="chip-num">—</div>
        <div class="chip-type" style="color:var(--txt-muted)">No lesson</div>
      </div>`;
    }
    const done = storage.isCompleted(lesson.day);
    const today = isToday(lesson.date);
    const isProj = lesson.type === 'project';

    return `<div class="day-chip ${today ? 'today' : ''} ${done ? 'completed' : ''} ${isProj ? 'project' : ''}"
      onclick="window.location.hash='/day/${lesson.day}'">
      ${done ? '<span class="chip-badge done-badge">✓</span>' : ''}
      ${isProj && !done ? '<span class="chip-badge project-badge">P</span>' : ''}
      <div class="chip-day">${lesson.weekday.slice(0,3)}</div>
      <div class="chip-num">${lesson.day}</div>
      <div class="chip-type">${isProj ? '🏗️ Project' : '📖 Lesson'}</div>
    </div>`;
  }).join('');
}

function renderActivityFeed() {
  const feed = document.getElementById('activityFeed');
  if (!feed) return;

  const activity = storage.getActivity().slice(0, 8);
  if (!activity.length) {
    feed.innerHTML = '<p class="empty-state">No activity yet. Start learning today! 🚀</p>';
    return;
  }

  const icons = { complete: '✅', visit: '👁', quiz: '🧩' };
  feed.innerHTML = activity.map(a => {
    const day = SYLLABUS.find(d => d.day === a.day);
    const timeAgo = formatTimeAgo(a.ts);
    return `<div class="activity-item anim-fade-up">
      <div class="activity-icon">${icons[a.type] || '📖'}</div>
      <div class="activity-text">
        <div class="activity-title">${
          a.type === 'complete' ? `Completed Day ${a.day}: ${day?.shortTitle || ''}` :
          a.type === 'visit'    ? `Visited Day ${a.day}: ${day?.shortTitle || ''}` :
          `Took quiz for Day ${a.day}`
        }</div>
        <div class="activity-time">${timeAgo}</div>
      </div>
    </div>`;
  }).join('');
}

// PHASE VIEW
function navigateToPhase(phaseNum) {
  currentView = 'phase';
  showView('phase');
  const navIds = { 1: 'navPhase1', 2: 'navPhase2', 3: 'navPhase3', 4: 'navPhase4', 5: 'navPhase5', 6: 'navPhase6', 7: 'navPhase7', 8: 'navPhase8', 9: 'navPhase9', 10: 'navPhase10', 11: 'navPhase11', 12: 'navPhase12' };
  setActiveNav(navIds[phaseNum] || 'navPhase1');
  setBreadcrumb('Curriculum', `Phase ${phaseNum}`);
  renderPhaseView(phaseNum);
}

function renderPhaseView(phaseNum) {
  const phase = PHASES[phaseNum];
  const days = getDaysForPhase(phaseNum);
  const completed = days.filter(d => storage.isCompleted(d.day)).length;
  const pct = days.length ? Math.round((completed / days.length) * 100) : 0;

  // Phase header
  const header = document.getElementById('phaseHeader');
  if (header) {
    header.innerHTML = `
      <div class="phase-progress-bar">
        <span class="phase-prog-label">${phase.icon} ${phase.title}</span>
        <div class="phase-prog-track"><div class="phase-prog-fill" style="width:${pct}%"></div></div>
        <span class="phase-prog-pct">${pct}%</span>
      </div>
      <h2 class="phase-title" style="background:${phase.gradient};-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">
        ${phase.title}
      </h2>
      <p class="phase-description">${phase.description}</p>
    `;
  }

  // Day grid
  const grid = document.getElementById('dayGrid');
  if (!grid) return;

  grid.innerHTML = days.map((day, i) => {
    const done = storage.isCompleted(day.day);
    const today = isToday(day.date);
    const past = isInPast(day.date);

    return `
      <div class="day-card ${done ? 'completed' : ''} ${day.type === 'project' ? 'project-day' : ''} anim-fade-up delay-${(i % 5) * 100}"
           style="--card-accent:${phase.gradient};cursor:pointer"
           onclick="window.location.hash='/day/${day.day}'"
           role="button" tabindex="0"
           aria-label="Day ${day.day}: ${day.title}">
        <div class="day-card-header">
          <span class="day-num">Day ${day.day} · ${day.weekday.slice(0,3)} ${shortDate(day.date)}</span>
          <span class="day-type-badge ${day.type}">${day.type === 'project' ? '🏗️ Project' : '📖 Lesson'}</span>
        </div>
        <div class="day-card-title">${day.title}</div>
        <div class="day-card-topics">
          ${day.topics.slice(0,4).map(t => `<span class="topic-tag">${t}</span>`).join('')}
          ${day.topics.length > 4 ? `<span class="topic-tag">+${day.topics.length - 4}</span>` : ''}
        </div>
        <div class="day-card-footer">
          <span class="day-date ${today ? 'neon-rust' : ''}" style="${today ? 'color:var(--clr-rust-light)' : ''}">
            ${today ? '⚡ Today' : relativeDate(day.date)}
          </span>
          <span class="day-time">⏱ ${day.estimatedTime}</span>
          <span class="day-status">
            ${done ? '✅' : today ? '🔥' : '○'}
          </span>
        </div>
      </div>`;
  }).join('');
}

// DAY VIEW
async function navigateToDay(dayNum) {
  currentDayNum = dayNum;
  currentView = 'day';
  showView('day');
  scrollToTop();

  const dayMeta = SYLLABUS.find(d => d.day === dayNum);
  if (!dayMeta) {
    showToast(`Day ${dayNum} not found`, 'error');
    navigateToDashboard();
    return;
  }

  setActiveNav(
    dayMeta.phase === 1 ? 'navPhase1' :
    dayMeta.phase === 2 ? 'navPhase2' :
    dayMeta.phase === 3 ? 'navPhase3' :
    dayMeta.phase === 4 ? 'navPhase4' :
    dayMeta.phase === 5 ? 'navPhase5' :
    dayMeta.phase === 6 ? 'navPhase6' :
    dayMeta.phase === 7 ? 'navPhase7' :
    dayMeta.phase === 8 ? 'navPhase8' :
    dayMeta.phase === 9 ? 'navPhase9' :
    dayMeta.phase === 10 ? 'navPhase10' :
    dayMeta.phase === 11 ? 'navPhase11' : 'navPhase12'
  );
  setBreadcrumb(`Phase ${dayMeta.phase}`, `Day ${dayNum}`, dayMeta.shortTitle);
  storage.logPageVisit(dayNum);

  // Render immediately — no fake loading delay
  const area = document.getElementById('dayContentArea');
  const content = await loadDayContent(dayNum);

  // Attach prev/next to content object
  if (content) {
    const prev = getPrevDay(dayNum);
    const next = getNextDay(dayNum);
    content.prevDay = prev ? { day: prev.day, shortTitle: prev.shortTitle } : null;
    content.nextDay = next ? { day: next.day, shortTitle: next.shortTitle } : null;
  }

  if (area) {
    renderDayContent(content, area, storage);
  }

  // Update progress
  updateProgressUI();
}

// RESOURCES VIEW
function navigateToResources() {
  currentView = 'resources';
  showView('resources');
  setActiveNav('navResources');
  setBreadcrumb('Resource Library');
  renderResources();
}

function renderResources() {
  const container = document.getElementById('resourcesContainer');
  if (!container) return;

  const categories = [
    {
      title: '🦀 Rust Official Resources',
      resources: [
        { title: 'The Rust Programming Language Book', url: 'https://doc.rust-lang.org/book/', type: 'official' },
        { title: 'Rust by Example', url: 'https://doc.rust-lang.org/rust-by-example/', type: 'official' },
        { title: 'Rustlings Exercises', url: 'https://github.com/rust-lang/rustlings', type: 'tool' },
        { title: 'The Async Book', url: 'https://rust-lang.github.io/async-book/', type: 'official' },
        { title: 'The Rustonomicon (Unsafe Rust)', url: 'https://doc.rust-lang.org/nomicon/', type: 'official' },
        { title: 'Tokio Tutorial', url: 'https://tokio.rs/tokio/tutorial', type: 'official' },
        { title: 'Axum Documentation', url: 'https://docs.rs/axum/latest/axum/', type: 'official' },
        { title: 'Zero To Production In Rust (Book)', url: 'https://www.zero2prod.com/', type: 'book' },
        { title: 'Jon Gjengset — Rust Deep Dives (YouTube)', url: 'https://www.youtube.com/@jonhoo', type: 'video' },
        { title: 'HuggingFace Candle — Rust ML Framework', url: 'https://github.com/huggingface/candle', type: 'official' },
        { title: 'mistral.rs — Rust Inference Engine', url: 'https://github.com/EricLBuehler/mistral.rs', type: 'official' },
      ]
    },
    {
      title: '🤖 AI Engineering & LLM Resources',
      resources: [
        { title: 'LangChain Documentation', url: 'https://python.langchain.com/docs/', type: 'official' },
        { title: 'LangGraph Documentation', url: 'https://langchain-ai.github.io/langgraph/', type: 'official' },
        { title: 'LiteLLM — Unified LLM Router', url: 'https://docs.litellm.ai/', type: 'official' },
        { title: 'RAGAS — RAG Evaluation Framework', url: 'https://docs.ragas.io/', type: 'official' },
        { title: 'Langfuse — LLM Observability', url: 'https://langfuse.com/docs', type: 'tool' },
        { title: 'Guardrails AI Documentation', url: 'https://docs.guardrailsai.com/', type: 'official' },
        { title: 'Instructor — Structured LLM Output', url: 'https://python.useinstructor.com/', type: 'tool' },
        { title: 'Prompt Engineering Guide (DAIR.AI)', url: 'https://www.promptingguide.ai/', type: 'article' },
        { title: 'Andrej Karpathy — Neural Networks: Zero to Hero', url: 'https://www.youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ', type: 'video' },
        { title: 'Chip Huyen — Designing ML Systems', url: 'https://huyenchip.com/', type: 'book' },
        { title: 'The Full Stack LLM Bootcamp', url: 'https://fullstackdeeplearning.com/llm-bootcamp/', type: 'course' },
      ]
    },
    {
      title: '🧠 SLM Engineering & Fine-Tuning Resources',
      resources: [
        { title: 'Hugging Face PEFT Documentation', url: 'https://huggingface.co/docs/peft', type: 'official' },
        { title: 'TRL — Transformer Reinforcement Learning', url: 'https://huggingface.co/docs/trl', type: 'official' },
        { title: 'Unsloth — 2x Faster Fine-Tuning', url: 'https://github.com/unslothai/unsloth', type: 'tool' },
        { title: 'vLLM — PagedAttention Serving', url: 'https://docs.vllm.ai/', type: 'official' },
        { title: 'Text Generation Inference (TGI)', url: 'https://huggingface.co/docs/text-generation-inference', type: 'official' },
        { title: 'LM Evaluation Harness — EleutherAI', url: 'https://github.com/EleutherAI/lm-evaluation-harness', type: 'tool' },
        { title: 'HELM — Stanford Evaluation Framework', url: 'https://crfm.stanford.edu/helm/', type: 'official' },
        { title: 'Hugging Face Open LLM Leaderboard', url: 'https://huggingface.co/open-llm-leaderboard', type: 'tool' },
        { title: 'AutoAWQ — Quantization Library', url: 'https://github.com/casparai/AutoAWQ', type: 'tool' },
        { title: 'GGUF Format Specification', url: 'https://github.com/ggerganov/llama.cpp/blob/master/docs/gguf.md', type: 'official' },
      ]
    },
    {
      title: '🏠 Local LLM Resources',
      resources: [
        { title: 'Ollama Official Documentation', url: 'https://ollama.com/docs', type: 'official' },
        { title: 'llama.cpp — C/C++ Inference Engine', url: 'https://github.com/ggerganov/llama.cpp', type: 'official' },
        { title: 'LM Studio — Local Model GUI', url: 'https://lmstudio.ai/', type: 'tool' },
        { title: 'Open WebUI — Self-Hosted Chat UI', url: 'https://docs.openwebui.com/', type: 'official' },
        { title: 'AnythingLLM — Private Document Q&A', url: 'https://anythingllm.com/', type: 'tool' },
        { title: 'nomic-embed-text — Local Embeddings', url: 'https://www.nomic.ai/blog/posts/nomic-embed-text-v1', type: 'article' },
        { title: 'ChromaDB Documentation', url: 'https://docs.trychroma.com/', type: 'official' },
        { title: 'WebLLM — In-Browser LLM Inference', url: 'https://webllm.mlc.ai/', type: 'official' },
        { title: 'LocalLLaMA Subreddit', url: 'https://www.reddit.com/r/LocalLLaMA/', type: 'article' },
        { title: 'Continue.dev — Local AI Code Assistant', url: 'https://docs.continue.dev/', type: 'official' },
      ]
    },
    {
      title: '🔥 PyTorch & Deep Learning Resources',
      resources: [
        { title: 'PyTorch Official Tutorials', url: 'https://pytorch.org/tutorials/', type: 'official' },
        { title: 'PyTorch Lightning Docs', url: 'https://lightning.ai/docs/pytorch/stable/', type: 'official' },
        { title: 'Hugging Face Transformers Docs', url: 'https://huggingface.co/docs/transformers', type: 'official' },
        { title: 'fast.ai Practical Deep Learning', url: 'https://course.fast.ai/', type: 'course' },
        { title: 'Triton — GPU Programming in Python', url: 'https://triton-lang.org/', type: 'official' },
        { title: 'Sebastian Raschka — LLM Courses (GitHub)', url: 'https://github.com/rasbt', type: 'article' },
      ]
    },
    {
      title: '🧠 TensorFlow Resources',
      resources: [
        { title: 'TensorFlow Official Tutorials', url: 'https://www.tensorflow.org/tutorials', type: 'official' },
        { title: 'Keras Documentation', url: 'https://keras.io/', type: 'official' },
        { title: 'TFX — TensorFlow Extended', url: 'https://www.tensorflow.org/tfx', type: 'official' },
        { title: 'Machine Learning Crash Course (Google)', url: 'https://developers.google.com/machine-learning/crash-course', type: 'course' },
      ]
    },
    {
      title: '🐍 Advanced Python Resources',
      resources: [
        { title: 'Python Official Docs', url: 'https://docs.python.org/3/', type: 'official' },
        { title: 'Real Python — Advanced Topics', url: 'https://realpython.com/', type: 'article' },
        { title: 'Python Asyncio Docs', url: 'https://docs.python.org/3/library/asyncio.html', type: 'official' },
        { title: 'mypy Type Checker', url: 'https://mypy.readthedocs.io/', type: 'tool' },
        { title: 'Pydantic v2 Documentation', url: 'https://docs.pydantic.dev/', type: 'official' },
        { title: 'Fluent Python (Book)', url: 'https://www.oreilly.com/library/view/fluent-python-2nd/9781492056348/', type: 'book' },
      ]
    },
    {
      title: '⚡ Algorithms & System Design Resources',
      resources: [
        { title: 'NeetCode — Algorithm Patterns (YouTube)', url: 'https://www.youtube.com/@NeetCode', type: 'video' },
        { title: 'CP-Algorithms — Competitive Programming Reference', url: 'https://cp-algorithms.com/', type: 'article' },
        { title: 'The Competitive Programmer\'s Handbook (Free PDF)', url: 'https://cses.fi/book/book.pdf', type: 'book' },
        { title: 'Designing Data-Intensive Applications (Kleppmann)', url: 'https://dataintensive.net/', type: 'book' },
        { title: 'System Design Interview Vol 1 & 2 (Alex Xu)', url: 'https://bytebytego.com/', type: 'book' },
        { title: 'LeetCode — Practice Platform', url: 'https://leetcode.com/', type: 'tool' },
        { title: 'petgraph — Rust Graph Library', url: 'https://docs.rs/petgraph', type: 'official' },
      ]
    },
    {
      title: '🔄 DevOps, CI/CD & MLOps Resources',
      resources: [
        { title: 'GitHub Actions Documentation', url: 'https://docs.github.com/en/actions', type: 'official' },
        { title: 'Terraform Documentation', url: 'https://developer.hashicorp.com/terraform/docs', type: 'official' },
        { title: 'MLflow Documentation', url: 'https://mlflow.org/docs/latest/', type: 'official' },
        { title: 'DVC — Data Version Control', url: 'https://dvc.org/doc', type: 'official' },
        { title: 'Feast Feature Store Docs', url: 'https://docs.feast.dev/', type: 'official' },
        { title: 'Evidently AI — Drift Monitoring', url: 'https://docs.evidentlyai.com/', type: 'official' },
        { title: 'Made With ML — MLOps Curriculum', url: 'https://madewithml.com/', type: 'course' },
      ]
    },
    {
      title: '🗄️ AIOps & DataOps Resources',
      resources: [
        { title: 'Apache Airflow Documentation', url: 'https://airflow.apache.org/docs/', type: 'official' },
        { title: 'dbt Documentation', url: 'https://docs.getdbt.com/', type: 'official' },
        { title: 'Great Expectations Documentation', url: 'https://docs.greatexpectations.io/', type: 'official' },
        { title: 'DataHub — Data Catalog', url: 'https://datahubproject.io/docs/', type: 'official' },
        { title: 'Prophet — Forecasting Library by Meta', url: 'https://facebook.github.io/prophet/', type: 'official' },
      ]
    },
    {
      title: '🔱 GitOps & Platform Engineering Resources',
      resources: [
        { title: 'ArgoCD Documentation', url: 'https://argo-cd.readthedocs.io/', type: 'official' },
        { title: 'Flux Documentation', url: 'https://fluxcd.io/flux/', type: 'official' },
        { title: 'Argo Rollouts — Progressive Delivery', url: 'https://argoproj.github.io/rollouts/', type: 'official' },
        { title: 'Backstage — Internal Developer Platform', url: 'https://backstage.io/docs/', type: 'official' },
        { title: 'kind — Local Kubernetes Clusters', url: 'https://kind.sigs.k8s.io/', type: 'tool' },
      ]
    },
    {
      title: '🛡️ Cybersecurity & SecOps Resources',
      resources: [
        { title: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/', type: 'official' },
        { title: 'Trivy — Container & Filesystem Scanner', url: 'https://aquasecurity.github.io/trivy/', type: 'tool' },
        { title: 'Snyk — Developer Security Platform', url: 'https://docs.snyk.io/', type: 'tool' },
        { title: 'OWASP ZAP — Dynamic Security Testing', url: 'https://www.zaproxy.org/', type: 'tool' },
        { title: 'Cosign / Sigstore — Image Signing', url: 'https://docs.sigstore.dev/', type: 'official' },
        { title: 'HashiCorp Vault Documentation', url: 'https://developer.hashicorp.com/vault/docs', type: 'official' },
        { title: 'Falco — Runtime Security', url: 'https://falco.org/docs/', type: 'official' },
      ]
    },
    {
      title: '🎨 ML & AI Design Patterns Resources',
      resources: [
        { title: "ML Design Patterns (O'Reilly — Lakshmanan et al.)", url: 'https://www.oreilly.com/library/view/machine-learning-design/9781098115777/', type: 'book' },
        { title: 'Google Cloud ML Design Patterns Blog', url: 'https://cloud.google.com/blog/topics/developers-practitioners/ml-design-patterns', type: 'article' },
        { title: 'LangChain Expression Language (LCEL) Docs', url: 'https://python.langchain.com/docs/expression_language/', type: 'official' },
        { title: 'LiteLLM Router & Fallback Docs', url: 'https://docs.litellm.ai/docs/routing', type: 'official' },
      ]
    },
    {
      title: '🚀 Career Launch Resources',
      resources: [
        { title: 'ML Interview Handbook — Chip Huyen (free)', url: 'https://huyenchip.com/ml-interviews-book/', type: 'book' },
        { title: 'Levels.fyi — Compensation Benchmarking', url: 'https://www.levels.fyi/', type: 'tool' },
        { title: 'Pramp — Free Mock Technical Interviews', url: 'https://www.pramp.com/', type: 'tool' },
        { title: 'Interviewing.io — Anonymous Mock Interviews', url: 'https://interviewing.io/', type: 'tool' },
        { title: 'Glassdoor — Salary & Interview Reviews', url: 'https://www.glassdoor.com/', type: 'tool' },
        { title: 'Patrick McKenzie on Salary Negotiation', url: 'https://www.kalzumeus.com/2012/01/23/salary-negotiation/', type: 'article' },
        { title: 'The Tech Resume — Gergely Orosz', url: 'https://thetechresume.com/', type: 'book' },
        { title: 'GitHub Pages Documentation', url: 'https://docs.github.com/en/pages', type: 'official' },
        { title: 'Hashnode — Technical Blogging Platform', url: 'https://hashnode.com/', type: 'tool' },
        { title: 'Hugging Face Spaces — Free AI Demo Hosting', url: 'https://huggingface.co/docs/hub/spaces', type: 'official' },
        { title: 'AI Engineer Summit — Annual Conference', url: 'https://www.ai.engineer/', type: 'official' },
        { title: 'Eugene Yan — ML in Production Blog', url: 'https://eugeneyan.com/', type: 'article' },
      ]
    },
    {
      title: '🕸️ AI Agents Resources',
      resources: [
        { title: 'ReAct: Synergizing Reasoning and Acting in LLMs (Paper)', url: 'https://arxiv.org/abs/2210.03629', type: 'article' },
        { title: 'Reflexion: Verbal Reinforcement Learning (Paper)', url: 'https://arxiv.org/abs/2303.11366', type: 'article' },
        { title: 'Tree of Thoughts: Deliberate Problem Solving (Paper)', url: 'https://arxiv.org/abs/2305.10601', type: 'article' },
        { title: 'CrewAI Documentation', url: 'https://docs.crewai.com/', type: 'official' },
        { title: 'AutoGen — Microsoft Multi-Agent Framework', url: 'https://microsoft.github.io/autogen/', type: 'official' },
        { title: 'LangGraph — Stateful Multi-Actor Applications', url: 'https://langchain-ai.github.io/langgraph/', type: 'official' },
        { title: 'Cognitive Architectures for Language Agents (CoALA)', url: 'https://arxiv.org/abs/2309.02427', type: 'article' },
        { title: 'Langfuse — Agent Tracing & Observability', url: 'https://langfuse.com/docs', type: 'official' },
        { title: 'Playwright Documentation — Browser Automation', url: 'https://playwright.dev/docs/intro', type: 'official' },
        { title: 'Anthropic — Building Effective Agents', url: 'https://www.anthropic.com/research/building-effective-agents', type: 'article' },
      ]
    },
    {
      title: '🌀 Claude Code & Loop Engineering Resources',
      resources: [
        { title: 'Claude Code Overview — Official Docs', url: 'https://docs.claude.com/en/docs/claude-code/overview', type: 'official' },
        { title: 'Claude Code Subagents', url: 'https://docs.claude.com/en/docs/claude-code/sub-agents', type: 'official' },
        { title: 'Claude Code Skills', url: 'https://docs.claude.com/en/docs/claude-code/skills', type: 'official' },
        { title: 'Claude Code Hooks Reference', url: 'https://docs.claude.com/en/docs/claude-code/hooks', type: 'official' },
        { title: 'Claude Code Settings Reference', url: 'https://docs.claude.com/en/docs/claude-code/settings', type: 'official' },
        { title: 'Claude Code CLI Reference', url: 'https://docs.claude.com/en/docs/claude-code/cli-reference', type: 'official' },
        { title: 'Model Context Protocol — Specification', url: 'https://modelcontextprotocol.io/introduction', type: 'official' },
        { title: 'GitHub MCP Server — Official Repo', url: 'https://github.com/github/github-mcp-server', type: 'tool' },
        { title: 'anthropics/claude-code — GitHub Repository', url: 'https://github.com/anthropics/claude-code', type: 'official' },
        { title: 'Anthropic Engineering Blog', url: 'https://www.anthropic.com/engineering', type: 'article' },
      ]
    },
  ];


  container.innerHTML = `
    <div class="phase-header">
      <h1 class="phase-title" style="background:var(--grad-hero);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">
        📚 Resource Library
      </h1>
      <p class="phase-description">All live links, books, tools, and references for the full 150-day curriculum across all 12 phases. Click any link to open in a new tab.</p>
    </div>
    ${categories.map(cat => `
      <div class="resource-category">
        <h2 class="resource-category-title">${cat.title}</h2>
        <div class="resource-grid">
          ${cat.resources.map(r => `
            <a href="${r.url}" target="_blank" rel="noopener noreferrer" class="resource-link">
              <span class="resource-type ${r.type}">${r.type}</span>
              <span>${r.title}</span>
              <span style="margin-left:auto;color:var(--txt-muted);font-size:0.7rem">↗</span>
            </a>`).join('')}
        </div>
      </div>`).join('')}
  `;
}

// NOTES VIEW
function navigateToNotes() {
  currentView = 'notes';
  showView('notes');
  setActiveNav('navNotes');
  setBreadcrumb('My Notes');
  renderNotes();
}

function renderNotes() {
  const container = document.getElementById('notesContainer');
  if (!container) return;

  const allNotes = storage.getNotes();
  const globalNote = storage.getGlobalNote();

  container.innerHTML = `
    <div class="phase-header">
      <h1 class="phase-title" style="background:var(--grad-ai);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">
        📝 My Notes
      </h1>
      <p class="phase-description">All your notes are saved locally in your browser. They persist across sessions — across all 150 days.</p>
    </div>

    <div class="content-section" style="margin-bottom:2rem">
      <div class="content-section-header">
        <span class="content-section-icon">📌</span>
        <span class="content-section-title">General Notes & Ideas</span>
      </div>
      <div class="content-section-body">
        <textarea class="notes-textarea" placeholder="General notes, ideas, questions..."
          rows="10"
          onchange="storage.saveGlobalNote(this.value)">${globalNote}</textarea>
      </div>
    </div>

    <h2 class="section-title">Day-by-Day Notes</h2>
    ${Object.keys(allNotes).filter(k => allNotes[k].trim()).length === 0
      ? '<p class="empty-state">No day notes yet. Visit a lesson and write notes there!</p>'
      : Object.entries(allNotes)
          .filter(([k, v]) => v.trim())
          .sort(([a], [b]) => parseInt(a) - parseInt(b))
          .map(([dayNum, note]) => {
            const day = SYLLABUS.find(d => d.day === parseInt(dayNum));
            return `
              <div class="content-section" style="margin-bottom:1rem">
                <div class="content-section-header" onclick="window.location.hash='/day/${dayNum}'">
                  <span class="content-section-icon">📖</span>
                  <span class="content-section-title">Day ${dayNum}${day ? ': ' + day.shortTitle : ''}</span>
                  <span style="color:var(--clr-cyan-light);font-size:var(--fs-xs)">Open lesson →</span>
                </div>
                <div class="content-section-body">
                  <pre style="background:transparent;border:none;padding:0;font-family:var(--font-sans);white-space:pre-wrap;color:var(--txt-secondary)">${escHtml(note)}</pre>
                </div>
              </div>`;
          }).join('')}
  `;

  // Wire up global note save
  window.storage = storage;
}

// ── Actions ──

function toggleComplete(dayNum) {
  const btn = document.getElementById('markCompleteBtn');
  if (storage.isCompleted(dayNum)) {
    storage.markIncomplete(dayNum);
    if (btn) { btn.textContent = '○ Mark Complete'; btn.classList.remove('done'); }
    showToast(`Day ${dayNum} marked incomplete`, 'info');
  } else {
    storage.markComplete(dayNum);
    if (btn) { btn.textContent = '✅ Completed'; btn.classList.add('done'); }
    celebrateComplete();
    showToast(`🎉 Day ${dayNum} complete! Great work!`, 'success');
  }
  updateProgressUI();
  updateStreakUI();
}

// ── Quiz Handler ──
function handleQuizAnswer(btn, correctAnswer, chosenIdx, questionId) {
  // Prevent re-answering
  if (btn.closest('.quiz-question').querySelector('.correct, .incorrect')) return;

  const allOpts = btn.closest('.quiz-options').querySelectorAll('.quiz-option');
  allOpts.forEach((opt, i) => {
    opt.disabled = true;
    if (i === correctAnswer) opt.classList.add('correct');
    if (parseInt(btn.dataset.oi) === i && i !== correctAnswer) opt.classList.add('incorrect');
  });

  // Show explanation
  const [dayNum, qi] = questionId.split('-');
  const explanation = document.getElementById(`qe-${questionId}`);
  if (explanation) explanation.classList.add('visible');

  // Track quiz score
  if (!quizAnswers[questionId]) {
    quizAnswers[questionId] = { correct: chosenIdx === correctAnswer };
  }

  if (chosenIdx === correctAnswer) {
    showToast('✅ Correct!', 'success', 2000);
  } else {
    showToast('❌ Not quite. See the explanation below.', 'error', 3000);
  }
}

// ── Search ──
function setupSearch() {
  const btn = document.getElementById('searchBtn');
  const overlay = document.getElementById('searchOverlay');
  const input = document.getElementById('searchInput');
  const results = document.getElementById('searchResults');
  const backdrop = document.getElementById('searchBackdrop');

  if (!btn || !overlay) return;

  btn.addEventListener('click', () => {
    overlay.removeAttribute('hidden');
    input?.focus();
  });

  backdrop?.addEventListener('click', () => overlay.setAttribute('hidden', ''));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') overlay.setAttribute('hidden', '');
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      overlay.removeAttribute('hidden');
      input?.focus();
    }
  });

  input?.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { results.innerHTML = ''; return; }

    const matches = SYLLABUS.filter(d =>
      d.title.toLowerCase().includes(q) ||
      d.topics.some(t => t.toLowerCase().includes(q)) ||
      d.shortTitle.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q)
    ).slice(0, 12);

    results.innerHTML = matches.length
      ? matches.map(d => `
          <div class="search-result-item" onclick="document.getElementById('searchOverlay').setAttribute('hidden','');window.location.hash='/day/${d.day}'">
            <span class="result-day">Day ${d.day}</span>
            <span class="result-title">${d.title}
              ${d.type === 'project' ? '<span style="color:var(--clr-gold-light);font-size:0.7rem;margin-left:0.5rem">PROJECT</span>' : ''}
            </span>
          </div>`).join('')
      : '<p style="color:var(--txt-muted);padding:1rem;text-align:center">No results found</p>';
  });
}

// ── Progress UI ──
function updateProgressUI() {
  const completed = storage.getCompleted();
  const total = SYLLABUS.length;
  const pct = Math.round((completed.length / total) * 100);

  const fill = document.getElementById('progressFill');
  const pctEl = document.getElementById('progressPct');
  const countEl = document.getElementById('completedCount');
  const totalEl = document.getElementById('totalDays');

  if (fill)  fill.style.width = `${pct}%`;
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (countEl) countEl.textContent = completed.length;
  if (totalEl) totalEl.textContent = total;
}

function updateStreakUI() {
  const streak = storage.getStreak();
  const el = document.getElementById('streakCount');
  if (el) el.textContent = streak.current || 0;
}

function updateTodayBadge() {
  const today = getTodayLesson() || getCurrentDay();
  const titleEl = document.getElementById('todayTitle');
  if (titleEl && today) {
    titleEl.textContent = `Day ${today.day}: ${today.shortTitle}`;
  }
}

// ── Helpers ──
function formatTimeAgo(ts) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ago`;
  if (h > 0) return `${h}h ago`;
  if (m > 0) return `${m}m ago`;
  return 'Just now';
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ── Schedule Modal Controller ──
function setupScheduleModal() {
  const modal    = document.getElementById('scheduleModal');
  const openBtn  = document.getElementById('changeScheduleBtn');
  const closeBtn = document.getElementById('scheduleModalClose');
  const cancelBtn= document.getElementById('scheduleCancel');
  const applyBtn = document.getElementById('scheduleApply');
  const resetBtn = document.getElementById('scheduleReset');
  const dateInput= document.getElementById('scheduleDate');
  const preview  = document.getElementById('schedulePreview');
  const cliCmd   = document.getElementById('scheduleCliCmd');
  const cliCopy  = document.getElementById('scheduleCliCopy');

  if (!modal || !openBtn) return;

  // ── Helpers ──
  function nextWeekday(d) {
    const dt = new Date(d);
    dt.setHours(0, 0, 0, 0);
    while (dt.getDay() === 0 || dt.getDay() === 6) dt.setDate(dt.getDate() + 1);
    return dt;
  }

  function addWeekdays(start, n) {
    const d = new Date(start);
    d.setHours(0, 0, 0, 0);
    let added = 0;
    while (added < n) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) added++;
    }
    return d;
  }

  function fmtDate(d) {
    return d.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
  }

  function toYMD(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  }

  // ── Populate input with current start date ──
  function refreshInput() {
    const saved = getStartDate();
    if (saved) {
      dateInput.value = saved;
    } else if (SYLLABUS[0] && SYLLABUS[0].date) {
      dateInput.value = SYLLABUS[0].date;
    }
    updatePreview();
  }

  // ── Live preview computation ──
  function updatePreview() {
    const val = dateInput.value;
    if (!val) { preview.setAttribute('hidden', ''); return; }

    const base = nextWeekday(new Date(val + 'T00:00:00'));
    const day1  = base;
    const day30 = addWeekdays(base, 29);
    const day60 = addWeekdays(base, 59);
    const day150 = addWeekdays(base, 149);

    document.getElementById('prevDay1').textContent  = fmtDate(day1);
    document.getElementById('prevDay30').textContent = fmtDate(day30);
    document.getElementById('prevDay60').textContent = fmtDate(day60);
    document.getElementById('prevDay150').textContent = fmtDate(day150);

    // Update CLI snippet
    if (cliCmd) cliCmd.textContent = `python3 update_dates.py --start ${toYMD(day1)}`;

    preview.removeAttribute('hidden');
  }

  // ── Open ──
  function openModal() {
    refreshInput();
    modal.removeAttribute('hidden');
    dateInput.focus();
  }

  // ── Close ──
  function closeModal() {
    modal.setAttribute('hidden', '');
  }

  // ── Apply ──
  function applySchedule() {
    const val = dateInput.value;
    if (!val) {
      showToast('⚠️ Please select a start date first.', 'error');
      return;
    }
    const base = nextWeekday(new Date(val + 'T00:00:00'));
    const dateStr = toYMD(base);
    saveStartDate(dateStr);
    applyStartDate(dateStr);
    closeModal();

    // Refresh whichever view is active
    updateProgressUI();
    updateStreakUI();
    updateTodayBadge();
    // Re-render the current view
    handleHash();

    showToast(`📅 Schedule updated — Day 1 is now ${fmtDate(base)}`, 'success', 5000);
  }

  // ── Reset to default ──
  function resetSchedule() {
    clearStartDate();
    applyStartDate(null);
    closeModal();
    updateProgressUI();
    updateStreakUI();
    updateTodayBadge();
    handleHash();
    showToast('🔄 Schedule reset to default start date.', 'info', 4000);
  }

  // ── Event listeners ──
  openBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  cancelBtn.addEventListener('click', closeModal);
  applyBtn.addEventListener('click', applySchedule);
  resetBtn.addEventListener('click', resetSchedule);

  // Close on backdrop click
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hasAttribute('hidden')) closeModal();
  });

  // Live preview on date change
  dateInput.addEventListener('input', updatePreview);
  dateInput.addEventListener('change', updatePreview);

  // Copy CLI command
  if (cliCopy) {
    cliCopy.addEventListener('click', () => {
      const cmd = cliCmd?.textContent || '';
      navigator.clipboard.writeText(cmd).then(() => {
        cliCopy.textContent = '✅ Copied!';
        setTimeout(() => { cliCopy.textContent = '📋 Copy'; }, 2000);
      }).catch(() => {
        // Fallback for non-HTTPS
        const ta = document.createElement('textarea');
        ta.value = cmd;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        cliCopy.textContent = '✅ Copied!';
        setTimeout(() => { cliCopy.textContent = '📋 Copy'; }, 2000);
      });
    });
  }
}

// Expose for inline onclick attributes
window.navigateToCategory = (pill) => {
  const phaseMap = {
    rust:'1', python:'1', docker:'1', fastapi:'1', polars:'1',
    pytorch:'2', huggingface:'2', candle:'2', burn:'2',
    ai:'3', gcp:'3',
    algorithms:'4', devops:'4', dataops:'4', gitops:'4', security:'4', patterns:'4',
    llm:'5', slm:'6',
    'local-llm':'7',
    career:'8',
    golang:'11'
  };
  const phase = phaseMap[pill] || '1';
  window.location.hash = `/phase/${phase}`;
};
