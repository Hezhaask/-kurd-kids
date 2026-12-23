import type { ReactNode } from 'react'

const INK = '#2b2118'
const Eyes = ({ y = 50, dx = 15, r = 5.5, x = 50 }) => (
  <g style={{ animation: 'blink 5s infinite', transformOrigin: `${x}px ${y}px` }}>
    {[-dx, dx].map((d) => (
      <g key={d}>
        <circle cx={x + d} cy={y} r={r} fill={INK} />
        <circle cx={x + d + 1.8} cy={y - 2} r={r * 0.35} fill="#fff" />
      </g>
    ))}
  </g>
)
const Cheeks = ({ y = 62, dx = 25 }) => <>{[-dx, dx].map((d) => <circle key={d} cx={50 + d} cy={y} r="5.5" fill="#fb7185" opacity=".45" />)}</>
const Smile = ({ y = 68, w = 8 }) => <path d={`M${50 - w} ${y}q${w} ${w} ${w * 2} 0`} fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />

const HEADS: Record<string, { bg: string; art: ReactNode }> = {
  kew: {
    bg: '#fed7aa',
    art: (
      <>
        <ellipse cx="50" cy="54" rx="34" ry="33" fill="#a8b3bd" />
        <path d="M18 48c4-24 60-24 64 0-4-6-60-6-64 0Z" fill="#8492a0" />
        <path d="M22 44C14 74 34 88 50 88s36-14 28-44" fill="#fff7e8" stroke="#2b2118" strokeWidth="6" strokeLinecap="round" />
        <Eyes y={50} dx={14} r={6} />
        <path d="M50 54l10 8-10 10-10-10Z" fill="#e5383b" />
        <path d="M40 62h20" stroke="#a61e22" strokeWidth="1.8" />
      </>
    ),
  },
  goat: {
    bg: '#bbf7d0',
    art: (
      <>
        <path d="M36 32C30 6 14 6 8 22M64 32c6-26 22-26 28-10" fill="none" stroke="#6b4f35" strokeWidth="9" strokeLinecap="round" />
        <path d="M24 44 6 50l18 8ZM76 44l18 6-18 8Z" fill="#b98755" />
        <path d="M50 24c24 0 28 18 24 36-3 16-14 28-24 28S29 76 26 60c-4-18 0-36 24-36Z" fill="#cf9d68" />
        <ellipse cx="50" cy="72" rx="15" ry="13" fill="#f3dcc0" />
        <path d="M42 86q8 16 16 0" fill="#6b4f35" />
        <Eyes y={50} dx={14} />
        <path d="M45 67h10l-5 5Z" fill={INK} /><Smile y={75} w={6} />
      </>
    ),
  },
  rabbit: {
    bg: '#fbcfe8',
    art: (
      <>
        {[34, 66].map((x) => <g key={x}><ellipse cx={x} cy="24" rx="10" ry="24" fill="#f5efe6" /><ellipse cx={x} cy="26" rx="4.5" ry="16" fill="#f9a8b8" /></g>)}
        <circle cx="50" cy="60" r="30" fill="#f5efe6" />
        <Eyes y={56} dx={13} /><Cheeks y={67} dx={20} />
        <path d="M46 64h8l-4 4Z" fill="#e56b85" /><Smile y={71} w={6} />
        <path d="M46 76h8v7h-8Z" fill="#fff" stroke="#d9cdb8" />
      </>
    ),
  },
  fox: {
    bg: '#bae6fd',
    art: (
      <>
        <path d="M16 12 44 32 20 50ZM84 12 56 32l24 18Z" fill="#dd6b20" /><path d="M22 22l14 11-12 9ZM78 22 64 33l12 9Z" fill="#4a2411" />
        <path d="M50 26c30 0 38 16 36 28L50 92 14 54c-2-12 6-28 36-28Z" fill="#f08434" />
        <path d="M14 55c14-6 28 2 36 16 8-14 22-22 36-16L50 92Z" fill="#fff6ea" />
        <Eyes y={52} dx={16} /><ellipse cx="50" cy="84" rx="6" ry="5" fill={INK} />
      </>
    ),
  },
  bear: {
    bg: '#fde68a',
    art: (
      <>
        {[24, 76].map((x) => <g key={x}><circle cx={x} cy="28" r="13" fill="#7a4d2c" /><circle cx={x} cy="28" r="6" fill="#d9a878" /></g>)}
        <circle cx="50" cy="55" r="34" fill="#8f5c36" /><ellipse cx="50" cy="69" rx="17" ry="13" fill="#e8c39a" />
        <Eyes y={50} dx={14} /><ellipse cx="50" cy="63" rx="6" ry="4.5" fill={INK} /><Smile y={70} w={6} />
      </>
    ),
  },
  deer: {
    bg: '#d9f99d',
    art: (
      <>
        <path d="M38 30C34 18 30 14 18 6m13 14L20 24M62 30c4-12 8-16 20-24M69 20l11 4" fill="none" stroke="#7b5836" strokeWidth="6" strokeLinecap="round" />
        <path d="M26 40 6 38l16 16ZM74 40l20-2-16 16Z" fill="#c98a4b" />
        <path d="M50 26c22 0 28 16 24 32-3 14-12 30-24 30S29 72 26 58c-4-16 2-32 24-32Z" fill="#d99a58" />
        <ellipse cx="50" cy="76" rx="13" ry="11" fill="#fbe9d2" />
        {[[44, 34], [56, 34], [50, 41]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.6" fill="#fbe9d2" />)}
        <Eyes y={54} dx={14} r={6} /><ellipse cx="50" cy="71" rx="5" ry="4" fill={INK} /><Smile y={76} w={5} />
      </>
    ),
  },
  lion: {
    bg: '#fecaca',
    art: (
      <>
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={50 + 33 * Math.cos(i * 0.5236)} cy={52 + 33 * Math.sin(i * 0.5236)} r="13" fill={i % 2 ? '#a8501a' : '#c2621f'} />)}
        <circle cx="50" cy="52" r="30" fill="#f7b844" /><ellipse cx="50" cy="66" rx="14" ry="11" fill="#fff1d2" />
        <Eyes y={48} dx={12} /><path d="M43 59h14l-7 7Z" fill={INK} /><Smile y={69} w={6} />
      </>
    ),
  },
  eagle: {
    bg: '#c7d2fe',
    art: (
      <>
        <path d="M14 92c0-20 12-28 36-28s36 8 36 28Z" fill="#5b3a21" />
        <path d="M50 14c26 0 34 18 32 36-2 20-14 30-32 30S20 70 18 50c-2-18 6-36 32-36Z" fill="#fdfaf3" />
        <path d="M24 74l8 12 8-9 10 12 10-12 8 9 8-12" fill="#fdfaf3" />
        <path d="M24 38l18 7M76 38l-18 7" stroke="#c9b797" strokeWidth="5" strokeLinecap="round" />
        <Eyes y={50} dx={15} /><path d="M38 56c4-6 20-6 24 0-1 10-6 12-10 20-5-6-13-10-14-20Z" fill="#f5a623" /><path d="M42 61h16" stroke="#b5700d" strokeWidth="2" />
      </>
    ),
  },
}

