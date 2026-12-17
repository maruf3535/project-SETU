import { BadgeCheck, CircleCheck, CircleX, Clock3, Minus, Radio, ShieldAlert, X } from 'lucide-react'
import { fileUrl } from '../../api/client'
import Avatar from '../../components/Avatar'
import { buttonStyles } from '../../components/ui'
import { initialsOf } from '../../data/demo/profiles'
import { useI18n } from '../../i18n/I18nProvider'

const CHECKS = ['number', 'name', 'institution', 'unused']

// One real sign-up: what the person typed, next to what the registry says, next to the photo
function LiveCard({ request, onApprove, onReject }) {
  const { t, date } = useI18n()
  const { checks, registry, details } = request
  const failed = CHECKS.filter((key) => checks[key] === false)
  const clock = (iso) => date(iso, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
  const rows = [
    ['number', t('account.desk.idNumber'), request.idNumber, checks.number ? request.idNumber : null],
    ['name', t('account.desk.name'), request.name, registry?.name],
    ['institution', t('account.desk.institution'), details.institution ?? '–', registry?.institution],
  ]

  return (
    <li className={`grid gap-5 rounded-2xl border-2 bg-surface p-5 md:grid-cols-[minmax(0,1fr)_17rem] ${request.status !== 'pending' ? 'border-line' : failed.length ? 'border-bad' : 'border-ok'}`}>
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex items-start gap-3">
          <Avatar initials={initialsOf(request.name)} className="size-11 text-sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{request.name}</p>
            <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink-2">
              {t(`roles.${request.role}`)}
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock3 className="size-3.5" /> {clock(request.submittedAt)}
              </span>
            </p>
          </div>
        </div>

        <p className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold ${failed.length ? 'bg-bad-soft text-bad' : 'bg-ok-soft text-ok'}`}>
          {failed.length ? <ShieldAlert className="mt-0.5 size-4 shrink-0" /> : <CircleCheck className="mt-0.5 size-4 shrink-0" />}
          {t(`account.desk.result.${!checks.number ? 'number' : !checks.unused ? 'unused' : failed.length ? 'mismatch' : 'match'}`)}
        </p>

        <table className="w-full table-fixed text-left text-sm">
          <thead>
            <tr className="text-xs text-ink-2">
              <th className="w-7 pb-1.5">
                <span className="sr-only">{t('account.desk.check')}</span>
              </th>
              <th className="pb-1.5 font-semibold">{t('account.desk.typed')}</th>
              <th className="pb-1.5 font-semibold">{t('account.desk.registry')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line border-t border-line">
            {rows.map(([key, label, typed, official]) => (
              <tr key={key} className="align-top">
                <td className="py-2.5">
                  {checks[key] === null ? (
                    <Minus className="size-4 text-ink-2" />
                  ) : checks[key] ? (
                    <CircleCheck className="size-4 text-ok" aria-label={t('account.desk.same')} />
                  ) : (
                    <CircleX className="size-4 text-bad" aria-label={t('account.desk.different')} />
                  )}
                </td>
                <td className="py-2 pr-3 break-words">
                  <span className="block text-xs text-ink-2">{label}</span>
                  {typed}
                </td>
                <td className={`py-2 break-words ${checks[key] === false ? 'font-semibold text-bad' : ''}`}>
                  <span className="block text-xs font-normal text-ink-2">{label}</span>
                  {official ?? t('account.desk.notFound')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {request.status === 'pending' ? (
          <div className="mt-auto flex flex-wrap gap-2">
            <button type="button" onClick={() => onApprove(request)} className={failed.length ? buttonStyles.ghost : buttonStyles.accent}>
              <BadgeCheck className="size-4" /> {t('government.ids.approve')}
            </button>
            <button type="button" onClick={() => onReject(request)} className={failed.length ? buttonStyles.accent : buttonStyles.ghost}>
              <X className="size-4" /> {t('government.ids.reject')}
            </button>
          </div>
        ) : (
          <p className={`rounded-xl px-3 py-2 text-sm ${request.status === 'approved' ? 'bg-ok-soft' : 'bg-bad-soft'}`}>
            <span className={`font-semibold ${request.status === 'approved' ? 'text-ok' : 'text-bad'}`}>
              {t(request.status === 'approved' ? 'government.ids.approvedState' : 'government.ids.rejectedState')}
            </span>{' '}
            {request.reason} <span className="text-ink-2">· {request.reviewer} · {clock(request.decidedAt)}</span>
          </p>
        )}
      </div>
      <a href={fileUrl(request.fileId)} target="_blank" rel="noreferrer" className="block self-start rounded-xl border border-line p-1.5 hover:border-primary">
        <img src={fileUrl(request.fileId)} alt={t('account.desk.photoOf', { name: request.name })} className="max-h-72 w-full rounded-lg object-contain" />
        <span className="block px-1 pt-1.5 text-center text-xs font-semibold text-primary">{t('account.desk.openPhoto')}</span>
      </a>
    </li>
  )
}

export default function LiveIds({ requests, filter, onApprove, onReject }) {
  const { t } = useI18n()
  return (
    <section className="mb-8">
      <h3 className="flex items-center gap-2 font-semibold">
        <Radio className="size-4 text-bad" /> {t('account.desk.liveTitle')}
      </h3>
      <p className="mt-1 mb-3 text-sm text-ink-2">{t('account.desk.liveBody')}</p>
      {requests.length ? (
        <ul className="grid gap-4">
          {requests.map((request) => (
            <LiveCard key={request.id} request={request} onApprove={onApprove} onReject={onReject} />
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border-2 border-dashed border-line px-5 py-8 text-center text-ink-2">{t(filter === 'pending' ? 'account.desk.emptyPending' : 'account.desk.emptyDone')}</p>
      )}
    </section>
  )
}
