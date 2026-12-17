import { Link, Navigate } from 'react-router-dom'
import { gutter } from '../../components/gutter'
import LanguageToggle from '../../components/LanguageToggle'
import SetuMark from '../../components/SetuMark'
import ThemeToggle from '../../components/ThemeToggle'
import { portals } from '../../data/portals'
import { useI18n } from '../../i18n/I18nProvider'
import { homeFor, useSession } from '../../store/Session'

// Setu means bridge. Government review is the keystone: it is what lets one side trust the other.
const crossing = ['student', 'teacher', 'government', 'publisher', 'industry']

// Where each role stands, in percent. The height follows the deck path below.
const spots = crossing.map((role, index) => {
  const x = 10 + index * 20
  return { role, x, y: 44 + 30 * ((x - 50) / 50) ** 2, keystone: role === 'government' }
})

function Bridge() {
  const { t } = useI18n()

  return (
    <div className="relative mx-auto my-4 max-h-96 min-h-32 w-full flex-1 md:mb-0 md:max-h-[58dvh] [@media(max-height:480px)]:hidden max-md:[@media(max-height:600px)]:hidden">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="setu-arch absolute inset-0 size-full">
        {spots.map(({ role, x, y }) => (
          <line key={role} x1={x} x2={x} y1={y} y2="100" className="stroke-brand-ink/20" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        ))}
        <path d="M0 74 Q50 14 100 74" fill="none" className="stroke-accent" strokeWidth="4" vectorEffect="non-scaling-stroke" />
      </svg>
      <ul>
        {spots.map(({ role, x, y, keystone }, index) => {
          const Icon = portals[role].icon
          return (
            <li key={role} className="absolute w-1/5 -translate-x-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
              <span className="absolute inset-x-0 bottom-7 px-0.5 text-center text-xs leading-tight font-medium sm:bottom-9 sm:text-sm">{t(`roles.${role}`)}</span>
              <span
                className={`setu-node absolute -top-5 left-1/2 -ml-5 grid size-10 place-items-center rounded-full sm:-top-7 sm:-ml-7 sm:size-14 ${keystone ? 'bg-accent text-accent-ink' : 'bg-brand-ink text-brand'}`}
                style={{ animationDelay: `${0.25 + index * 0.2}s` }}
              >
                <Icon className="size-5 sm:size-6" aria-hidden="true" />
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// Screen 01 · Welcome. Everything fits on one screen; the bridge takes whatever height is left.
export default function Welcome() {
  const { t } = useI18n()
  const { user, shared, status } = useSession()
  // Until the server says who this is, the buttons wait, so a signed-in visitor never sees them flash
  const checking = !shared && status === 'loading'
  const button = 'rounded-2xl py-3 text-center font-semibold'

  // Signed in already: straight to their own portal (or the ID step, if not verified yet)
  if (user) return <Navigate to={homeFor(user)} replace />

  return (
    <div className="screen-fit flex flex-col bg-brand pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] text-brand-ink md:pb-0">
      <header className={`mx-auto flex w-full max-w-6xl items-center gap-2 ${gutter}`}>
        <div className="flex flex-1 items-center gap-2.5">
          <SetuMark className="size-9" />
          <span className="font-display text-2xl font-semibold">{t('brand.name')}</span>
        </div>
        <LanguageToggle />
        <ThemeToggle />
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center md:grid md:grid-cols-[minmax(0,1fr)_20rem] md:grid-rows-[auto_minmax(0,1fr)] md:items-center md:gap-x-12">
        <div className={`pt-4 md:pt-[clamp(1rem,5dvh,4rem)] md:pr-0! ${gutter}`}>
          <h1 className="font-display text-[2rem] leading-tight font-semibold md:text-5xl lg:text-6xl">{t('onboarding.welcome.title')}</h1>
          <p className="mt-2 max-w-xl leading-normal text-brand-ink/75 md:mt-4 md:text-lg">{t('onboarding.welcome.body')}</p>
        </div>
        <div className="flex flex-1 flex-col md:order-last md:col-span-2 md:h-full md:justify-end">
          <Bridge />
        </div>
        <div aria-busy={checking} className={`grid gap-2.5 transition-opacity ${checking ? 'invisible opacity-0' : 'opacity-100'} md:pt-[clamp(1rem,5dvh,4rem)] md:pl-0! ${gutter}`}>
          <Link to="/onboarding" className={`${button} bg-accent text-accent-ink transition-transform hover:-translate-y-px`}>
            {t('onboarding.welcome.create')}
          </Link>
          <Link to="/signin" className={`${button} border border-brand-ink/25 transition-colors hover:bg-brand-ink/10`}>
            {t('onboarding.welcome.signin')}
          </Link>
          <Link to="/" className="py-1 text-center text-sm text-brand-ink/70 hover:text-brand-ink">
            {t('onboarding.welcome.website')}
          </Link>
        </div>
      </main>
    </div>
  )
}
