import { LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useI18n } from '../../i18n/I18nProvider'
import { homeFor, useSession } from '../../store/Session'
import { FormError, inputClass, PasswordInput } from './fields'
import OnboardingLayout from './OnboardingLayout'

export default function SignIn() {
  const { t } = useI18n()
  const { user, signIn } = useSession()
  const { state } = useLocation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [forgot, setForgot] = useState(false)

  if (user) {
    const home = homeFor(user)
    // Back to the page that asked for a sign-in, when it belongs to this account
    const back = state?.from === home || state?.from?.startsWith(`${home}/`) ? state.from : home
    return <Navigate to={back} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError(null)
    try {
      await signIn(form.get('email').trim(), form.get('password'))
    } catch (caught) {
      setError(caught)
    }
    setBusy(false)
  }

  return (
    <OnboardingLayout backTo="/welcome">
      <h1 className="font-display text-3xl font-semibold">{t('onboarding.signin.title')}</h1>
      <p className="mt-2 text-ink-2">{t('onboarding.signin.body')}</p>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
        <label className="block text-sm font-medium" htmlFor="signin-email">
          {t('account.email')}
          <input id="signin-email" name="email" type="email" autoComplete="username" required maxLength={254} className={inputClass} />
        </label>
        <div>
          <PasswordInput id="signin-password" label={t('onboarding.signin.password')} autoComplete="current-password" />
          <button type="button" onClick={() => setForgot((value) => !value)} aria-expanded={forgot} className="mt-2 text-sm font-medium text-primary hover:underline">
            {t('onboarding.signin.forgot')}
          </button>
          {forgot && <p className="mt-1.5 text-sm text-ink-2">{t('account.forgotHelp')}</p>}
        </div>
        <FormError error={error} />
        <button
          type="submit"
          disabled={busy}
          className="mt-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 font-semibold text-primary-ink transition-opacity disabled:opacity-80"
        >
          {busy && <LoaderCircle className="size-4 animate-spin" />}
          {busy ? t('onboarding.signin.signingIn') : t('onboarding.signin.submit')}
        </button>
      </form>

      <Link to="/onboarding" className="mt-6 text-center text-sm font-semibold text-primary hover:underline">
        {t('onboarding.signin.create')}
      </Link>
    </OnboardingLayout>
  )
}
