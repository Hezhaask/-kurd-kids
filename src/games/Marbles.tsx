import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useT } from '../lib/i18n'
import { play } from '../lib/sound'
import { range } from '../lib/util'
import type { GameProps } from './types'

interface Ball { x: number; y: number; vx: number; vy: number; r: number; c: string; out: boolean }
const W = 360, H = 460, CX = 180, CY = 165, RING = 122
const HUES = ['#dc2626', '#2563eb', '#16a34a', '#facc15', '#f97316', '#db2777', '#0891b2', '#65a30d']
const HOME = { x: 180, y: 385 }

function setup(age: number): Ball[] {
  const count = [4, 6, 8][age]
  const s: Ball = { ...HOME, vx: 0, vy: 0, r: [21, 18, 16][age], c: '#7c3aed', out: false }
  return [s, ...range(count).map((i) => {
    const inner = i < count / 2
    const a = (i / (count / 2)) * Math.PI * 2 + (inner ? 0.4 : 1.2)
    const d = inner ? 34 : 78
    return { x: CX + Math.cos(a) * d, y: CY + Math.sin(a) * d, vx: 0, vy: 0, r: [15, 13, 12][age], c: HUES[i], out: false }
  })]
}

export default function Marbles({ age, finish }: GameProps) {
  const { t, n } = useT()
  const canvas = useRef<HTMLCanvasElement>(null)
  const balls = useRef<Ball[]>(setup(age))
  const pull = useRef<{ x: number; y: number } | null>(null)
  const moving = useRef(false)
  const shots = [10, 9, 8][age]
  const [left, setLeft] = useState(shots)
  const [out, setOut] = useState(0)
  const total = balls.current.length - 1
  const ended = useRef(false)

  useEffect(() => {
    const el = canvas.current!
    const c = el.getContext('2d')!
    const dpr = Math.min(2, devicePixelRatio || 1)
    el.width = W * dpr; el.height = H * dpr
    let raf = 0, last = performance.now(), acc = 0
    const stepAll = () => {
      const b = balls.current
      for (const o of b) {
        if (o.out && o !== b[0]) { o.x += o.vx; o.y += o.vy; o.vx *= 0.94; o.vy *= 0.94; continue }
        o.x += o.vx; o.y += o.vy; o.vx *= 0.982; o.vy *= 0.982
        if (Math.hypot(o.vx, o.vy) < 0.05) o.vx = o.vy = 0
        if (o === b[0]) {
          if (o.x < o.r || o.x > W - o.r) { o.vx *= -0.7; o.x = Math.max(o.r, Math.min(W - o.r, o.x)) }
          if (o.y < o.r || o.y > H - o.r) { o.vy *= -0.7; o.y = Math.max(o.r, Math.min(H - o.r, o.y)) }
        } else if (Math.hypot(o.x - CX, o.y - CY) > RING + o.r * 0.4) { o.out = true; play('star'); setOut((v) => v + 1) }
      }
      for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
        const p = b[i], q = b[j]
        if (q.out || (p.out && i)) continue
        const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, min = p.r + q.r
        if (d >= min) continue
        const nx = dx / d, ny = dy / d
        const mp = p.r ** 2, mq = q.r ** 2
        const push = (min - d) / (mp + mq)
        p.x -= nx * push * mq; p.y -= ny * push * mq; q.x += nx * push * mp; q.y += ny * push * mp
        const rel = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny
        if (rel <= 0) continue
        const k = (1.92 * rel) / (mp + mq)
        p.vx -= k * mq * nx; p.vy -= k * mq * ny; q.vx += k * mp * nx; q.vy += k * mp * ny
        if (rel > 0.6) play('move')
      }
      if (moving.current && b.every((o) => o.out && o !== b[0] || (!o.vx && !o.vy))) {
        moving.current = false
        Object.assign(b[0], HOME, { vx: 0, vy: 0 })
        setLeft((v) => v - 1)
      }
    }
    const draw = () => {
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      c.fillStyle = '#d9b483'; c.fillRect(0, 0, W, H)
      c.fillStyle = '#c9a06c'
      for (let i = 0; i < 70; i++) c.fillRect((i * 97) % W, (i * 57) % H, 3, 2)
      c.beginPath(); c.arc(CX, CY, RING, 0, 7); c.fillStyle = '#e6c899'; c.fill()
      c.lineWidth = 5; c.strokeStyle = '#fffdf5'; c.stroke()
      const s = balls.current[0]
      if (pull.current && !moving.current) {
        const dx = s.x - pull.current.x, dy = s.y - pull.current.y, d = Math.min(130, Math.hypot(dx, dy))
        const a = Math.atan2(dy, dx)
        c.fillStyle = '#14352a'
        for (let k = 1; k <= 9; k++) { const q = 22 + k * d * 0.19; c.beginPath(); c.arc(s.x + Math.cos(a) * q, s.y + Math.sin(a) * q, 5 - k * 0.35, 0, 7); c.fill() }
      }
      for (const o of balls.current) {
        c.globalAlpha = o.out && o !== s ? 0.45 : 1
        c.beginPath(); c.ellipse(o.x, o.y + o.r * 0.75, o.r, o.r * 0.4, 0, 0, 7); c.fillStyle = '#0002'; c.fill()
        c.beginPath(); c.arc(o.x, o.y, o.r, 0, 7); c.fillStyle = o.c; c.fill()
        c.beginPath(); c.ellipse(o.x, o.y, o.r * 0.75, o.r * 0.28, 0.7, 0, 7); c.fillStyle = '#ffffff88'; c.fill()
        c.beginPath(); c.arc(o.x - o.r * 0.35, o.y - o.r * 0.4, o.r * 0.2, 0, 7); c.fillStyle = '#fff'; c.fill()
      }
      c.globalAlpha = 1
    }
    const loop = (now: number) => {
      acc = Math.min(60, acc + now - last); last = now
      while (acc >= 8) { stepAll(); acc -= 8 }
      draw(); raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    if (ended.current || (out < total && left > 0)) return
    ended.current = true
    const h = setTimeout(() => finish(out === total ? 3 : out >= total / 2 ? 2 : 1), 900)
    return () => clearTimeout(h)
  }, [out, left]) // eslint-disable-line

  const at = (e: PointerEvent) => { const r = canvas.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H } }
  const release = () => {
    const s = balls.current[0], q = pull.current
    pull.current = null
    if (!q || moving.current || left <= 0 || ended.current) return
    const dx = s.x - q.x, dy = s.y - q.y, d = Math.hypot(dx, dy)
    if (d < 14) return
    const v = Math.min(130, d) / 22
    s.vx = (dx / d) * v; s.vy = (dy / d) * v; s.out = false
    moving.current = true; play('tap')
  }
  return (
    <div className="mx-auto max-w-md">
      <div className="mb-3 flex justify-between font-kufi text-lg font-bold"><span>{t(['هەڵماتی دەرچوو', 'الكرات الخارجة', 'Knocked out'])}: {n(out)} / {n(total)}</span><span>{t(['هەوڵ', 'المحاولات', 'Shots'])}: {n(left)}</span></div>
      <canvas ref={canvas} data-marbles className="mx-auto block w-full touch-none rounded-3xl" style={{ aspectRatio: `${W}/${H}`, maxWidth: 'calc((100dvh - 190px) * .78)' }}
        onPointerDown={(e) => { if (!moving.current) { e.currentTarget.setPointerCapture(e.pointerId); pull.current = at(e) } }} onPointerMove={(e) => { if (pull.current) pull.current = at(e) }} onPointerUp={release} onPointerCancel={() => { pull.current = null }} />
    </div>
  )
}
