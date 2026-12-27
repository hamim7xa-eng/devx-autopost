/* DevX AutoPost service worker — Web Push notifications (by Dev X Sabbir) */
'use strict';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', e => {
  let data = { title: 'DevX AutoPost', body: 'You have a new update.', url: '/app#/notifications' };
  try { if (e.data) data = Object.assign(data, e.data.json()); } catch (_) {
    try { data.body = e.data.text(); } catch (_) {}
  }
  e.waitUntil(self.registration.showNotification(data.title, {
    body: data.body,
    icon: '/icon.svg',
    badge: '/icon.svg',
    tag: 'devx-autopost',
    renotify: true,
    data: { url: data.url || '/app#/notifications' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/app#/notifications';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) {
      if (c.url.includes('/app') && 'focus' in c) { c.navigate(url); return c.focus(); }
    }
    return clients.openWindow(url);
  }));
});
