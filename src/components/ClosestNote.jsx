import { Info } from 'lucide-react'
import { useI18n } from '../i18n/I18nProvider'

// Says that a list shows near matches because nothing passed every filter (see utils/closest.js)
export default function ClosestNote({ className = '' }) {
  const { t } = useI18n()
  return (
    <p role="status" className={`flex items-center gap-2.5 rounded-xl bg-accent-soft px-4 py-3 text-sm ${className}`}>
      <Info className="size-4 shrink-0 text-warn" /> {t('filters.closest')}
    </p>
  )
}
