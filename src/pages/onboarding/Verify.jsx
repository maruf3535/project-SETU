import { BadgeCheck, CircleCheck, CircleX, IdCard, ImageUp, Info, LoaderCircle, LogOut, RotateCcw, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { fileUrl, uploadFile } from '../../api/client'
import { shrinkPhoto } from '../../api/shrinkPhoto'
import PushSwitch from '../../components/PushSwitch'
import { SessionWait } from '../../components/RequireRole'
import { useI18n } from '../../i18n/I18nProvider'
import { useSession } from '../../store/Session'
import { recallCardNumber } from './cardNumber'
import { FormError, inputClass } from './fields'
import OnboardingLayout from './OnboardingLayout'

// Step 3: send a photo of the ID and wait. The page follows the account's status on the server,
// so the reviewer's decision appears here without a reload.
export default function Verify() {
  const { t, date } = useI18n()
  const { user, shared, signOut } = useSession()
  const [again, setAgain] = useState(false)

  if (!shared) return <SessionWait />
  if (!user) return <Navigate to="/signin" replace />

  const request = user.verification
  const verified = user.status === 'verified'
  const rejected = !verified && request?.status === 'rejected'
  const waiting = !verified && request?.status === 'pending'
  const clock = (iso) => date(iso, { hour: 'numeric', minute: '2-digit' })

  // Each step: done / current / failed / upcoming
  const steps = [
    {
      title: t('onboarding.verify.submitted'),
      note: request ? t('onboarding.verify.submittedAt', { time: clock(request.submittedAt) }) : t('onboarding.verify.waiting'),
      state: request || verified ? 'done' : 'current',
    },
    {
      title: t('onboarding.verify.review'),
      note: verified
        ? t('account.verify.approvedBy', { by: user.verifiedBy })
        : rejected
          ? t('account.verify.notApproved')
          : waiting
            ? t('onboarding.verify.reviewing')
            : t('account.verify.reviewNote'),
      state: verified ? 'done' : rejected ? 'failed' : request ? 'current' : 'upcoming',
      busy: waiting,
    },
    { title: t('onboarding.verify.badge'), note: t(`onboarding.verify.unlocks.${user.role}`), state: verified ? 'done' : 'upcoming' },
  ]

  return (
    <OnboardingLayout step={3} backTo="/">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-semibold">{t(verified ? 'account.verify.welcome' : 'onboarding.verify.title', { name: user.name })}</h1>
          <p className="mt-2 truncate text-sm text-ink-2">
            {user.name} · {user.email}
          </p>
        </div>
        <button type="button" onClick={signOut} className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm text-ink-2 hover:text-ink">
          <LogOut className="size-4" /> {t('profile.signOut')}
        </button>
      </div>

      {rejected && !again && (
        <div role="status" className="mt-6 rounded-2xl bg-bad-soft p-5">
          <p className="flex items-center gap-2 font-semibold text-bad">
            <CircleX className="size-5 shrink-0" /> {t('account.verify.rejected')}
          </p>
          <p className="mt-2">{request.reason}</p>
          <button type="button" onClick={() => setAgain(true)} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-semibold text-primary-ink">
            <RotateCcw className="size-4" /> {t('account.verify.tryAgain')}
          </button>
        </div>
      )}

      {!verified && (!request || (rejected && again)) && <IdForm user={user} onSent={() => setAgain(false)} />}

      {(waiting || verified) && request?.fileId && (
        <div className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
          <img src={fileUrl(request.fileId)} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover" />
          <div className="min-w-0">
            <p className="truncate font-semibold tabular-nums">{request.idNumber}</p>
            <p className="mt-0.5 text-sm font-medium text-ok">{t('onboarding.verify.uploaded')}</p>
          </div>
        </div>
      )}

      {waiting && <PushSwitch prominent />}

      <section aria-live="polite" className="mt-5 rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-xs font-semibold tracking-[0.14em] text-ink-2 uppercase">{t('onboarding.verify.statusTitle')}</h2>
        <ol className="mt-4">
          {steps.map((step, index) => (
            <li key={step.title} className="relative flex gap-3 pb-5 last:pb-0">
              {index < steps.length - 1 && <span className={`absolute top-7 bottom-0 left-[13px] w-0.5 ${step.state === 'done' ? 'bg-primary' : 'bg-line'}`} />}
              <StepDot state={step.state} busy={step.busy} />
              <div className="pt-0.5">
                <p className={`font-semibold ${step.state === 'upcoming' ? 'text-ink-2' : ''}`}>{step.title}</p>
                <p className="text-sm text-ink-2">{step.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {verified ? (
        <>
          <p className="mt-5 flex items-center gap-2 rounded-2xl bg-ok-soft p-4 font-semibold text-ok">
            <BadgeCheck className="size-5 shrink-0" /> {t('onboarding.verify.done')}
          </p>
          <Link to={`/${user.role}`} className="mt-5 rounded-2xl bg-accent py-3.5 text-center font-semibold text-accent-ink transition-transform hover:-translate-y-px">
            {t('onboarding.verify.enter')}
          </Link>
        </>
      ) : (
        <p className="mt-5 flex gap-2.5 rounded-2xl bg-accent-soft p-4 text-sm text-ink">
          <Info className="mt-0.5 size-4 shrink-0 text-warn" /> {t(waiting ? 'account.verify.keepOpen' : 'account.verify.lockedUntil')}
        </p>
      )}
    </OnboardingLayout>
  )
}

function IdForm({ user, onSent }) {
  const { t } = useI18n()
  const { send } = useSession()
  // Publishers, companies and reviewers already gave their number when they signed up
  const [number, setNumber] = useState(recallCardNumber() || user.details.pubId || user.details.license || user.details.employeeId || '')
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])

  async function pick(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError(null)
    try {
      const small = await shrinkPhoto(file)
      setPhoto(small)
      setPreview(URL.createObjectURL(small))
    } catch {
      setError({ code: 'bad_file' })
    }
  }

  async function submit(event) {
    event.preventDefault()
    if (!photo) {
      setError({ code: 'photo_needed' })
      return
    }
    setBusy(true)
    setError(null)
    try {
      const { id } = await uploadFile('id', photo)
      await send('POST', 'verifications', { idNumber: number.trim(), fileId: id })
      onSent()
    } catch (caught) {
      setError(caught)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-5">
      <p className="text-ink-2">{t('onboarding.verify.body', { doc: t(`onboarding.verify.docs.${user.role}`) })}</p>
      <label htmlFor="verify-number" className="text-sm font-medium">
        {t('account.verify.number')}
        <input id="verify-number" required maxLength={60} autoComplete="off" autoCapitalize="characters" value={number} onChange={(e) => setNumber(e.target.value)} placeholder={t(`account.verify.numberExample.${user.role}`)} className={inputClass} />
      </label>
      <label htmlFor="verify-upload" className="grid cursor-pointer justify-items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-surface p-5 text-center focus-within:border-primary hover:border-primary">
        {preview ? <img src={preview} alt="" className="max-h-44 rounded-xl object-contain" /> : <ImageUp className="size-8 text-primary" />}
        <span className="inline-flex items-center gap-2 font-semibold text-primary">
          <IdCard className="size-5" /> {t(preview ? 'account.verify.changePhoto' : 'onboarding.verify.choose')}
        </span>
        <input id="verify-upload" type="file" accept="image/*" onChange={pick} className="sr-only" />
      </label>
      <p className="text-sm text-ink-2">{t('account.demoNotice')}</p>
      <FormError error={error} />
      <button type="submit" disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 font-semibold text-primary-ink disabled:opacity-80">
        {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
        {t(busy ? 'account.verify.sending' : 'account.verify.send')}
      </button>
    </form>
  )
}

function StepDot({ state, busy }) {
  if (state === 'done' || state === 'failed') {
    const Icon = state === 'done' ? CircleCheck : CircleX
    return (
      <span className={`relative grid size-7 shrink-0 place-items-center rounded-full ${state === 'done' ? 'bg-primary text-primary-ink' : 'bg-bad text-surface'}`}>
        <Icon className="size-4" />
      </span>
    )
  }
  if (state === 'current') {
    return (
      <span className="relative grid size-7 shrink-0 place-items-center rounded-full bg-accent text-accent-ink">
        {busy ? <LoaderCircle className="size-4 animate-spin" /> : <span className="size-2 rounded-full bg-accent-ink" />}
      </span>
    )
  }
  return <span className="relative size-7 shrink-0 rounded-full border-2 border-line bg-surface" />
}
