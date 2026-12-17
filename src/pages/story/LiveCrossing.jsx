import { BadgeCheck, CircleCheck, LoaderCircle, Play, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { appUrl } from '../../appUrl'
import { usePasscode } from '../../components/Passcode'
import Qr from '../../components/Qr'
import { useI18n } from '../../i18n/I18nProvider'
import { useDemo } from '../../store/DemoStore'
import { firstName } from './firstName'

const button = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 font-semibold text-accent-ink disabled:opacity-60'

// The last part of the story. With the review desk signed in on this computer (`requests`), a real
// ID arrives here and its approval sends that person across the bridge. Everyone else gets a
// replay: the server gives sign-ups to the review desk only.
export default function LiveCrossing({ requests, crossing, onReplay }) {
  const { t } = useI18n()
  const { dispatch } = useDemo()
  const confirm = usePasscode()
  const [busy, setBusy] = useState(false)

  if (crossing.on) {
    const key = crossing.done ? (crossing.replay ? 'replayDone' : 'crossed') : crossing.replay ? 'replayTag' : 'crossing'
    return (
      <div aria-live="polite">
        <p className="text-xl font-semibold text-accent">{t(`story.live.${key}`, { name: crossing.name })}</p>
        {crossing.done && !crossing.replay && <p className="mt-2 text-brand-ink/75">{t('story.live.crossedNote')}</p>}
      </div>
    )
  }

  if (!requests) {
    return (
      <button type="button" onClick={onReplay} className={button}>
        <Play className="size-5" /> {t('story.live.replay')}
      </button>
    )
  }

  // First come, first served, so a second sign-up does not push the first one away
  const request = requests.findLast((r) => r.status === 'pending')
  if (!request) {
    return (
      <div className="flex items-center gap-5">
        <div className="rounded-2xl bg-white p-3 max-sm:hidden">
          <Qr url={appUrl('/onboarding')} label={t('story.live.qr')} className="size-28 lg:size-36" />
        </div>
        <div>
          <p className="text-lg font-semibold max-sm:hidden">{t('story.live.scan')}</p>
          <p role="status" className="flex items-center gap-2 text-brand-ink/75 sm:mt-2">
            <LoaderCircle className="size-4 animate-spin" /> {t('story.live.waiting')}
          </p>
        </div>
      </div>
    )
  }

  const name = firstName(request.name)
  const { checks } = request
  const failed = Object.values(checks).includes(false)
  const result = !checks.number ? 'number' : !checks.unused ? 'unused' : failed ? 'mismatch' : 'match'

  async function approve() {
    if (!(await confirm(t('story.live.approve', { name })))) return
    setBusy(true)
    await dispatch({ type: 'decideId', id: request.id, approve: true })
    setBusy(false)
  }

  return (
    <div aria-live="polite" className="w-full max-w-sm rounded-2xl bg-white p-5 text-[#142a2e]">
      <p className="text-xl font-semibold">{t('story.live.sent', { name })}</p>
      <p className={`mt-2 flex items-start gap-2 font-semibold ${failed ? 'text-[#be4337]' : 'text-[#2e8657]'}`}>
        {failed ? <ShieldAlert className="mt-0.5 size-5 shrink-0" /> : <CircleCheck className="mt-0.5 size-5 shrink-0" />} {t(`account.desk.result.${result}`)}
      </p>
      {failed ? (
        // A wrong ID is decided on the desk, where the photo and the reasons are
        <Link to="/government/ids" className={`${button} mt-4 w-full`}>
          {t('story.live.look')}
        </Link>
      ) : (
        <button type="button" disabled={busy} onClick={approve} className={`${button} mt-4 w-full`}>
          <BadgeCheck className="size-5" /> {t('story.live.approve', { name })}
        </button>
      )}
    </div>
  )
}
