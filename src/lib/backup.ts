import { getState, setState, type Day, type Profile } from './store'
import { AVATARS, BADGES, NICKS, THEMES } from './rewards'
import type { Age } from './util'
import { dayKey } from './util'

/** Everything the children earned, as text. The parents' PIN and the settings of this device stay here. */
export const makeBackup = () => JSON.stringify({ app: 'kurdkids', v: 1, saved: dayKey(), lang: getState().lang, limit: getState().limit, active: getState().active, profiles: getState().profiles })

const num = (x: unknown, max = 1e7) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(Math.max(0, Math.round(x)), max) : 0)
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
const map = <T,>(x: unknown, f: (v: unknown) => T, key = /^[\w-]{1,24}$/): Record<string, T> => (isObj(x) ? Object.fromEntries(Object.entries(x).filter(([k]) => key.test(k)).slice(0, 2000).map(([k, v]) => [k, f(v)])) : {})
const ids = (x: unknown, ok: (s: string) => boolean = () => true) => (Array.isArray(x) ? [...new Set(x.filter((s): s is string => typeof s === 'string' && /^[\w-]{1,24}$/.test(s) && ok(s)))] : [])
const DATE = /^\d{4}-\d{1,2}-\d{1,2}$/
const stars = (v: unknown) => num(v, 3)

/** Rebuilds a child from outside data, field by field: a damaged or invented file can never break the app. */
function clean(x: unknown): Profile | null {
  if (!isObj(x) || typeof x.id !== 'string' || !/^\w{1,24}$/.test(x.id)) return null
  const free = [...AVATARS, ...THEMES].filter((i) => !i.price).map((i) => i.id)
  const owned = [...new Set([...free, ...ids(x.owned, (s) => [...AVATARS, ...THEMES].some((i) => i.id === s))])]
  const mine = (v: unknown, list: { id: string }[], def: string) => (typeof v === 'string' && owned.includes(v) && list.some((i) => i.id === v) ? v : def)
  const day = (d: unknown): Day => { const o = isObj(d) ? d : {}; return { sec: num(o.sec, 86400), plays: num(o.plays), paid: map(o.paid, (v) => num(v, 99)), cats: map(o.cats, (v) => num(v, 86400)), daily: ids(o.daily).slice(0, 3) } }
  return {
    id: x.id, nick: num(x.nick, NICKS.length - 1), avatar: mine(x.avatar, AVATARS, 'kew'), theme: mine(x.theme, THEMES, 'spring'), age: num(x.age, 2) as Age,
    coins: num(x.coins), xp: num(x.xp), best: map(x.best, stars), plays: map(x.plays, (v) => num(v)), days: map(x.days, day, DATE), owned, recent: ids(x.recent).slice(0, 6),
    badges: Object.fromEntries(Object.entries(map(x.badges, (v) => (typeof v === 'string' && DATE.test(v) ? v : dayKey()))).filter(([k]) => BADGES.some((b) => b.id === k))),
    dailyDone: num(x.dailyDone), surahs: map(x.surahs, stars, /^(9[3-9]|1[01][0-4]|10\d)$/) as Record<number, number>, adhkar: map(x.adhkar, stars), prayers: map(x.prayers, (v) => num(v, 31), DATE),
  }
}
export interface Backup { saved: string; limit: number; active: string; profiles: Profile[] }
export function readBackup(text: string): Backup | null {
  try {
    const x: unknown = JSON.parse(text)
    if (!isObj(x) || x.app !== 'kurdkids' || x.v !== 1 || !Array.isArray(x.profiles)) return null
    const profiles = x.profiles.slice(0, 30).map(clean).filter((p): p is Profile => !!p).filter((p, i, a) => a.findIndex((q) => q.id === p.id) === i)
    if (!profiles.length) return null
    return { saved: typeof x.saved === 'string' && DATE.test(x.saved) ? x.saved : '', limit: [0, 15, 30, 45, 60].includes(x.limit as number) ? (x.limit as number) : 0, active: profiles.some((p) => p.id === x.active) ? (x.active as string) : profiles[0].id, profiles }
  } catch { return null }
}
export const restore = (b: Backup) => setState({ profiles: b.profiles, active: b.active, limit: b.limit })

/** Opens the share sheet where there is one (AirDrop, WhatsApp, Files), otherwise saves a download. */
export async function shareFile(file: File): Promise<'done' | 'cancelled'> {
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return 'done' } catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled' }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file); a.download = file.name
  document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
  return 'done'
}
