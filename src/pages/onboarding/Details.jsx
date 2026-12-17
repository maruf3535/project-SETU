import { IdCard, Info, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { signupFields } from '../../data/onboarding'
import { ROLES } from '../../data/portals'
import { useI18n } from '../../i18n/I18nProvider'
import { homeFor, useSession } from '../../store/Session'
import { rememberCardNumber } from './cardNumber'
import { FormError, inputClass, PasswordInput } from './fields'
import OnboardingLayout from './OnboardingLayout'

// Step 2: the account itself. The QR code on a sample card opens this page with the details filled in,
// e.g. #/onboarding/student/details?name=…&level=…&institution=…&card=…
export default function Details() {
  const { role } = useParams()
  const [params] = useSearchParams()
  const { t } = useI18n()
  const { user, signUp } = useSession()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  if (!ROLES.includes(role)) return <Navigate to="/onboarding" replace />
  if (user && !busy) return <Navigate to={homeFor(user)} replace />

  const card = params.get('card')

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const details = Object.fromEntries(signupFields[role].map((field) => [field.id, form.get(field.id).trim()]))
    setBusy(true)
    setError(null)
    try {
      if (card) rememberCardNumber(card)
      await signUp({ email: form.get('email').trim(), password: form.get('password'), role, details })
      navigate('/verify', { replace: true })
    } catch (caught) {
      setError(caught)
      setBusy(false)
    }
  }

  return (
    <OnboardingLayout step={2} backTo="/onboarding">
      <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">{t(`roles.${role}`)}</p>
      <h1 className="mt-1 font-display text-3xl font-semibold">{t('onboarding.details.title')}</h1>
      <p className="mt-2 text-ink-2">{t('onboarding.details.body')}</p>

      <p className={`mt-5 flex gap-2.5 rounded-2xl p-4 text-sm ${card ? 'bg-ok-soft' : 'bg-accent-soft'}`}>
        {card ? <IdCard className="mt-0.5 size-4 shrink-0 text-ok" /> : <Info className="mt-0.5 size-4 shrink-0 text-warn" />}
        {t(card ? 'account.cardFilled' : 'account.demoNotice')}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-5">
        {signupFields[role].map((field) => {
          const id = `signup-${field.id}`
          const label = t(`onboarding.details.fields.${field.label}`)
          return (
            <label key={field.id} htmlFor={id} className="block text-sm font-medium">
              {label}
              {field.optional && <span className="ml-1.5 text-xs font-normal text-ink-2">({t('account.optional')})</span>}
              {field.type === 'select' ? (
                <select id={id} name={field.id} defaultValue={params.get(field.id) ?? field.options[0]} className={inputClass}>
                  {field.options.map((option) => (
                    <option key={option} value={option}>
                      {t(`onboarding.details.levels.${option}`)}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={id}
                  name={field.id}
                  type={field.type ?? 'text'}
                  required={!field.optional}
                  maxLength={200}
                  defaultValue={params.get(field.id) ?? ''}
                  placeholder={field.example}
                  className={inputClass}
                />
              )}
            </label>
          )
        })}
        <label htmlFor="signup-email" className="block text-sm font-medium">
          {t('account.email')}
          <input id="signup-email" name="email" type="email" required autoComplete="email" maxLength={254} className={inputClass} />
        </label>
        <PasswordInput id="signup-password" label={t('account.password')} hint={t('account.passwordHint')} autoComplete="new-password" minLength={8} />
        <FormError error={error} />
        <button
          type="submit"
          disabled={busy}
          className="mt-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 font-semibold text-primary-ink transition-transform hover:-translate-y-px disabled:opacity-80"
        >
          {busy && <LoaderCircle className="size-4 animate-spin" />}
          {t(busy ? 'account.creating' : 'account.create')}
        </button>
      </form>
      <Link to="/signin" className="mt-6 text-center text-sm font-semibold text-primary hover:underline">
        {t('account.haveAccount')}
      </Link>
    </OnboardingLayout>
  )
}
