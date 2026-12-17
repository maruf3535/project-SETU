import { CloudOff, LoaderCircle } from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'
import { useI18n } from '../i18n/I18nProvider'
import { homeFor, useSession } from '../store/Session'
import { buttonStyles } from './ui'

// Shown while the first answer from the server is on its way, or when it cannot be reached
export function SessionWait() {
  const { t } = useI18n()
  const { status, refresh } = useSession()
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas p-6 text-center text-ink">
      {status === 'offline' ? (
        <div>
          <CloudOff className="mx-auto size-8 text-ink-2" />
          <p className="mt-3 font-semibold">{t('account.errors.offline')}</p>
          <button type="button" onClick={refresh} className={`${buttonStyles.primary} mt-4`}>
            {t('account.retry')}
          </button>
        </div>
      ) : (
        <LoaderCircle className="size-8 animate-spin text-primary" aria-label={t('account.loading')} />
      )}
    </div>
  )
}

// Each portal is open only to verified accounts of its own role. The API checks the same again.
export default function RequireRole({ role, children }) {
  const { user, shared } = useSession()
  const { pathname } = useLocation()
  if (!shared) return <SessionWait />
  if (!user) return <Navigate to="/signin" replace state={{ from: pathname }} />
  if (user.role !== role || user.status !== 'verified') return <Navigate to={homeFor(user)} replace />
  return children
}
