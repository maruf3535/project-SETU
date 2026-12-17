import { CircleAlert, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '../../i18n/I18nProvider'

export const inputClass =
  'mt-1.5 w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink outline-none transition-colors focus:border-primary'

export function PasswordInput({ id, label, hint, ...props }) {
  const { t } = useI18n()
  const [shown, setShown] = useState(false)
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {hint && <span className="ml-2 text-xs text-ink-2">{hint}</span>}
      <div className="relative">
        <input id={id} name="password" type={shown ? 'text' : 'password'} required maxLength={200} className={`${inputClass} pr-12`} {...props} />
        <button
          type="button"
          onClick={() => setShown((value) => !value)}
          aria-label={t('account.showPassword')}
          aria-pressed={shown}
          className="absolute top-1/2 right-3 mt-0.75 grid size-8 -translate-y-1/2 place-items-center rounded-full text-ink-2 hover:text-ink"
        >
          {shown ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </div>
  )
}

export function FormError({ error }) {
  const { t } = useI18n()
  if (!error) return null
  const known = t(`account.errors.${error.code}`)
  return (
    <p role="alert" className="flex gap-2.5 rounded-2xl bg-bad-soft p-4 text-sm font-medium text-bad">
      <CircleAlert className="mt-0.5 size-4 shrink-0" />
      <span>
        {known.startsWith('account.errors.') ? t('account.errors.server_error') : known}
        {error.fields && ` (${error.fields.map((id) => t(`onboarding.details.fields.${id}`)).join(', ')})`}
      </span>
    </p>
  )
}
