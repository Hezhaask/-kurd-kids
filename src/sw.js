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
  const range = request.headers.get('range')
  e.respondWith(caches.match(request, { ignoreVary: true }).then((hit) => (!hit ? fetch(request) : range ? part(hit, range) : hit)))
})

/** Safari asks for sounds in parts and refuses to play a file that is answered whole. */
async function part(res, range) {
  const body = await res.arrayBuffer()
  const [, a, b] = /bytes=(\d*)-(\d*)/.exec(range) ?? []
  const start = a ? +a : Math.max(0, body.byteLength - +b)
  const end = a && b ? Math.min(+b, body.byteLength - 1) : body.byteLength - 1
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${body.byteLength}` } })
  return new Response(body.slice(start, end + 1), { status: 206, headers: { 'Content-Type': res.headers.get('Content-Type') ?? 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${body.byteLength}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } })
}
