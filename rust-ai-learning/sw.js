/* Offline support for 150-Day Rust + AI + Go Engineering Mastery: the app shell is cached on install, pages load network-first, assets stale-while-revalidate. */
const CACHE = 'rust-ai-learning-v3';
const SHELL = ["./", "index.html", "manifest.webmanifest", "pwa-register.js", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/icon-180.png", "styles/main.css", "styles/components.css", "styles/animations.css", "scripts/actions.js", "scripts/app.js", "scripts/content-loader.js", "scripts/data.js", "scripts/dates.js", "scripts/progress-ui.js", "scripts/render-day.js", "scripts/render-lesson-extra.js", "scripts/render-lesson.js", "scripts/render-project.js", "scripts/render-quiz.js", "scripts/render-section.js", "scripts/router.js", "scripts/schedule-modal.js", "scripts/schedule-preview.js", "scripts/scheduler.js", "scripts/search.js", "scripts/storage-notes.js", "scripts/storage-prefs.js", "scripts/storage-progress.js", "scripts/storage.js", "scripts/store.js", "scripts/ui-misc.js", "scripts/ui-nav.js", "scripts/ui-shell.js", "scripts/ui-toast.js", "scripts/ui.js", "scripts/view-activity.js", "scripts/view-dashboard.js", "scripts/view-day.js", "scripts/view-notes.js", "scripts/view-phase.js", "scripts/view-resources.js", "data/syllabus.json", "data/resources.json"];
const STATIC_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'cdn.tailwindcss.com', 'unpkg.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

/** Fresh page when online; the cached page, or the cached app shell, when offline. */
async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    return (await cache.match(request)) || (await cache.match('./index.html')) || Response.error();
  }
}

/** Cached copy at once, refreshed in the background for next time. */
async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  const fresh = fetch(request)
    .then(async (response) => {
      if (response.ok || response.type === 'opaque') await cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached || Response.error());
  return cached || fresh;
}

/** Only same-origin files and well-known static CDNs are cached; API calls always go to the network. */
function strategyFor(request, origin) {
  if (request.method !== 'GET') return null;
  if (request.mode === 'navigate') return networkFirst;
  const url = new URL(request.url);
  return url.origin === origin || STATIC_HOSTS.includes(url.hostname) ? staleWhileRevalidate : null;
}

self.addEventListener('fetch', (event) => {
  const strategy = strategyFor(event.request, self.location.origin);
  if (strategy) event.respondWith(strategy(event.request));
});
