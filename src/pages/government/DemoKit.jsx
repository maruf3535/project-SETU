import { Printer, RotateCcw, TriangleAlert } from 'lucide-react'
import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import SetuMark from '../../components/SetuMark'
import { useToast } from '../../components/Toast'
import { buttonStyles, Dialog, inputStyles, PageIntro, Panel } from '../../components/ui'
import { signupFields } from '../../data/onboarding'
import { useI18n } from '../../i18n/I18nProvider'
import { useDemo } from '../../store/DemoStore'

const siteUrl = () => `${window.location.origin}${window.location.pathname}`

// What the QR code on a card opens: the sign-up form with the card's details filled in
function cardUrl(card) {
  const known = { name: card.name, org: card.name, level: card.level, institution: card.institution, subject: card.subject, pubId: card.number, license: card.number }
  const params = signupFields[card.role].filter((f) => known[f.id]).map((f) => [f.id, known[f.id]])
  return `${siteUrl()}#/onboarding/${card.role}/details?${new URLSearchParams([...params, ['card', card.number]])}`
}

// Dark on white in both themes, so every phone camera can read it
function Qr({ url, label, className }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    let live = true
    QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'L', color: { dark: '#16363d', light: '#ffffff' } }).then((s) => live && setSvg(s))
    return () => {
      live = false
    }
  }, [url])
  return <div role="img" aria-label={label} className={`shrink-0 bg-white ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />
}

// Bank-card size on paper (86 × 54 mm). Always light, because it is made for paper.
function IdCard({ card }) {
  const { t } = useI18n()
  return (
    <div className="relative flex h-[54mm] w-[86mm] max-w-full break-inside-avoid flex-col overflow-hidden rounded-xl border border-[#16363d]/40 bg-white text-[#142a2e]">
      <div className="flex items-center gap-2 bg-[#16363d] px-3 py-1.5 text-white">
        <SetuMark className="size-5" />
        <span className="text-xs font-semibold">{t(`roles.${card.role}`)} ID</span>
        <span className="ml-auto rounded bg-[#e8a23a] px-1.5 py-0.5 text-[10px] font-bold text-[#2b1c05]">{t('account.kit.sample')}</span>
      </div>
      <div className="flex min-h-0 flex-1 items-center gap-3 px-3">
        <div className="min-w-0 flex-1">
          <p className="text-base leading-tight font-bold">{card.name}</p>
          <p className="mt-1 text-[11px] leading-snug">{card.institution}</p>
          <p className="mt-2 text-sm font-bold break-all tabular-nums">{card.number}</p>
        </div>
        <Qr url={cardUrl(card)} label={t('account.kit.cardQr', { name: card.name })} className="size-[29mm]" />
      </div>
      <p className="px-3 pb-1.5 text-[9px] text-[#557074]">
        {t('account.kit.cardNote')}
        {/* Tells the presenter which printed cards are the fake ones, without telling the audience */}
        {card.fake && ' ··'}
      </p>
    </div>
  )
}

function ResetDialog({ onClose }) {
  const { t } = useI18n()
  const { dispatch } = useDemo()
  const toast = useToast()
  const [word, setWord] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    const done = await dispatch({ type: 'resetDemo', confirm: word })
    setBusy(false)
    if (!done) return
    toast(t('account.kit.resetDone'))
    onClose()
  }

  return (
    <Dialog open title={t('account.kit.resetTitle')} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4">
        <p className="text-sm text-ink-2">{t('account.kit.resetBody')}</p>
        <label htmlFor="reset-word" className="text-sm font-medium">
          {t('account.kit.resetType')}
          <input id="reset-word" value={word} onChange={(e) => setWord(e.target.value.trim().toUpperCase())} autoComplete="off" className={`${inputStyles} mt-1.5`} />
        </label>
        <button type="submit" disabled={word !== 'RESET' || busy} className={`${buttonStyles.accent} py-3`}>
          <RotateCcw className="size-4" /> {t('account.kit.reset')}
        </button>
      </form>
    </Dialog>
  )
}

export default function DemoKit() {
  const { t } = useI18n()
  const { user, idRequests, explain } = useDemo()
  const [cards, setCards] = useState(null)
  const [resetting, setResetting] = useState(false)
  const allowed = user.isTeam
  const decided = idRequests.filter((r) => r.status === 'approved').length

  useEffect(() => {
    if (!allowed) return undefined
    let live = true
    api('GET', 'demo/cards').then((answer) => live && setCards(answer.cards), (error) => live && explain(error))
    return () => {
      live = false
    }
    // Which cards are used changes with every approval
  }, [allowed, decided, explain])

  if (!allowed) return <p className="mx-auto max-w-5xl text-ink-2">{t('account.kit.teamOnly')}</p>

  return (
    <div className="mx-auto max-w-5xl">
      <PageIntro title={t('nav.demoKit')} body={t('account.kit.body')}>
        <button type="button" onClick={() => window.print()} className={buttonStyles.primary}>
          <Printer className="size-4" /> {t('account.kit.print')}
        </button>
      </PageIntro>

      <div className="print-area grid gap-6">
        <section className="flex flex-col items-center gap-5 rounded-2xl border border-line bg-white p-6 text-[#142a2e] sm:flex-row print:border-0 print:p-0">
          <Qr url={`${siteUrl()}#/onboarding`} label={t('account.kit.joinQr')} className="size-44" />
          <div className="min-w-0 text-center sm:text-left">
            <p className="font-display text-2xl font-semibold">{t('account.kit.joinTitle')}</p>
            <p className="mt-1">{t('account.kit.joinBody')}</p>
            <p className="mt-3 font-semibold break-all">{siteUrl().replace(/^https?:\/\//, '').replace(/\/$/, '')}</p>
          </div>
        </section>

        <section>
          <h3 className="mb-3 font-semibold print:hidden">{t('account.kit.cards')}</h3>
          <ul className="flex flex-wrap gap-4">
            {(cards ?? []).map((card) => (
              <li key={`${card.number}-${card.name}`} className="max-w-full">
                <IdCard card={card} />
                <p className={`mt-1.5 text-xs font-semibold print:hidden ${card.fake || card.used ? 'text-bad' : 'text-ok'}`}>
                  {t(`account.kit.${card.fake ? `fake.${card.fake}` : card.used ? 'used' : 'free'}`)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Panel title={t('account.kit.resetTitle')} className="mt-8">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <TriangleAlert className="size-6 shrink-0 text-warn" />
          <p className="min-w-0 flex-1 text-sm text-ink-2">{t('account.kit.resetBody')}</p>
          <button type="button" onClick={() => setResetting(true)} className={buttonStyles.ghost}>
            <RotateCcw className="size-4" /> {t('account.kit.reset')}
          </button>
        </div>
      </Panel>
      {resetting && <ResetDialog onClose={() => setResetting(false)} />}
    </div>
  )
}
