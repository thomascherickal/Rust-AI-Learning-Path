// App shell controls: mobile sidebar and light/dark theme toggle.

export function initMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const toggleBtn = document.getElementById('sidebarToggle');
  const toggle = () => sidebar?.classList.toggle('open');

  mobileBtn?.addEventListener('click', toggle);
  toggleBtn?.addEventListener('click', toggle);

  document.addEventListener('click', (e) => {
    const outside = !sidebar?.contains(e.target) && e.target !== mobileBtn && e.target !== toggleBtn;
    if (sidebar?.classList.contains('open') && outside) sidebar.classList.remove('open');
  });

  sidebar?.querySelectorAll('.phase-btn, .today-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (window.innerWidth < 768) sidebar.classList.remove('open');
    });
  });
}

export function initThemeToggle(getTheme, saveTheme) {
  const btn = document.getElementById('themeToggle');
  const icon = document.getElementById('themeIcon');
  if (!btn) return;

  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    saveTheme(theme);
  };

  applyTheme(getTheme());
  btn.addEventListener('click', () => {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });
}
