export type Age = 0 | 1 | 2

export const rand = (n: number) => Math.floor(Math.random() * n)
export const between = (a: number, b: number) => a + rand(b - a + 1)
export const choose = <T,>(a: readonly T[]) => a[rand(a.length)]
export function shuffle<T>(a: readonly T[]): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = rand(i + 1)
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}
export const sample = <T,>(a: readonly T[], n: number) => shuffle(a).slice(0, n)
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** Wrong answers near the right one, never negative, never repeated. */
export function numberOptions(answer: number, count: number, spread = 4): number[] {
  const set = new Set([answer])
  let s = spread
  while (set.size < count) {
    const v = answer + between(-s, s)
    if (v >= 0) set.add(v)
    if (Math.random() < 0.1) s++
  }
  return shuffle([...set])
}

/** Kurdish letters are single code points, except وو which is one letter. */
export const letters = (word: string): string[] => word.match(/وو|\S/gu) ?? []

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Small seeded generator, so every child gets the same daily challenge. */
export function seeded(seed: string) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), h | 1)
    h ^= h + Math.imul(h ^ (h >>> 7), h | 61)
    return ((h ^ (h >>> 14)) >>> 0) / 4294967296
  }
}
