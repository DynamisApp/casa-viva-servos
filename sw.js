// Casa Viva · Servos: recebe as notificações do celular (Web Push) e abre o app ao tocar nelas.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { titulo: 'Casa Viva', corpo: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Casa Viva', {
    body: d.corpo || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag || undefined,
    data: { abrir: d.abrir || 'avisos' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const abrir = (e.notification.data && e.notification.data.abrir) || 'avisos';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((lista) => {
    const aberta = lista.find((c) => 'focus' in c);
    if (aberta) { aberta.postMessage({ abrir }); return aberta.focus(); }
    return self.clients.openWindow('./?abrir=' + abrir);
  }));
});
