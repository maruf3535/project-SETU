import { ArrowLeft, ArrowRight, Maximize, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import LanguageToggle from '../../components/LanguageToggle'
import SetuMark from '../../components/SetuMark'
import { useI18n } from '../../i18n/I18nProvider'
import { useSession } from '../../store/Session'
import BridgeScene, { CROSS_MS } from './BridgeScene'
import { EXTRAS } from './extraIds'
import Extras from './Extras'
import { firstName } from './firstName'
import LiveCrossing from './LiveCrossing'

const LAST = 6
const LIVE = 5
const NOBODY = { on: false }

// Setu in two minutes, for presenting: the bridge is built one step at a time, then somebody crosses
// it live. Arrow keys or a clicker move it, 1–5 open the extra panels, R plays the replay.
export default function Story() {
  const { t } = useI18n()
  const { shared } = useSession()
  // The step is in the address, so a reload in the middle of a talk stays where it was
  const [params, setParams] = useSearchParams()
  const asked = Number.parseInt(params.get('step') ?? '1', 10) - 1
  const step = Math.min(Math.max(Number.isNaN(asked) ? 0 : asked, 0), LAST)
  const [extra, setExtra] = useState(null)
  const [crossing, setCrossing] = useState(NOBODY)
  const timers = useRef([])
  // The newest step, also between two quick presses of a clicker
  const at = useRef(step)
  useEffect(() => {
    at.current = step
  }, [step])

  // Where the text ends, so the bridge can take all the room that is left
  const textRow = useRef(null)
  const [top, setTop] = useState(240)
  useLayoutEffect(() => {
    const measure = () => setTop(textRow.current.offsetTop + textRow.current.offsetHeight)
    const watcher = new ResizeObserver(measure)
    watcher.observe(textRow.current)
    return () => watcher.disconnect()
  }, [])

  const stop = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setCrossing(NOBODY)
  }, [])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const go = useCallback(
    (next) => {
      stop()
      at.current = Math.min(Math.max(next, 0), LAST)
      setParams(at.current ? { step: String(at.current + 1) } : {}, { replace: true })
    },
    [setParams, stop],
  )

  // Stands on the left bank for a moment, so everyone can read the name, and then walks
  const cross = useCallback(
    (person) => {
      stop()
      setCrossing({ ...person, on: true })
      timers.current = [
        setTimeout(() => setCrossing({ ...person, on: true, gone: true }), 1200),
        setTimeout(() => setCrossing({ ...person, on: true, gone: true, done: true }), 1200 + CROSS_MS),
      ]
    },
    [stop],
  )
  const replay = useCallback(() => cross({ name: t('story.live.sample'), replay: true }), [cross, t])

  // Approved here, on the review desk or on another device: whoever was waiting crosses
  const requests = shared?.idRequests
  const waiting = useRef(new Set())
  useEffect(() => {
    for (const request of requests ?? []) {
      if (request.status === 'pending') waiting.current.add(request.id)
      else if (waiting.current.delete(request.id) && request.status === 'approved' && at.current === LIVE) cross({ name: firstName(request.name) })
    }
  }, [requests, cross])

  useEffect(() => {
    function onKey(event) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input, textarea, select')) return
      if (extra) {
        if (event.key === 'Escape') setExtra(null)
        return
      }
      // A passcode question or another dialog is open
      if (document.querySelector('[role="dialog"]')) return
      const { key } = event
      if (key === 'ArrowRight' || key === 'PageDown') go(at.current + 1)
      else if (key === 'ArrowLeft' || key === 'PageUp') go(at.current - 1)
      else if (key === 'Home') go(0)
      else if (key.toLowerCase() === 'r' && at.current === LIVE) replay()
      else if (EXTRAS[Number(key) - 1]) setExtra(EXTRAS[Number(key) - 1])
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [extra, go, replay])

  const text = t('story.steps')[step]
  const viewer = step === LIVE && !requests
  const title = viewer ? t('story.live.replayTitle') : text.title
  const body = viewer ? t('story.live.replayBody') : text.body
  const round = 'grid size-12 shrink-0 place-items-center rounded-full border border-brand-ink/30 hover:bg-brand-ink/10 disabled:opacity-30'

  return (
    <main className="screen-fit story-sky relative flex min-h-[34rem] flex-col overflow-hidden text-brand-ink">
      <div className="relative flex flex-1 flex-col">
        <BridgeScene step={step} crossing={step === LIVE ? crossing : NOBODY} top={top} full={step === LIVE} />
        <header className="relative flex items-center gap-3 px-5 pt-4 sm:px-8">
          <Link to="/" className="flex flex-1 items-center gap-2.5">
            <SetuMark className="size-9" />
            <span className="font-display text-2xl font-semibold tracking-tight">{t('brand.name')}</span>
          </Link>
          <LanguageToggle />
          {document.fullscreenEnabled && (
            <button
              type="button"
              aria-label={t('story.fullscreen')}
              title={t('story.fullscreen')}
              onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})}
              className="grid size-10 place-items-center rounded-full border border-brand-ink/30 hover:bg-brand-ink/10 max-sm:hidden"
            >
              <Maximize className="size-4" />
            </button>
          )}
        </header>

        <div ref={textRow} className="relative flex w-full flex-col gap-5 px-5 pt-5 sm:px-8 md:flex-row md:items-start md:justify-between md:gap-10 lg:px-12 lg:pt-6">
          <div key={step} aria-live="polite" className="story-text max-w-3xl">
            <h1 className="font-display text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl xl:text-[3.5rem] 2xl:text-7xl">{title}</h1>
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-brand-ink/80 lg:text-xl 2xl:text-2xl">{body}</p>
            {text.source && <p className="mt-2 text-sm text-brand-ink/60">{text.source}</p>}
          </div>
          {step === LIVE && <LiveCrossing requests={requests} crossing={crossing} onReplay={replay} />}
        </div>

        {/* On a small screen the drawing keeps at least this much room */}
        <div className="min-h-44 flex-1" />
      </div>

      <footer className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-[#102a30] px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8">
        <nav aria-label={t('story.more')} className="-mx-2 flex min-w-0 overflow-x-auto max-md:order-2 max-md:w-full">
          {EXTRAS.map((id) => (
            <button key={id} type="button" onClick={() => setExtra(id)} className="min-h-10 shrink-0 rounded-full px-3 text-sm font-semibold whitespace-nowrap text-brand-ink/75 hover:bg-brand-ink/10 hover:text-brand-ink">
              {t(`story.extras.${id}.tab`)}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-3 max-md:w-full">
          <p className="sr-only">{t('story.step', { n: step + 1, all: LAST + 1 })}</p>
          <span aria-hidden="true" className="flex flex-1 gap-1.5 md:mr-3">
            {Array.from({ length: LAST + 1 }, (_, i) => (
              <span key={i} className={`h-1.5 w-5 rounded-full max-md:w-auto max-md:max-w-5 max-md:flex-1 transition-colors ${i <= step ? 'bg-accent' : 'bg-brand-ink/25'}`} />
            ))}
          </span>
          <button type="button" onClick={() => go(at.current - 1)} disabled={step === 0} aria-label={t('story.back')} className={round}>
            <ArrowLeft className="size-5" />
          </button>
          {step < LAST ? (
            <button type="button" onClick={() => go(at.current + 1)} className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-accent px-6 font-semibold whitespace-nowrap text-accent-ink">
              {t('story.next')} <ArrowRight className="size-5" />
            </button>
          ) : (
            <>
              <button type="button" onClick={() => go(0)} aria-label={t('story.again')} title={t('story.again')} className={round}>
                <RotateCcw className="size-5" />
              </button>
              <Link to="/welcome" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-accent px-6 font-semibold whitespace-nowrap text-accent-ink">
                {t('story.enter')} <ArrowRight className="size-5" />
              </Link>
            </>
          )}
        </div>
      </footer>

      {extra && <Extras open={extra} onOpen={setExtra} onClose={() => setExtra(null)} />}
    </main>
  )
}
