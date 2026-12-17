import { BadgeCheck, Banknote, BookOpen, Briefcase, CircleQuestionMark } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/I18nProvider'

// The drawing is 1200 wide and 420 high. The river lies between x 300 and 900, and four bridge
// parts of 150 fill it. On a wide screen all of it shows; on a phone the view follows the walker.
const WIDTH = 1200
const HEIGHT = 420
const GROUND = 250
const PARTS = [0, 1, 2, 3].map((i) => 300 + i * 150)
const archY = (x) => {
  const t = (x - 300) / 600
  return GROUND - 4 - 432 * t * (1 - t)
}
// Where the student stands at each step, and the sign above them
const WALKER_X = [262, 375, 525, 675, 980, 980, 980]
const SIGNS = [CircleQuestionMark, BookOpen, Briefcase, BadgeCheck, Banknote, Banknote, Banknote]
const CROWD = [40, 68, 92, 120, 146, 176, 204]
const CROSS_FROM = 130
const CROSS_TO = 905
export const CROSS_MS = 6000
const WALK_MS = 1500

function useSize() {
  const ref = useRef(null)
  // Unknown until measured: drawing earlier would make the camera slide in from a wrong place
  const [size, setSize] = useState(null)
  useEffect(() => {
    const watcher = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }))
    watcher.observe(ref.current)
    return () => watcher.disconnect()
  }, [])
  return [ref, size]
}

// Feet at 0,0. The legs swing while the figure is on its way.
function Person({ color, walking, muted }) {
  const dark = muted ? color : '#0c2126'
  return (
    <g opacity={muted ? 0.4 : 1}>
      <g stroke={color} strokeWidth="5" strokeLinecap="round">
        <line x1="0" y1="-22" x2="-5" y2="-2" className={walking ? 'story-leg' : undefined} />
        <line x1="0" y1="-22" x2="5" y2="-2" className={walking ? 'story-leg story-leg-2' : undefined} />
      </g>
      <rect x="-9" y="-48" width="18" height="29" rx="8" fill={color} />
      <circle cx="0" cy="-58" r="8.5" fill={muted ? color : '#f0cfa6'} />
      <path d="M-15 -66 L0 -73 L15 -66 L0 -59 Z" fill={dark} stroke={muted ? 'none' : 'var(--brand-ink)'} strokeOpacity="0.5" />
    </g>
  )
}

const move = (x, y, ms, curve = 'cubic-bezier(0.45, 0, 0.3, 1)') => ({
  transform: `translate(${x}px, ${y}px)`,
  transition: `transform ${ms}ms ${curve}, opacity 300ms`,
})

