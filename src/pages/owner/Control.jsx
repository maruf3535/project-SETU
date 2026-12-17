import { KeyRound } from 'lucide-react'
import { useState } from 'react'
import { useToast } from '../../components/Toast'
import { PageIntro, Stat } from '../../components/ui'
import { useI18n } from '../../i18n/I18nProvider'
import { useDemo } from '../../store/DemoStore'
import { useSession } from '../../store/Session'

export default function Control() {
  const { t, num } = useI18n()
  const { dispatch } = useDemo()
  const { shared } = useSession()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const { counts } = shared.control
  const on = shared.settings.passcode

  async function toggle() {
    setBusy(true)
    const done = await dispatch({ type: 'setPasscode', on: !on })
    setBusy(false)
    if (done) toast(t(on ? 'account.owner.nowOff' : 'account.owner.nowOn'))
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageIntro title={t('nav.control')} body={t('account.owner.body')} />

      <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5">
        <KeyRound className="size-6 shrink-0 text-primary max-sm:hidden" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h3 id="passcode-switch" className="font-semibold">
            {t('account.owner.passcode')}
          </h3>
          <p className="mt-0.5 text-sm text-ink-2">{t('account.owner.passcodeBody')}</p>
        </div>
        <button type="button" role="switch" aria-checked={on} aria-labelledby="passcode-switch" disabled={busy} onClick={toggle} className="flex min-h-11 shrink-0 items-center gap-2.5 text-sm font-semibold disabled:opacity-60">
          <span className={on ? 'text-ok' : 'text-ink-2'}>{t(on ? 'account.owner.on' : 'account.owner.off')}</span>
          <span className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${on ? 'bg-ok' : 'bg-ink-2/50'}`}>
            <span className={`size-5 rounded-full bg-white transition-transform ${on ? 'translate-x-5' : ''}`} />
          </span>
        </button>
      </div>

      <h3 className="mt-8 mb-3 font-semibold">{t('account.owner.live')}</h3>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat tone="brand" label={t('account.owner.ids')} value={num(counts.idsWaiting)} note={t('account.owner.idsNote', { n: num(counts.idsApproved) })} />
        <Stat label={t('account.owner.accounts')} value={num(counts.accounts)} note={t('account.owner.visitors', { n: num(counts.visitors) })} />
        <Stat label={t('account.owner.challenges')} value={num(counts.challenges)} note={t('account.owner.waiting', { n: num(counts.challengesWaiting) })} />
        <Stat label={t('account.owner.notes')} value={num(counts.notes)} note={t('account.owner.waiting', { n: num(counts.notesWaiting) })} />
      </div>
    </div>
  )
}
