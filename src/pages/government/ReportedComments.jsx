import { CircleCheck, Flag, ShieldCheck, X } from 'lucide-react'
import { useState } from 'react'
import Avatar from '../../components/Avatar'
import { usePasscode } from '../../components/Passcode'
import { useToast } from '../../components/Toast'
import { buttonStyles } from '../../components/ui'
import { useI18n } from '../../i18n/I18nProvider'
import { useDemo } from '../../store/DemoStore'
import { useCountReview } from './review'

// Comments on shared notes that someone reported. The desk keeps them or removes them.
function ReportedComment({ comment }) {
  const { t, L, date } = useI18n()
  const { dispatch } = useDemo()
  const toast = useToast()
  const confirmPasscode = usePasscode()
  const countReview = useCountReview()
  const [busy, setBusy] = useState(false)
  const when = (iso) => date(iso, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
  const reasons = [...new Set(comment.reasons)]

  async function decide(keep) {
    if (!(await confirmPasscode(t(keep ? 'comments.desk.passKeep' : 'comments.desk.passRemove', { name: comment.name })))) return
    setBusy(true)
    const done = await dispatch({ type: 'decideComment', id: comment.id, keep })
    setBusy(false)
    if (!done) return
    countReview()
    toast(t(keep ? 'comments.desk.kept' : 'comments.desk.removed'))
  }

  return (
    <li className="grid gap-3 px-5 py-4">
      <div className="flex items-start gap-3">
        <Avatar initials={comment.initials} className="size-10 shrink-0 text-sm" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold">{comment.name}</span>
            <span className="text-xs text-ink-2">{t(`roles.${comment.role}`)}</span>
          </p>
          <p className="text-xs text-ink-2">
            {t('comments.desk.openNote', { title: L(comment.noteTitle) })} · {t('comments.desk.wrote', { when: when(comment.at) })}
          </p>
        </div>
      </div>
      <blockquote className="rounded-xl border-l-2 border-bad bg-surface-2 px-3 py-2 text-sm break-words whitespace-pre-line">{L(comment.text)}</blockquote>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <Flag className="size-4 text-bad" />
        <span className="font-semibold">{t('comments.desk.reasons')}:</span>
        {reasons.map((r) => t(`comments.reasons.${r}`)).join(', ')}
        <span className="text-ink-2">· {t('comments.desk.reportedAt', { when: when(comment.reportedAt) })}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => decide(true)} className={`${buttonStyles.ghost} py-2`}>
          <ShieldCheck className="size-4" /> {t('comments.desk.keep')}
        </button>
        <button type="button" disabled={busy} onClick={() => decide(false)} className={`${buttonStyles.primary} bg-bad py-2`}>
          <X className="size-4" /> {t('comments.desk.remove')}
        </button>
      </div>
    </li>
  )
}

export default function ReportedComments() {
  const { t } = useI18n()
  const { reportedComments } = useDemo()
  return (
    <div>
      <p className="border-b border-line px-5 py-3 text-sm text-ink-2">{t('comments.desk.body')}</p>
      {reportedComments.length ? (
        <ul className="divide-y divide-line">
          {reportedComments.map((comment) => (
            <ReportedComment key={comment.id} comment={comment} />
          ))}
        </ul>
      ) : (
        <p className="flex items-center gap-2 px-5 py-8 text-ink-2">
          <CircleCheck className="size-5 text-ok" /> {t('comments.desk.empty')}
        </p>
      )}
    </div>
  )
}
