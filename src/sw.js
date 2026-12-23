// KurdKids service worker. The build fills in the version and the file list.
const CACHE = 'kurdkids-__VERSION__'
const FILES = /*__FILES__*/[]

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('kurdkids-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  // Pages: network first and past the browser cache, so a new release shows up at once. Everything else is hashed: cache first.
  if (request.mode === 'navigate') {
    e.respondWith(fetch(request, { cache: 'no-cache' }).catch(() => caches.match('./', { ignoreVary: true })))
    return
  }
  e.respondWith(caches.match(request, { ignoreVary: true }).then((hit) => hit || fetch(request)))
})
