import { Info, LoaderCircle, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import ClosestNote from '../../components/ClosestNote'
import { buttonStyles, inputStyles, PageIntro } from '../../components/ui'
import { useI18n } from '../../i18n/I18nProvider'
import { useSession } from '../../store/Session'
import { matchOrClosest } from '../../utils/closest'

const EMPTY = { q: '', role: '', action: '', from: '', to: '' }
// A date picked on the page covers that whole day where the person is
const dayStart = (day) => new Date(`${day}T00:00`).toISOString()
const dayAfter = (day) => new Date(new Date(`${day}T00:00`).getTime() + 864e5).toISOString()

function query(scope, filters, before) {
  const { q, role, action, from, to } = filters
  const params = { scope, ...(q.trim() && { q: q.trim() }), ...(role && { role }), ...(action && { action }), ...(from && { from: dayStart(from) }), ...(to && { to: dayAfter(to) }), ...(before && { before }) }
  return `activity?${new URLSearchParams(params)}`
}

function Entry({ entry, showActor }) {
  const { t, L, date } = useI18n()
  const when = date(entry.at, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
  const title = L(entry.item.title)
  return (
    <li className="grid gap-1 px-5 py-3.5 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-4">
      <time dateTime={entry.at} className="text-xs text-ink-2 tabular-nums sm:pt-0.5">
        {when}
      </time>
      <div className="min-w-0">
        <p className="text-sm">
          {showActor && (
            <>
              <span className="font-semibold">{entry.name}</span> <span className="text-xs text-ink-2">· {t(`roles.${entry.role}`)}</span>
              <br />
            </>
          )}
          <span className={showActor ? '' : 'font-semibold'}>{t(`activity.actions.${entry.action}`)}</span>
          {entry.sample && <span className="ml-2 rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-semibold text-ink-2">{t('activity.sample')}</span>}
        </p>
        {title && (
          <p className="mt-0.5 text-sm break-words text-ink-2">
            <span className="text-xs font-semibold tracking-wide uppercase">{t(`activity.types.${entry.item.type}`)}</span> · {title}
          </p>
        )}
      </div>
    </li>
  )
}

// One activity list. scope: all (owners), review (the government desk), own (any account, on its profile).
// The server decides what each account may see; this page only asks.
export default function ActivityLog({ scope = 'all', embedded = false }) {
  const { t, num } = useI18n()
  const { shared } = useSession()
  const [filters, setFilters] = useState(EMPTY)
  const [typed, setTyped] = useState('')
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)
  const [more, setMore] = useState(false)
  // Once more pages are open, new activity does not reload the list under the reader
  // (the mark of the moment they opened, so the list is not asked for again)
  const [frozen, setFrozen] = useState(null)
  const watch = frozen ?? shared?.rev
  const change = (next) => {
    setFrozen(null)
    setFilters(next)
  }
  const set = (key) => (event) => change((f) => ({ ...f, [key]: event.target.value }))

  // Typing waits a moment, so each letter is not a request
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((f) => (f.q === typed ? f : { ...f, q: typed }))
      if (typed !== filters.q) setFrozen(null)
    }, 300)
    return () => clearTimeout(timer)
  }, [typed, filters.q])

  // The first page again when a filter changes, and when something new happens
  useEffect(() => {
    let live = true
    api('GET', query(scope, filters)).then(
      (answer) => {
        if (!live) return
        setData(answer)
        setFailed(false)
      },
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [scope, filters, watch])

  async function loadMore() {
    setMore(true)
    try {
      const next = await api('GET', query(scope, filters, data.next))
      setFrozen((f) => f ?? watch)
      setData((d) => ({ ...d, entries: [...d.entries, ...next.entries], next: next.next }))
    } catch {
      setFailed(true)
    }
    setMore(false)
  }

  // Nothing passed every filter: the server sends the candidates, and the page picks the closest the usual way
  const checks = [
    filters.role && ((e) => e.role === filters.role),
    filters.action && ((e) => e.action === filters.action),
    filters.from && ((e) => e.at >= dayStart(filters.from)),
    filters.to && ((e) => e.at < dayAfter(filters.to)),
  ].filter(Boolean)
  const near = data && !data.total && data.near ? matchOrClosest(data.near, checks) : { shown: [], closest: false }
  const shown = near.closest ? near.shown : (data?.entries ?? [])
  const filtered = Object.entries(filters).some(([key, value]) => value && EMPTY[key] !== value)
  const id = `activity-${scope}`

  return (
    <div className={embedded ? '' : 'mx-auto max-w-5xl'}>
      {embedded ? (
        <>
          <h3 className="text-xs font-semibold tracking-[0.12em] text-ink-2 uppercase">{t('activity.titleOwn')}</h3>
          <p className="mt-1 text-sm text-ink-2">{t('activity.bodyOwn')}</p>
        </>
      ) : (
        <PageIntro title={t(scope === 'all' ? 'activity.titleAll' : 'activity.titleReview')} body={t(scope === 'all' ? 'activity.bodyAll' : 'activity.bodyReview')} />
      )}

      <div className={`grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(2,minmax(0,1fr))] ${embedded ? 'mt-3' : ''}`}>
        <label htmlFor={`${id}-q`} className="relative sm:col-span-2 lg:col-span-1">
          <span className="sr-only">{t('activity.search')}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-2" aria-hidden="true" />
          <input id={`${id}-q`} type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t('activity.search')} className={`${inputStyles} pl-10`} />
        </label>
        {scope !== 'own' && (
          <label htmlFor={`${id}-role`}>
            <span className="sr-only">{t('activity.role')}</span>
            <select id={`${id}-role`} value={filters.role} onChange={set('role')} className={inputStyles}>
              <option value="">{t('activity.allRoles')}</option>
              {(data?.roles ?? []).map((role) => (
                <option key={role} value={role}>
                  {t(`roles.${role}`)}
                </option>
              ))}
            </select>
          </label>
        )}
        <label htmlFor={`${id}-action`} className={scope === 'own' ? 'lg:col-span-2' : ''}>
          <span className="sr-only">{t('activity.action')}</span>
          <select id={`${id}-action`} value={filters.action} onChange={set('action')} className={inputStyles}>
            <option value="">{t('activity.allActions')}</option>
            {(data?.actions ?? [])
              .map((action) => [action, t(`activity.actions.${action}`)])
              .sort((a, b) => a[1].localeCompare(b[1]))
              .map(([action, label]) => (
                <option key={action} value={action}>
                  {label}
                </option>
              ))}
          </select>
        </label>
        <label htmlFor={`${id}-from`} className="grid gap-1 text-xs font-semibold text-ink-2">
          {t('activity.from')}
          <input id={`${id}-from`} type="date" value={filters.from} max={filters.to || undefined} onChange={set('from')} className={`${inputStyles} font-normal`} />
        </label>
        <label htmlFor={`${id}-to`} className="grid gap-1 text-xs font-semibold text-ink-2">
          {t('activity.to')}
          <input id={`${id}-to`} type="date" value={filters.to} min={filters.from || undefined} onChange={set('to')} className={`${inputStyles} font-normal`} />
        </label>
        <div className="flex flex-wrap items-end justify-between gap-2 sm:col-span-2 lg:col-span-1">
          <span className="pb-2.5 text-sm text-ink-2 tabular-nums" aria-live="polite">
            {data && t('activity.results', { n: num(data.total) })}
          </span>
          {(filtered || typed) && (
            <button
              type="button"
              onClick={() => {
                setTyped('')
                change(EMPTY)
              }}
              className={`${buttonStyles.ghost} py-2`}
            >
              {t('activity.clear')}
            </button>
          )}
        </div>
      </div>

      {!embedded && (
        <p className="mt-3 flex items-start gap-2 text-sm text-ink-2">
          <Info className="mt-0.5 size-4 shrink-0" /> {t('activity.browserOnly')} {t('activity.sampleNote')}
        </p>
      )}

      {near.closest && <ClosestNote className="mt-4" />}

      <div className="mt-4 rounded-2xl border border-line bg-surface">
        {failed && !data ? (
          <p className="px-5 py-8 text-ink-2">{t('activity.loadFailed')}</p>
        ) : !data ? (
          <p className="flex items-center gap-2 px-5 py-8 text-ink-2">
            <LoaderCircle className="size-4 animate-spin" /> {t('activity.loading')}
          </p>
        ) : shown.length ? (
          <ul className="divide-y divide-line">
            {shown.map((entry) => (
              <Entry key={entry.id} entry={entry} showActor={scope !== 'own'} />
            ))}
          </ul>
        ) : (
          <p className="px-5 py-8 text-ink-2">{filters.q ? t('activity.noneSearch') : t('activity.none')}</p>
        )}
        {data?.next && !near.closest && (
          <div className="border-t border-line p-3 text-center">
            <button type="button" disabled={more} onClick={loadMore} className={buttonStyles.ghost}>
              {more ? <LoaderCircle className="size-4 animate-spin" /> : null} {t('activity.more')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export const AllActivity = () => <ActivityLog scope="all" />
export const ReviewActivity = () => <ActivityLog scope="review" />
