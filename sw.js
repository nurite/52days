// Service worker: offline cache + reminder notifications
const CACHE = '52days-v1';
const FILES = ['./', './index.html', './manifest.json', './icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});

// Tapping a reminder opens the app
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) if ('focus' in c) return c.focus();
      return self.clients.openWindow('./index.html');
    })
  );
});

// Background check (Android Chrome, installed app): the page stores its state here
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'state') {
    caches.open('52days-state').then(c => c.put('state', new Response(JSON.stringify(e.data.state))));
  }
});

self.addEventListener('periodicsync', e => {
  if (e.tag !== 'daily-reminder') return;
  e.waitUntil((async () => {
    const c = await caches.open('52days-state');
    const r = await c.match('state');
    if (!r) return;
    const s = await r.json();
    const d = new Date(); const today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const hour = new Date().getHours();
    if (s.task && !s.done.includes(today) && hour >= s.hour && hour < 23 && s.lastPing !== today + '@' + hour) {
      await self.registration.showNotification('52 Days: ' + s.task, {
        body: "Today's task is still waiting for you. You've got this!",
        icon: 'icon.svg', tag: 'daily'
      });
    }
  })());
});
