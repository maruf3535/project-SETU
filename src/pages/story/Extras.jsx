import { ArrowDown, ArrowRight, BookOpen, Factory, GraduationCap, Landmark, Presentation, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import MemberPhoto from '../../components/MemberPhoto'
import { team } from '../../data/team'
import { useI18n } from '../../i18n/I18nProvider'
import { EXTRAS } from './extraIds'

// The loop, clockwise: each partner gives something to the next one
const PARTNERS = [
  { id: 'student', icon: GraduationCap },
  { id: 'industry', icon: Factory },
  { id: 'government', icon: Landmark },
  { id: 'publisher', icon: BookOpen },
  { id: 'teacher', icon: Presentation },
]
// On a circle, the first partner on top
const around = (i, r) => {
  const a = ((i * 72 - 90) * Math.PI) / 180
  return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]
}

function Loop() {
  const { t } = useI18n()
  const [chosen, setChosen] = useState(0)
  const before = (chosen + 4) % 5
  const name = (i) => t(`story.extras.loop.nodes.${PARTNERS[i].id}.name`)
  const flow = (i) => t(`story.extras.loop.flows.${PARTNERS[i].id}`)

  return (
    <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="relative mx-auto aspect-square w-full max-w-[23rem]">
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden="true">
          {PARTNERS.map(({ id }, i) => {
            const [x1, y1] = around(i + 0.24, 38)
            const [x2, y2] = around(i + 0.76, 38)
            const on = i === chosen || i === before
            return (
              <g key={id} stroke={on ? 'var(--accent)' : 'var(--line)'} fill="none" strokeWidth={on ? 1.4 : 0.9} strokeLinecap="round">
                <path d={`M${x1} ${y1} A38 38 0 0 1 ${x2} ${y2}`} className={on ? 'story-flow' : undefined} strokeDasharray={on ? '3 2.5' : undefined} />
              </g>
            )
          })}
        </svg>
        {PARTNERS.map(({ id, icon: Icon }, i) => {
          const [x, y] = around(i, 38)
          return (
            <button
              key={id}
              type="button"
              aria-pressed={i === chosen}
              onClick={() => setChosen(i)}
              style={{ left: `${x}%`, top: `${y}%` }}
              className={`absolute flex w-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-2xl border px-1 py-2 text-xs font-semibold transition-colors sm:w-28 sm:text-sm ${
                i === chosen ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface text-ink hover:border-primary'
              }`}
            >
              <Icon className="size-5" aria-hidden="true" />
              {name(i)}
            </button>
          )
        })}
      </div>
      <div aria-live="polite">
        <h3 className="font-display text-2xl font-semibold">{name(chosen)}</h3>
        <p className="text-ink-2">{t(`story.extras.loop.nodes.${PARTNERS[chosen].id}.does`)}</p>
        <dl className="mt-5 grid gap-4">
          {[
            ['gives', flow(chosen), name(chosen), name((chosen + 1) % 5)],
            ['gets', flow(before), name(before), name(chosen)],
          ].map(([key, what, from, to]) => (
            <div key={key} className="border-l-4 border-accent pl-4">
              <dt className="text-sm text-ink-2">{t(`story.extras.loop.${key}`)}</dt>
              <dd className="text-xl font-semibold">{what}</dd>
              <dd className="mt-0.5 flex flex-wrap items-center gap-1.5 text-sm text-ink-2">
                {from} <ArrowRight className="size-3.5" aria-hidden="true" /> {to}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}

function Money() {
  const { t } = useI18n()
  const [chosen, setChosen] = useState(0)
  const models = t('story.extras.money.models')
  const model = models[chosen]
  const boxes = [
    [model.from, model.pays, 'bg-accent-soft text-ink'],
    [t('story.extras.money.setu'), model.setu, 'bg-primary text-primary-ink'],
    [model.to, model.gets, 'bg-ok-soft text-ink'],
  ]
  return (
    <>
      <ul className="flex flex-wrap gap-2">
        {models.map((m, i) => (
          <li key={m.name}>
            <button
              type="button"
              aria-pressed={i === chosen}
              onClick={() => setChosen(i)}
              className={`min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors ${i === chosen ? 'border-primary bg-primary text-primary-ink' : 'border-line text-ink hover:border-primary'}`}
            >
              {m.name}
            </button>
          </li>
        ))}
      </ul>
      <div aria-live="polite" className="mt-6">
        <ol className="flex flex-col items-stretch gap-2 md:flex-row md:items-center">
          {boxes.map(([who, what, colors], i) => (
            <li key={i} className="flex flex-col items-center gap-2 md:min-w-0 md:flex-1 md:flex-row">
              {i > 0 && (
                <>
                  <ArrowDown className="size-6 shrink-0 text-accent md:hidden" aria-hidden="true" />
                  <ArrowRight className="size-7 shrink-0 text-accent max-md:hidden" aria-hidden="true" />
                </>
              )}
              <div className={`w-full rounded-2xl p-5 md:min-h-32 ${colors}`}>
                <p className="text-lg font-semibold">{who}</p>
                <p className="mt-1 opacity-85">{what}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-5 font-semibold">{model.rule}</p>
      </div>
    </>
  )
}

function Trust() {
  const { t } = useI18n()
  return (
    <>
      {/* Numbered: one step follows the other */}
      <ol className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
        {t('story.extras.trust.steps').map((step, i) => (
          <li key={step.name} className="border-t-4 border-primary pt-3">
            <p className="text-lg font-semibold">
              <span className="text-primary">{i + 1}.</span> {step.name}
            </p>
            <p className="mt-1 text-ink-2">{step.body}</p>
          </li>
        ))}
      </ol>
      <dl className="mt-8 grid gap-x-6 gap-y-4 rounded-2xl bg-surface-2 p-5 sm:grid-cols-2 lg:grid-cols-4">
        {t('story.extras.trust.rules').map((rule) => (
          <div key={rule.name}>
            <dt className="font-semibold">{rule.name}</dt>
            <dd className="text-ink-2">{rule.body}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

function Plan() {
  const { t, num } = useI18n()
  return (
    <ol className="grid gap-6 md:grid-cols-3">
      {t('story.extras.plan.phases').map((phase, i) => (
        // The gate in the middle is the point of this plan, so it stands out
        <li key={phase.name} className={`rounded-2xl p-6 ${i === 1 ? 'bg-brand text-brand-ink' : 'bg-surface-2'}`}>
          <p className={`font-display text-4xl font-semibold ${i === 1 ? 'text-accent' : 'text-primary'}`}>{num(i + 1)}</p>
          <h3 className="mt-3 text-xl font-semibold">{phase.name}</h3>
          <p className={`mt-2 ${i === 1 ? 'text-brand-ink/80' : 'text-ink-2'}`}>{phase.body}</p>
        </li>
      ))}
    </ol>
  )
}

function Team() {
  const { t } = useI18n()
  return (
    <ul className="grid grid-cols-2 gap-6 lg:grid-cols-4">
      {team.map((member) => (
        <li key={member.email} className="flex flex-col items-center text-center">
          <MemberPhoto member={member} />
          <p className="mt-3 font-semibold">{member.name}</p>
          <p className="text-sm text-ink-2">{t(`landing.team.${member.level}`)}</p>
        </li>
      ))}
    </ul>
  )
}

const panels = { loop: Loop, money: Money, trust: Trust, plan: Plan, team: Team }

// Opens over the bridge, so closing it returns to the same step
export default function Extras({ open, onOpen, onClose }) {
  const { t } = useI18n()
  const box = useRef(null)
  const Panel = panels[open]

  // The keyboard moves into the panel, and back to the button that opened it afterwards
  useEffect(() => {
    const before = document.activeElement
    box.current?.focus()
    return () => before?.focus?.()
  }, [])

  // On a phone the row of tabs is wider than the screen
  useEffect(() => {
    box.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [open])

  return (
    <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={t(`story.extras.${open}.title`)} className="story-panel fixed inset-0 z-40 flex flex-col bg-canvas text-ink outline-none">
      <div className="flex items-center gap-2 border-b border-line bg-surface px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-8">
        <nav aria-label={t('story.more')} className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
          {EXTRAS.map((id) => (
            <button
              key={id}
              type="button"
              aria-current={id === open ? 'page' : undefined}
              onClick={() => onOpen(id)}
              className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold whitespace-nowrap ${id === open ? 'bg-primary text-primary-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'}`}
            >
              {t(`story.extras.${id}.tab`)}
            </button>
          ))}
        </nav>
        <button type="button" onClick={onClose} aria-label={t('story.close')} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface-2">
          <X className="size-5" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-8 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">{t(`story.extras.${open}.title`)}</h2>
          <p className="mt-2 mb-8 max-w-2xl text-lg text-ink-2">{t(`story.extras.${open}.body`)}</p>
          <Panel />
        </div>
      </div>
    </div>
  )
}
