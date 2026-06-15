// ═══════════════════════════════════════════════════════════════
// UI UTILITIES — Toast, Modals, DOM helpers
// ═══════════════════════════════════════════════════════════════

// ── Toast Notifications ──
export function showToast(message, type = 'info', duration = 4000) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = { success: '✅', error: '❌', info: '💡', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || '💡'}</span>
    <span class="toast-msg">${message}</span>
    <button class="toast-close" onclick="this.closest('.toast').remove()" aria-label="Dismiss">×</button>
  `;
  container.appendChild(toast);

  // Auto-dismiss
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(120%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 350);
  }, duration);
}

// ── Breadcrumb update ──
export function setBreadcrumb(...parts) {
  const el = document.getElementById('breadcrumb');
  if (!el) return;
  el.innerHTML = parts.map((p, i) =>
    i < parts.length - 1
      ? `<span>${escHtml(p)}</span><span class="breadcrumb-sep" aria-hidden="true"> › </span>`
      : `<span style="color:var(--txt-primary);font-weight:600">${escHtml(p)}</span>`
  ).join('');
}

// ── View switcher ──
export function showView(viewId) {
  document.querySelectorAll('.view').forEach(v => {
    if (v.id === 'view-' + viewId) {
      v.removeAttribute('hidden');
      v.classList.add('active');
    } else {
      v.setAttribute('hidden', '');
      v.classList.remove('active');
    }
  });
}

// ── Active nav button ──
export function setActiveNav(id) {
  document.querySelectorAll('.phase-btn').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById(id);
  if (btn) btn.classList.add('active');
}

// ── Escape HTML ──
export function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Copy code blocks ──
export function initCopyButtons() {
  document.querySelectorAll('pre:not(.has-copy-btn)').forEach(pre => {
    pre.classList.add('has-copy-btn', 'code-block-wrapper');
    const btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.textContent = '📋 Copy';
    btn.addEventListener('click', () => {
      const code = pre.querySelector('code')?.textContent || pre.textContent;
      navigator.clipboard.writeText(code).then(() => {
        btn.textContent = '✅ Copied!';
        setTimeout(() => { btn.textContent = '📋 Copy'; }, 2000);
      });
    });
    pre.style.position = 'relative';
    pre.appendChild(btn);
  });
}

// ── Animate number counting up ──
export function animateCount(el, to, duration = 1000) {
  const from = 0;
  const start = performance.now();
  function update(now) {
    const elapsed = now - start;
    const pct = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - pct, 3); // ease-out cubic
    el.textContent = Math.round(from + (to - from) * ease);
    if (pct < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// ── Smooth scroll into view ──
export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Render a loading skeleton ──
export function renderSkeleton(container, rows = 3) {
  container.innerHTML = Array(rows).fill(0).map(() => `
    <div class="skeleton skeleton-card" style="height:120px;margin-bottom:1rem"></div>
  `).join('');
}

// ── Confetti burst (CSS-based) ──
export function celebrateComplete() {
  const el = document.createElement('div');
  el.className = 'celebrate-banner anim-scale-in';
  el.innerHTML = `
    <div style="font-size:var(--fs-xl);font-weight:800;color:var(--clr-green-light)">
      🎉 Day Complete!
    </div>
    <p style="font-size:var(--fs-sm);color:var(--txt-secondary);margin-top:0.5rem">
      Keep the momentum going — you're building something great!
    </p>
  `;
  const area = document.getElementById('dayContentArea');
  if (area) {
    area.insertBefore(el, area.firstChild);
    setTimeout(() => el.remove(), 5000);
  }
}

// ── Difficulty color map ──
export function difficultyBadge(level) {
  return `<span class="difficulty ${level}">${
    { beginner: '🟢 Beginner', intermediate: '🟡 Intermediate', advanced: '🟠 Advanced', expert: '🔴 Expert' }[level] || level
  }</span>`;
}

// ── Type badge ──
export function typeBadge(type) {
  return type === 'project'
    ? '<span class="day-type-badge project">🏗️ Project</span>'
    : '<span class="day-type-badge lesson">📖 Lesson</span>';
}

// ── Tech pill ──
export function techPills(pills) {
  const map = { rust:'rust', python:'python', tf:'tf', pytorch:'pytorch', ai:'ai', blockchain:'blockchain', quantum:'quantum' };
  return `<div class="pill-group">${(pills||[]).map(p => `<span class="pill ${map[p]||'ai'}">${p}</span>`).join('')}</div>`;
}

// ── Sidebar mobile control ──
export function initMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const toggleBtn = document.getElementById('sidebarToggle');

  function openSidebar()  { sidebar?.classList.add('open'); }
  function closeSidebar() { sidebar?.classList.remove('open'); }
  function toggleSidebar(){ sidebar?.classList.toggle('open'); }

  mobileBtn?.addEventListener('click', toggleSidebar);
  toggleBtn?.addEventListener('click', toggleSidebar);

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (sidebar?.classList.contains('open') &&
        !sidebar.contains(e.target) &&
        e.target !== mobileBtn &&
        e.target !== toggleBtn) {
      closeSidebar();
    }
  });

  // Close sidebar when a nav item is clicked on mobile
  sidebar?.querySelectorAll('.phase-btn, .today-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (window.innerWidth < 768) closeSidebar();
    });
  });
}

// ── Theme toggle ──
export function initThemeToggle(getTheme, saveTheme) {
  const btn = document.getElementById('themeToggle');
  const icon = document.getElementById('themeIcon');
  if (!btn) return;

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    saveTheme(theme);
  }

  // Load saved theme
  applyTheme(getTheme());

  btn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
}
