import { Ban, Copy, Eye, EyeOff, KeyRound, Search, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { api } from '../../api/client'
import Avatar from '../../components/Avatar'
import { useToast } from '../../components/Toast'
import { buttonStyles, Dialog, inputStyles, PageIntro } from '../../components/ui'
import { initialsOf } from '../../data/demo/profiles'
import { useI18n } from '../../i18n/I18nProvider'
import { useDemo } from '../../store/DemoStore'
import { useSession } from '../../store/Session'

const statusStyles = { pending: 'bg-warn-soft text-warn', verified: 'bg-ok-soft text-ok', rejected: 'bg-bad-soft text-bad', suspended: 'bg-bad-soft text-bad' }

// Copies a password, and says so
function useCopy() {
  const { t } = useI18n()
  const toast = useToast()
  return async (password) => {
    try {
      await navigator.clipboard.writeText(password)
      toast(t('account.owner.copied'))
    } catch {
      // The clipboard can be blocked; the password stays on screen to copy by hand
    }
  }
}

function SuspendDialog({ user, onClose }) {
  const { t } = useI18n()
  const { dispatch } = useDemo()
  const toast = useToast()
  const [busy, setBusy] = useState(false)

  async function suspend() {
    setBusy(true)
    const done = await dispatch({ type: 'suspendUser', id: user.id, suspended: true })
    setBusy(false)
    if (!done) return
    toast(t('account.owner.suspended', { name: user.name }))
    onClose()
  }

  return (
    <Dialog open title={t('account.owner.suspendTitle', { name: user.name })} onClose={onClose}>
      <p className="text-sm text-ink-2">{t('account.owner.suspendBody')}</p>
      <button type="button" disabled={busy} onClick={suspend} className={`${buttonStyles.accent} mt-5 w-full py-3`}>
        <Ban className="size-4" /> {t('account.owner.suspend')}
      </button>
    </Dialog>
  )
}

function PasswordDialog({ user, onClose }) {
  const { t } = useI18n()
  const { explain } = useDemo()
  const copy = useCopy()
  const [busy, setBusy] = useState(false)
  const [password, setPassword] = useState(null)

  async function make() {
    setBusy(true)
    try {
      setPassword((await api('POST', `owner/users/${user.id}/password`)).password)
    } catch (error) {
      explain(error)
    }
    setBusy(false)
  }

  return (
    <Dialog open title={t('account.owner.passwordTitle', { name: user.name })} onClose={onClose}>
      {password ? (
        <>
          <p className="rounded-xl bg-surface-2 px-4 py-3 text-center font-mono text-xl font-semibold select-all">{password}</p>
          <p className="mt-2 text-sm text-ink-2">{t('account.owner.passwordOnce')}</p>
          <button type="button" onClick={() => copy(password)} className={`${buttonStyles.accent} mt-5 w-full py-3`}>
            <Copy className="size-4" /> {t('account.owner.copy')}
          </button>
        </>
      ) : (
        <>
          <p className="text-sm text-ink-2">{t('account.owner.passwordBody')}</p>
          <button type="button" disabled={busy} onClick={make} className={`${buttonStyles.accent} mt-5 w-full py-3`}>
            <KeyRound className="size-4" /> {t('account.owner.passwordMake')}
          </button>
        </>
      )}
    </Dialog>
  )
}

export default function UserList() {
  const { t } = useI18n()
  const { dispatch, explain } = useDemo()
  const { shared } = useSession()
  const copy = useCopy()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [asking, setAsking] = useState(null)
  // Passwords by account id while they are shown; null while hidden, so they leave the page too
  const [passwords, setPasswords] = useState(null)
  const [loading, setLoading] = useState(false)
  const wanted = query.trim().toLowerCase()
  // Owners come last: nothing can be changed on them here
  const users = shared.control.users
    .filter((u) => !wanted || `${u.name} ${u.email}`.toLowerCase().includes(wanted))
    .sort((a, b) => (a.role === 'owner') - (b.role === 'owner'))

  async function showPasswords() {
    setLoading(true)
    try {
      setPasswords((await api('GET', 'owner/passwords')).passwords)
    } catch (error) {
      explain(error)
    }
    setLoading(false)
  }

  function closePassword() {
    setAsking(null)
    if (passwords) showPasswords()
  }

  async function letBack(user) {
    if (await dispatch({ type: 'suspendUser', id: user.id, suspended: false })) toast(t('account.owner.unsuspended', { name: user.name }))
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageIntro title={t('nav.users')} body={t('account.owner.usersBody')} />
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative block flex-1">
          <span className="sr-only">{t('account.owner.search')}</span>
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-2" aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('account.owner.search')} className={`${inputStyles} pl-10`} />
        </label>
        <button type="button" aria-pressed={Boolean(passwords)} disabled={loading} onClick={() => (passwords ? setPasswords(null) : showPasswords())} className={buttonStyles.ghost}>
          {passwords ? <EyeOff className="size-4" /> : <Eye className="size-4" />} {t(passwords ? 'account.owner.hidePasswords' : 'account.owner.showPasswords')}
        </button>
      </div>

      <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
        {users.map((user) => (
          <li key={user.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Avatar initials={initialsOf(user.name)} className="size-10 shrink-0 text-sm" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{user.name}</p>
                <p className="truncate text-sm text-ink-2">{user.email}</p>
                <p className="mt-1.5 flex flex-wrap gap-1.5 text-xs font-semibold">
                  <span className="rounded-full bg-surface-2 px-2.5 py-1 text-ink-2">{t(`roles.${user.role}`)}</span>
                  <span className={`rounded-full px-2.5 py-1 ${statusStyles[user.status]}`}>{t(`account.owner.status.${user.status}`)}</span>
                  {user.team && <span className="rounded-full bg-surface-2 px-2.5 py-1 text-ink-2">{t('account.owner.team')}</span>}
                </p>
                {passwords &&
                  (passwords[user.id] ? (
                    <p className="mt-2 flex items-center gap-1">
                      <span className="rounded-lg bg-surface-2 px-2.5 py-1.5 font-mono text-sm font-semibold select-all">{passwords[user.id]}</span>
                      <button type="button" onClick={() => copy(passwords[user.id])} aria-label={t('account.owner.copyOf', { name: user.name })} className="grid size-10 shrink-0 place-items-center rounded-lg text-ink-2 hover:bg-surface-2 hover:text-ink">
                        <Copy className="size-4" />
                      </button>
                    </p>
                  ) : (
                    <p className="mt-2 text-sm text-ink-2">{t('account.owner.ownPassword')}</p>
                  ))}
              </div>
            </div>
            {user.role !== 'owner' && (
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setAsking({ kind: 'password', user })} className={buttonStyles.ghost}>
                  <KeyRound className="size-4" /> {t('account.owner.password')}
                </button>
                {user.status === 'suspended' ? (
                  <button type="button" onClick={() => letBack(user)} className={buttonStyles.ghost}>
                    <Undo2 className="size-4" /> {t('account.owner.unsuspend')}
                  </button>
                ) : (
                  <button type="button" onClick={() => setAsking({ kind: 'suspend', user })} className={buttonStyles.ghost}>
                    <Ban className="size-4" /> {t('account.owner.suspend')}
                  </button>
                )}
              </div>
            )}
          </li>
        ))}
        {!users.length && <li className="p-6 text-sm text-ink-2">{t('account.owner.none')}</li>}
      </ul>

      {asking?.kind === 'suspend' && <SuspendDialog user={asking.user} onClose={() => setAsking(null)} />}
      {asking?.kind === 'password' && <PasswordDialog user={asking.user} onClose={closePassword} />}
    </div>
  )
}
