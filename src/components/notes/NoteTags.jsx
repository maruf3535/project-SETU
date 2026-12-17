import { useI18n } from '../../i18n/I18nProvider'

// The tags readers chose most often with their ratings: [['clear', 41], …]
export default function NoteTags({ tags, className = '' }) {
  const { t, num } = useI18n()
  if (!tags?.length) return null
  return (
    <ul aria-label={t('comments.tagsLabel')} className={`flex flex-wrap gap-1.5 ${className}`}>
      {tags.map(([tag, n]) => (
        <li key={tag} className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold text-ink-2">
          {t('comments.tagCount', { tag: t(`comments.tags.${tag}`), n: num(n) })}
        </li>
      ))}
    </ul>
  )
}
