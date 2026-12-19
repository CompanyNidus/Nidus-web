// Hace que el sistema abra al instante y también sin internet.
// Nunca guarda nada de /api/: los datos del negocio los maneja la app.
const VERSION = '__VERSION__'
const ARCHIVOS = __ARCHIVOS__

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api')) return
  if (e.request.mode === 'navigate') {
    // Primero internet (para tener siempre la última versión); si no responde, la guardada.
    const red = new Promise((ok, mal) => { setTimeout(() => mal(new Error('lento')), 4000); fetch(e.request).then((r) => (r.ok ? ok(r) : mal(new Error(String(r.status)))), mal) })
    e.respondWith(red.catch(() => caches.match('/').then((r) => r || fetch(e.request))))
    return
  }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((n) => {
    if (n.ok && url.pathname.startsWith('/assets/')) { const copia = n.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia)) }
    return n
  })))
})
