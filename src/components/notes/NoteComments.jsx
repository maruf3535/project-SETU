import { Flag, LoaderCircle, MessageSquare, Send, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api/client'
import { useI18n } from '../../i18n/I18nProvider'
import { useDemo } from '../../store/DemoStore'
import Avatar from '../Avatar'
import { useToast } from '../Toast'
import { buttonStyles, Dialog, inputStyles } from '../ui'

const MIN = 2
const MAX = 500
const REASONS = ['rude', 'wrong', 'spam', 'personal']
// Counts what a person sees as one character, the way the server does
const length = (text) => [...text.trim()].length

// The button on a note card: how many comments it has
export function CommentsButton({ note, onOpen }) {
  const { t, num } = useI18n()
  const n = note.comments ?? 0
  const label = n === 0 ? t('comments.count.zero') : n === 1 ? t('comments.count.one') : t('comments.count.many', { n: num(n) })
  return (
    <button type="button" onClick={() => onOpen(note)} className={`${buttonStyles.ghost} py-1.5`}>
      <MessageSquare className="size-4" /> {label}
    </button>
  )
}

function ReportDialog({ comment, onClose, onDone }) {
  const { t, L } = useI18n()
  const { dispatch } = useDemo()
  const toast = useToast()
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)

  async function send() {
    setBusy(true)
    const done = await dispatch({ type: 'reportComment', id: comment.id, reason })
    setBusy(false)
    if (!done) return
    toast(t('comments.reportedToast'))
    onDone()
  }

  return (
    <Dialog open title={t('comments.reportTitle')} onClose={onClose}>
      <blockquote className="rounded-xl bg-surface-2 px-3 py-2 text-sm break-words">“{L(comment.text)}”</blockquote>
      <p className="mt-3 text-sm text-ink-2">{t('comments.reportBody')}</p>
      <fieldset className="mt-4 grid gap-2">
        <legend className="sr-only">{t('comments.reportTitle')}</legend>
        {REASONS.map((key) => (
          <label key={key} className={`flex min-h-11 items-center gap-3 rounded-xl border px-3 text-sm ${reason === key ? 'border-primary' : 'border-line'}`}>
            <input type="radio" name="report-reason" value={key} checked={reason === key} onChange={() => setReason(key)} className="size-4 accent-[var(--primary)]" />
            {t(`comments.reasons.${key}`)}
          </label>
        ))}
      </fieldset>
      <button type="button" disabled={!reason || busy} onClick={send} className={`${buttonStyles.primary} mt-5 w-full py-3`}>
        <Flag className="size-4" /> {t('comments.sendReport')}
      </button>
    </Dialog>
  )
}

