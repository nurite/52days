// Service worker: offline cache + push reminders
importScripts('messages.js');
const CACHE = '52days-v3';
const FILES = ['./', './index.html', './messages.js', './manifest.json', './icon.svg'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => e.respondWith(fetch(e.request).catch(() => caches.match(e.request))));

// The page sends its state here so reminders know whether today is done
async function saveState(state) {
  const c = await caches.open('52days-state');
  await c.put('state', new Response(JSON.stringify(state)));
}
async function loadState() {
  const r = await (await caches.open('52days-state')).match('state');
  return r ? r.json() : null;
}
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'state') e.waitUntil(saveState(e.data.state));
});

// Scheduled push from GitHub Actions at 9:00, 12:00 and 18:00
self.addEventListener('push', e => {
  e.waitUntil((async () => {
    let hour = new Date().getHours(), p = null;
    try { p = e.data && e.data.json(); if (p && p.h) hour = p.h; } catch (_) {}
    if (p && p.test) {
      return self.registration.showNotification('52 Days: test reminder', {
        body: "It works! Your walk reminders will come at 9:00, 12:00 and 18:00. 🚶‍♀️", icon: 'icon.svg', tag: 'test',
      });
    }
    const st = await loadState();
    const n = st ? dayNumber(st) : 0;
    const remind = st && n >= 1 && n <= TOTAL && !st.done.includes(todayYmd());
    if (remind) {
      const body = hour >= 17 ? pick(LATE, n) : (milestone(n) || pick(PENDING, n + hour));
      return self.registration.showNotification(`Day ${n}/52: ${st.task}`, {
        body, icon: 'icon.svg', badge: 'icon.svg', tag: 'daily', renotify: true,
      });
    }
    // Already done (or not started): browsers require a notification for every push,
    // so show a silent one and remove it right away.
    await self.registration.showNotification('52 Days', { body: 'All done for today ✓', tag: 'quiet', silent: true });
    const list = await self.registration.getNotifications({ tag: 'quiet' });
    list.forEach(x => x.close());
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./');
  }));
});
