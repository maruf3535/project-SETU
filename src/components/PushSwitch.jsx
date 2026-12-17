import { BellRing, CircleCheck, Info, LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { pushState, turnPushOff, turnPushOn } from '../api/push'
import { useI18n } from '../i18n/I18nProvider'

// Asks for notifications where they help. The browser's own question comes only after the tap.
// `prominent` is for the waiting page; the bell menu shows the quiet version.
export default function PushSwitch({ prominent = false }) {
  const { t, lang } = useI18n()
  const [state, setState] = useState(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let live = true
    pushState().then((next) => live && setState(next), () => live && setState('unsupported'))
    return () => {
      live = false
    }
  }, [])

  async function change(action) {
    setBusy(true)
    setFailed(false)
    try {
      setState(await action())
    } catch {
      setFailed(true)
    }
    setBusy(false)
  }

  if (!state || state === 'unsupported') return null
  const box = prominent ? 'mt-5 rounded-2xl border border-line bg-surface p-4' : 'border-t border-line px-4 py-3'

  if (state === 'blocked' || state === 'install') {
    return (
      <p className={`${box} flex gap-2.5 text-sm text-ink-2`}>
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {t(`account.push.${state}`)}
      </p>
    )
  }

  return (
    <div className={box}>
      {state === 'on' ? (
        <div className="flex items-center gap-2 text-sm">
          <CircleCheck className="size-4 shrink-0 text-ok" aria-hidden="true" />
          <span role="status" className="min-w-0 flex-1">
            {t('account.push.on')}
          </span>
          {!prominent && (
            <button type="button" disabled={busy} onClick={() => change(turnPushOff)} className="min-h-9 font-semibold text-primary disabled:opacity-60">
              {t('account.push.turnOff')}
            </button>
          )}
        </div>
      ) : (
        <>
          <button
            type="button"
            disabled={busy}
            onClick={() => change(() => turnPushOn(lang))}
            className={`flex w-full items-center justify-center gap-2 rounded-xl font-semibold disabled:opacity-60 ${prominent ? 'bg-primary py-3 text-primary-ink' : 'min-h-10 bg-surface-2 text-sm'}`}
          >
            {/* The browser can take several seconds to reach its push service */}
            {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <BellRing className="size-4" aria-hidden="true" />} {t(prominent ? 'account.push.ask' : 'account.push.turnOn')}
          </button>
          {prominent && <p className="mt-2 text-center text-sm text-ink-2">{t('account.push.askBody')}</p>}
        </>
      )}
      {failed && (
        <p role="alert" className="mt-2 text-sm text-bad">
          {t('account.push.failed')}
        </p>
      )}
    </div>
  )
}