function CommentItem({ comment, onDelete, onReport }) {
  const { t, L, date } = useI18n()
  const [asking, setAsking] = useState(false)
  const when = date(comment.at, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
  return (
    <li className="flex gap-3 py-4">
      <Avatar initials={comment.initials} className="size-9 shrink-0 text-xs" />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-semibold">{comment.name}</span>
          <span className="text-xs text-ink-2">{t(`roles.${comment.role}`)}</span>
          {comment.byAuthor && <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-primary">{t('comments.byAuthor')}</span>}
          {comment.own && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold">{t('comments.you')}</span>}
        </p>
        <p className="text-xs text-ink-2 tabular-nums">
          <time dateTime={comment.at}>{when}</time>
        </p>
        <p className="mt-1.5 text-sm leading-relaxed break-words whitespace-pre-line">{L(comment.text)}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          {comment.own ? (
            asking ? (
              <>
                <span className="text-ink-2">{t('comments.deleteAsk')}</span>
                <button type="button" onClick={() => onDelete(comment)} className="min-h-9 rounded-lg bg-bad px-3 font-semibold text-white">
                  {t('comments.deleteYes')}
                </button>
                <button type="button" onClick={() => setAsking(false)} className="min-h-9 rounded-lg px-3 font-semibold text-ink-2 hover:bg-surface-2">
                  {t('common.cancel')}
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setAsking(true)} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 font-semibold text-ink-2 hover:bg-surface-2 hover:text-bad">
                <Trash2 className="size-3.5" /> {t('comments.delete')}
              </button>
            )
          ) : comment.reported ? (
            <span className="inline-flex min-h-9 items-center gap-1 px-2 text-ink-2">
              <Flag className="size-3.5" /> {t('comments.reported')}
            </span>
          ) : (
            <button type="button" onClick={() => onReport(comment)} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 font-semibold text-ink-2 hover:bg-surface-2 hover:text-ink">
              <Flag className="size-3.5" /> {t('comments.report')}
            </button>
          )}
        </div>
      </div>
    </li>
  )
}

// The comments of one reviewed note, newest first, with a box to add one.
// `canWrite`: students and teachers; everyone signed in can read and report.
export default function NoteComments({ note, canWrite, onClose }) {
  const { t, L, num } = useI18n()
  const { dispatch } = useDemo()
  const toast = useToast()
  const [comments, setComments] = useState(null)
  const [failed, setFailed] = useState(false)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [reporting, setReporting] = useState(null)
  const n = length(text)

  const [asked, setAsked] = useState(0)
  const load = useCallback(() => setAsked((n) => n + 1), [])

  // Again after every change here, and when comments by others change the note's count
  useEffect(() => {
    let live = true
    api('GET', `notes/${encodeURIComponent(note.id)}/comments`).then(
      (answer) => {
        if (!live) return
        setComments(answer.comments)
        setFailed(false)
      },
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [note.id, note.comments, asked])

  async function send(event) {
    event.preventDefault()
    if (n < MIN || n > MAX) return
    setBusy(true)
    const done = await dispatch({ type: 'addComment', noteId: note.id, text: text.trim() })
    setBusy(false)
    if (!done) return
    setText('')
    toast(t('comments.posted'))
    load()
  }

  async function remove(comment) {
    if (!(await dispatch({ type: 'deleteComment', id: comment.id }))) return load()
    toast(t('comments.deleted'))
    load()
  }

  return (
    <Dialog open title={t('comments.title')} onClose={onClose}>
      <p className="-mt-2 text-sm text-ink-2">{t('comments.on', { title: L(note.title) })}</p>

      {canWrite ? (
        <form onSubmit={send} className="mt-4 grid gap-2">
          <label htmlFor="comment-text" className="text-sm font-medium">
            {t('comments.label')}
          </label>
          <textarea
            id="comment-text"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('comments.placeholder')}
            aria-describedby="comment-count"
            className={inputStyles}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span id="comment-count" className={`text-xs tabular-nums ${n > MAX ? 'font-semibold text-bad' : 'text-ink-2'}`}>
              {text && n < MIN ? t('comments.tooShort') : t('comments.chars', { n: num(n) })}
            </span>
            <button type="submit" disabled={busy || n < MIN || n > MAX} className={`${buttonStyles.primary} py-2`}>
              <Send className="size-4" /> {busy ? t('comments.sending') : t('comments.send')}
            </button>
          </div>
        </form>
      ) : (
        <p className="mt-4 rounded-xl bg-surface-2 px-3 py-2 text-sm text-ink-2">{t('comments.onlyPeople')}</p>
      )}

      <h3 className="mt-6 border-b border-line pb-2 text-xs font-semibold tracking-[0.12em] text-ink-2 uppercase">{t('comments.newestFirst')}</h3>
      {failed ? (
        <p className="py-6 text-sm text-ink-2">
          {t('comments.loadFailed')}{' '}
          <button type="button" onClick={load} className="font-semibold text-primary hover:underline">
            {t('account.retry')}
          </button>
        </p>
      ) : !comments ? (
        <p className="flex items-center gap-2 py-6 text-sm text-ink-2">
          <LoaderCircle className="size-4 animate-spin" /> {t('comments.loading')}
        </p>
      ) : comments.length ? (
        <ul className="divide-y divide-line">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} onDelete={remove} onReport={setReporting} />
          ))}
        </ul>
      ) : (
        <p className="py-6 text-sm text-ink-2">{t('comments.none')}</p>
      )}

      {reporting && (
        <ReportDialog
          comment={reporting}
          onClose={() => setReporting(null)}
          onDone={() => {
            setReporting(null)
            load()
          }}
        />
      )}
    </Dialog>
  )
}
