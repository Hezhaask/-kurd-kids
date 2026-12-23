import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'

/** Emits sw.js with a precache list of every built file, so all games work offline. */
function serviceWorker(): Plugin {
  return {
    name: 'kurdkids-sw',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map') && !/(latin-ext|symbols|math)-wght-normal[\w-]*\.woff2$/.test(f))
      const pub = readdirSync('public').filter((f) => /\.(png|svg|webmanifest)$/.test(f))
      const list = ['./', ...new Set([...files, ...pub])]
      const hash = createHash('sha256')
      for (const f of files) {
        const b = bundle[f]
        hash.update(f).update(b.type === 'chunk' ? b.code : b.source)
      }
      const source = readFileSync('src/sw.js', 'utf8')
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('/*__FILES__*/[]', JSON.stringify(list))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

export default defineConfig({
  // Relative base: the same build works at a domain root and under /kurd-kids/.
  base: './',
  plugins: [react(), tailwind(), serviceWorker()],
})
