import { useSyncExternalStore } from 'react'
import { BADGES, REWARDS, dailyGames } from './rewards'
import { type Age, dayKey } from './util'
import type { Lang } from './i18n'

export interface Day {
  sec: number
  plays: number
  /** How often each game paid coins today: stops one easy game being farmed. */
  paid: Record<string, number>
  cats: Record<string, number>
  daily: string[]
}
export interface Profile {
  id: string
  /** Index into NICKS. Children pick a nickname, they never type a name. */
  nick: number
  avatar: string
  theme: string
  age: Age
  coins: number
  xp: number
  best: Record<string, number>
  plays: Record<string, number>
  days: Record<string, Day>
  owned: string[]
  recent: string[]
  badges: Record<string, string>
  dailyDone: number
  /** Stars for each memorized surah, by surah number. Missing in profiles made before December 2026. */
  surahs?: Record<number, number>
  /** Stars for each text of the prayer, by lesson id. */
  adhkar?: Record<string, number>
  /** Prayers a child has ticked: one bit for each of the five, by day. */
  prayers?: Record<string, number>
}
/** How effects are played: Web Audio, sound files, or files drawn on the device. */
export type SoundWay = 'web' | 'file' | 'drawn'
export interface State {
  v: 1
  lang: Lang
  sound: boolean
  /** Chosen on the page #/sound; missing means the usual way for the device. */
  soundWay?: SoundWay
  active: string | null
  profiles: Profile[]
  pin: string | null
  /** Minutes a day; 0 means no limit. */
  limit: number
  extra: { day: string; min: number }
}

const KEY = 'kurdkids'
const initial: State = { v: 1, lang: 'ckb', sound: true, active: null, profiles: [], pin: null, limit: 0, extra: { day: '', min: 0 } }

function load(): State {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (raw?.v === 1 && Array.isArray(raw.profiles)) return { ...initial, ...raw }
  } catch {
    // Unreadable or blocked storage: start fresh.
  }
  return initial
}

let state = load()
const subs = new Set<() => void>()

export const getState = () => state
export function setState(patch: Partial<State>) {
  state = { ...state, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Private mode or full storage: keep playing in memory.
  }
  subs.forEach((f) => f())
}
const subscribe = (f: () => void) => {
  subs.add(f)
  return () => void subs.delete(f)
}
export const useStore = <T,>(sel: (s: State) => T): T => useSyncExternalStore(subscribe, () => sel(state))

const current = () => state.profiles.find((p) => p.id === state.active) ?? state.profiles[0]
export const useProfile = () => useStore(() => current())

export function patchProfile(id: string, patch: Partial<Profile>) {
  setState({ profiles: state.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
}

export function addProfile(nick: number, avatar: string, age: Age) {
  const id = Date.now().toString(36)
  const p: Profile = {
    id, nick, avatar, age, theme: 'spring', coins: 0, xp: 0, best: {}, plays: {}, days: {},
    owned: ['spring', 'kew', 'goat', 'rabbit', 'fox'], recent: [], badges: {}, dailyDone: 0,
  }
  setState({ profiles: [...state.profiles, p], active: id })
}

export function removeProfile(id: string) {
  const profiles = state.profiles.filter((p) => p.id !== id)
  setState({ profiles, active: profiles[0]?.id ?? null })
}

export const emptyDay = (): Day => ({ sec: 0, plays: 0, paid: {}, cats: {}, daily: [] })
const today = (p: Profile) => p.days[dayKey()] ?? emptyDay()

export function addTime(cat: string, sec: number) {
  const p = current()
  if (!p) return
  const d = today(p)
  patchProfile(p.id, { days: { ...p.days, [dayKey()]: { ...d, sec: d.sec + sec, cats: { ...d.cats, [cat]: (d.cats[cat] ?? 0) + sec } } } })
}

export function markPlayed(game: string) {
  const p = current()
  if (p) patchProfile(p.id, { recent: [game, ...p.recent.filter((g) => g !== game)].slice(0, 6) })
}

export const levelOf = (xp: number) => Math.floor(Math.sqrt(xp / 40)) + 1
export const levelStart = (level: number) => 40 * (level - 1) ** 2

export interface Reward {
  stars: number
  coins: number
  xp: number
  level: number | null
  badges: string[]
  dailyBonus: boolean
}

/** Remembers a surah as memorized. True the first time, when its bonus is due. */
export function learnSurah(n: number, stars: number): boolean {
  const p = current()
  const before = p.surahs?.[n]
  patchProfile(p.id, { surahs: { ...p.surahs, [n]: Math.max(before ?? 0, stars) } })
  return before === undefined
}

export function learnText(id: string, stars: number) {
  const p = current()
  patchProfile(p.id, { adhkar: { ...p.adhkar, [id]: Math.max(p.adhkar?.[id] ?? 0, stars) } })
}
/** Ticks or unticks one of today's prayers. No coins: prayer is not a game, and nobody should tick for a prize. */
export function togglePrayer(i: number) {
  const p = current()
  const days = Object.entries({ ...p.prayers, [dayKey()]: (p.prayers?.[dayKey()] ?? 0) ^ (1 << i) }).sort().slice(-60)
  patchProfile(p.id, { prayers: Object.fromEntries(days) })
}

/** Pays fixed, predictable rewards. Nothing here is random. */
export function finishGame(game: string, stars: number, bonus = 0): Reward {
  const p = current()
  const d = today(p)
  const key = dayKey()
  const paid = d.paid[game] ?? 0
  let coins = paid < REWARDS.paidPlaysPerDay ? stars * REWARDS.coinsPerStar : 0
  const xp = stars * REWARDS.xpPerStar
  const daily = dailyGames(key, p.age).includes(game) && !d.daily.includes(game) ? [...d.daily, game] : d.daily
  const dailyBonus = daily.length === 3 && d.daily.length < 3
  if (dailyBonus) coins += REWARDS.dailyBonus
  coins += bonus

  const next: Profile = {
    ...p,
    coins: p.coins + coins,
    xp: p.xp + xp,
    best: { ...p.best, [game]: Math.max(p.best[game] ?? 0, stars) },
    plays: { ...p.plays, [game]: (p.plays[game] ?? 0) + 1 },
    dailyDone: p.dailyDone + (dailyBonus ? 1 : 0),
    days: { ...p.days, [key]: { ...d, plays: d.plays + 1, paid: { ...d.paid, [game]: paid + 1 }, daily } },
  }
  const badges = BADGES.filter((b) => !p.badges[b.id] && b.earned(next)).map((b) => b.id)
  next.badges = { ...p.badges, ...Object.fromEntries(badges.map((b) => [b, key])) }
  patchProfile(p.id, next)
  const level = levelOf(next.xp)
  return { stars, coins, xp, level: level > levelOf(p.xp) ? level : null, badges, dailyBonus }
}

export function buy(id: string, price: number): boolean {
  const p = current()
  if (!p || p.owned.includes(id) || p.coins < price) return false
  patchProfile(p.id, { coins: p.coins - price, owned: [...p.owned, id] })
  return true
}

export const totalStars = (p: Profile) => Object.values(p.best).reduce((a, b) => a + b, 0)

export function minutesLeft(s: State, p: Profile | undefined): number {
  if (!s.limit || !p) return Infinity
  const extra = s.extra.day === dayKey() ? s.extra.min : 0
  return s.limit + extra - (p.days[dayKey()]?.sec ?? 0) / 60
}

export async function hashPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode('kurdkids:' + pin)
  if (!crypto.subtle) return 'plain:' + pin // only on http:// during development
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))].map((b) => b.toString(16).padStart(2, '0')).join('')
}