// `top` is where the text above ends, in pixels. `full` keeps the office clear of it as well; otherwise
// the text may use the empty sky on the left.
export default function BridgeScene({ step, crossing, top, full }) {
  const { t } = useI18n()
  const [ref, size] = useSize()
  const { w, h } = size ?? { w: WIDTH, h: HEIGHT }
  const built = Math.min(step, 4)
  const lit = built === 4
  const pieces = t('story.pieces')

  // The legs move only as long as the walk takes
  const [walking, setWalking] = useState(false)
  const last = useRef(step)
  useEffect(() => {
    if (last.current === step) return undefined
    const moves = WALKER_X[last.current] !== WALKER_X[step]
    last.current = step
    setWalking(moves)
    const timer = setTimeout(() => setWalking(false), WALK_MS)
    return () => clearTimeout(timer)
  }, [step])

  const follow = step >= 1 && step <= 4
  const room = Math.max(h - top, 120)
  const whole = Math.min(w / WIDTH, room / (full ? 362 : 285))
  const near = Math.max(whole, Math.min(room / 300, w / 420))
  const scale = follow || crossing.on ? near : whole
  const focus = crossing.on ? (crossing.gone ? CROSS_TO : CROSS_FROM) : follow ? WALKER_X[step] : WIDTH / 2
  // Never look past the ends of the drawing, unless the screen is wider than the drawing
  const half = w / scale / 2
  const centre = half * 2 >= WIDTH ? WIDTH / 2 : Math.min(Math.max(focus, half), WIDTH - half)
  const camera = {
    transform: `translate(${w / 2 - centre * scale}px, ${h - HEIGHT * scale}px) scale(${scale})`,
    transition: crossing.gone ? `transform ${CROSS_MS}ms linear` : `transform ${WALK_MS}ms cubic-bezier(0.45, 0, 0.3, 1)`,
  }
  const Sign = SIGNS[step]
  const label = { fontSize: 26, fill: 'var(--brand-ink)', textAnchor: 'middle', fontWeight: 600 }

  return (
    <div ref={ref} role="img" aria-label={t('story.scene.alt', { n: built })} className="absolute inset-0 overflow-hidden">
      {size && (
        <svg width={w} height={h} className="absolute inset-0 block" aria-hidden="true">
          <g style={camera}>
            {/* River, then the two banks over it */}
            <rect x="-1500" y="352" width="4200" height="400" fill="#22666a" opacity="0.6" />
            <path
              d="M320 376 h70 M470 392 h90 M640 372 h60 M760 396 h80"
              stroke="var(--brand-ink)"
              strokeOpacity="0.25"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path d={`M-1500 ${GROUND} H300 L284 420 H-1500 Z M900 ${GROUND} H2700 V420 H916 Z`} fill="#2b565c" />
            <path d={`M-1500 ${GROUND} H300 M900 ${GROUND} H2700`} stroke="var(--brand-ink)" strokeOpacity="0.45" strokeWidth="4" />
            <text x="150" y="304" {...label}>
              {t('story.scene.degree')}
            </text>
            <text x="1050" y="304" {...label}>
              {t('story.scene.job')}
            </text>

            {/* The office lights up, window by window, when the bridge reaches it */}
            <rect x="1010" y="66" width="130" height={GROUND - 68} rx="4" fill="#0f2a30" stroke="var(--brand-ink)" strokeOpacity="0.35" strokeWidth="2" />
            {Array.from({ length: 12 }, (_, i) => (
              <rect
                key={i}
                x={1026 + (i % 3) * 37}
                y={84 + Math.floor(i / 3) * 34}
                width="24"
                height="20"
                rx="2"
                fill="var(--accent)"
                opacity={lit ? 1 : 0.12}
                style={{ transition: `opacity 500ms ${lit ? 900 + i * 70 : 0}ms` }}
              />
            ))}
            <rect x="1063" y="222" width="24" height="26" rx="2" fill="var(--accent)" opacity={lit ? 1 : 0.18} />

            {[450, 600, 750].map((x) => (
              <path key={x} d={`M${x} 266 V404`} stroke="#4d7a80" strokeWidth="10" strokeLinecap="round" />
            ))}
            <path
              d="M300 246 Q600 30 900 246"
              pathLength="1"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="1 1.1"
              strokeDashoffset={1 - built / 4}
              opacity={built ? 1 : 0}
              style={{ transition: 'stroke-dashoffset 1100ms 250ms ease-in-out, opacity 200ms' }}
            />

            {PARTS.map((x, i) => {
              const on = built > i
              return (
                <g key={x} opacity={on ? 1 : 0} style={move(0, on ? 0 : -330, on ? 750 : 400, on ? 'cubic-bezier(0.3, 1.2, 0.5, 1)' : 'ease-in')}>
                  {[30, 60, 90, 120].map((dx) => (
                    <path key={dx} d={`M${x + dx} ${archY(x + dx)} V${GROUND}`} stroke="var(--brand-ink)" strokeOpacity="0.3" strokeWidth="1.5" />
                  ))}
                  <rect x={x + 1} y={GROUND - 2} width="148" height="16" rx="3" fill="var(--brand-ink)" />
                  <text x={x + 75} y="304" {...label}>
                    {pieces[i]}
                  </text>
                </g>
              )
            })}

            {CROWD.map((x, i) => (
              <g key={x} transform={`translate(${x} ${GROUND - 2}) scale(${i % 2 ? 0.9 : 1})`}>
                <Person color="#9db9b8" muted />
              </g>
            ))}

            <g style={move(WALKER_X[step], GROUND - 2, WALK_MS)}>
              <Person color="var(--accent)" walking={walking} />
              {!crossing.on && (
                <g key={SIGNS.indexOf(Sign)} className="story-sign">
                  <circle cx="0" cy="-100" r="17" fill="var(--brand-ink)" />
                  <Sign x="-11" y="-111" width="22" height="22" color="#16363d" />
                </g>
              )}
            </g>

            {crossing.on && (
              <g style={move(crossing.gone ? CROSS_TO : CROSS_FROM, GROUND - 2, crossing.gone ? CROSS_MS : 0, 'linear')}>
                <Person color="#5fc3b4" walking={crossing.gone && !crossing.done} />
                <g textAnchor="middle" stroke="var(--brand)" strokeWidth="7" strokeLinejoin="round" paintOrder="stroke">
                  <text y="-86" fontSize="30" fontWeight="700" fill="#ffffff">
                    {crossing.name}
                  </text>
                  {crossing.replay && (
                    <text y="-120" fontSize="18" fontWeight="600" fill="var(--accent)">
                      {t('story.live.replayTag')}
                    </text>
                  )}
                </g>
              </g>
            )}
          </g>
        </svg>
      )}
    </div>
  )
}