HEADS.qaspa = {
  bg: '#facc15',
  art: (
    <>
      {HEADS.kew.art}
      <path d="M17 40C15 14 32 4 50 4s35 10 33 36c-18-9-48-9-66 0Z" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <path d="M22 20l12 15M34 9l16 25M48 5l16 29M66 34 78 20M50 34 66 9M36 34 52 5" stroke={INK} strokeWidth="2.4" />
      <path d="M16 41c18-11 50-11 68 0" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
    </>
  ),
}

/** bare drops the coloured tile, for animals that stand in a scene. */
export const Avatar = ({ id, size = 56, bare = false }: { id: string; size?: number; bare?: boolean }) => {
  const h = HEADS[id] ?? HEADS.kew
  if (bare) return <svg viewBox="2 0 96 92" width={size} height={size} aria-hidden="true">{h.art}</svg>
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" className="shrink-0">
      <defs><clipPath id={`av-${id}`}><rect width="100" height="100" rx="30" /></clipPath></defs>
      <rect width="100" height="100" rx="30" fill={h.bg} />
      <g clipPath={`url(#av-${id})`} transform="translate(4 7) scale(.92)">{h.art}</g>
    </svg>
  )
}

/** Qaspa the partridge (کەو), in a jamana headscarf and a sash. */
export function Qaspa({ size = 160, mood = 'happy', wave = false, className = '' }: { size?: number; mood?: 'happy' | 'think' | 'sad'; wave?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} className={className} aria-hidden="true">
      <ellipse cx="100" cy="212" rx="52" ry="7" fill="#000" opacity=".13" />
      <path d="M82 188v18m-13 3h26M118 188v18m-13 3h26" stroke="#d62839" strokeWidth="7" strokeLinecap="round" />
      <g className="bob">
        <path d="M150 150c26-2 38 8 42 22-18 4-34 2-46-6Z" fill="#8a5a3b" />
        <path d="M100 74c44 0 62 34 62 66 0 36-28 54-62 54s-62-18-62-54c0-32 18-66 62-66Z" fill="#9fb0bf" />
        <path d="M56 116c14-10 74-10 88 0 6 40-10 70-44 70s-50-30-44-70Z" fill="#fff3dc" />
        {/* barred flanks */}
        {[-1, 1].map((s) => <g key={s} transform={`translate(100 0) scale(${s} 1)`} fill="none" strokeLinecap="round" strokeWidth="5">
          <path d="M44 142q10 12 6 26M35 146q8 11 4 26" stroke="#3b2417" /><path d="M39.5 144q9 11 5 26" stroke="#c8703a" />
        </g>)}
        {/* sash */}
        <path d="M43 158c32 12 82 12 114 0l-3 16c-32 11-76 11-108 0Z" fill="#c1272d" />
        <path d="M52 166l8-5 8 7 8-5 8 7 8-6 8 6 8-6 8 6 8-7 8 5 8-7 8 5" fill="none" stroke="#facc15" strokeWidth="3" strokeLinejoin="round" />
        {/* wings */}
        <path d="M44 116c-20 10-24 32-14 48 12-6 20-20 22-34Z" fill="#7b8fa1" />
        <g style={wave ? { animation: 'wave .7s ease-in-out 6', transformOrigin: '154px 126px' } : undefined}>
          <path d={wave ? 'M150 124c10-26 26-36 40-34 0 22-10 40-32 50Z' : 'M156 116c20 10 24 32 14 48-12-6-20-20-22-34Z'} fill="#7b8fa1" />
        </g>
        {/* head */}
        <circle cx="100" cy="72" r="43" fill="#aebcc9" />
        <path d="M61 70c-2 40 20 52 39 52s41-12 39-52" fill="#fffaf0" stroke="#2b2118" strokeWidth="8" strokeLinecap="round" />
        <g style={{ animation: 'blink 4.5s infinite', transformOrigin: '100px 74px' }}>
          {[80, 120].map((x) => <g key={x}><circle cx={x} cy="74" r="12" fill="#e5383b" /><circle cx={x} cy="74" r="9" fill="#fff" /><circle cx={x + (mood === 'think' ? 3 : 0)} cy={mood === 'think' ? 71 : 75} r="6.5" fill="#2b2118" /><circle cx={x + 2} cy="72" r="2.2" fill="#fff" /></g>)}
        </g>
        {mood === 'happy' ? <><path d="M87 86q13-9 26 0-3 20-13 22-10-2-13-22Z" fill="#a61e22" /><path d="M86 86q14-13 28 0-14 9-28 0Z" fill="#e5383b" /></> : <><path d="M87 86q13-11 26 0l-13 17Z" fill="#e5383b" /><path d="M89 90h22" stroke="#a61e22" strokeWidth="2.5" /></>}
        {mood === 'sad' && <path d="M70 58l14-5M130 58l-14-5" stroke="#2b2118" strokeWidth="4" strokeLinecap="round" />}
        {/* jamana */}
        <path d="M55 58c-4-30 20-44 45-44s49 14 45 44c-24-12-66-12-90 0Z" fill="#fff" />
        <clipPath id="jm"><path d="M55 58c-4-30 20-44 45-44s49 14 45 44c-24-12-66-12-90 0Z" /></clipPath>
        <g clipPath="url(#jm)" stroke="#26302c" strokeWidth="3.4">{[...Array(9)].map((_, i) => <path key={i} d={`M${30 + i * 15} 10l30 56M${170 - i * 15} 10l-30 56`} />)}</g>
        <path d="M53 58c24-14 70-14 94 0" fill="none" stroke="#26302c" strokeWidth="6" strokeLinecap="round" />
        <path d="M143 54c14 4 18 16 14 28l-12-14Z" fill="#fff" stroke="#26302c" strokeWidth="3" strokeLinejoin="round" />
      </g>
    </svg>
  )
}
