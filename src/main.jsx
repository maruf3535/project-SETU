import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { cleanUrls, openOldLink } from './appUrl'
import ScrollTopButton from './components/ScrollTopButton'
import { PasscodeProvider } from './components/Passcode'
import PushSync from './components/PushSync'
import { ToastProvider } from './components/Toast'
import UnderDevelopmentBanner from './components/UnderDevelopmentBanner'
import { I18nProvider } from './i18n/I18nProvider'
import './index.css'
import { CoursesStoreProvider } from './store/CoursesStore'
import { DemoStoreProvider } from './store/DemoStore'
import { SessionProvider } from './store/Session'
import { ThemeProvider } from './theme/ThemeProvider'

const Router = cleanUrls ? BrowserRouter : HashRouter
openOldLink()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <ThemeProvider>
        <I18nProvider>
          <ToastProvider>
            <SessionProvider>
              <DemoStoreProvider>
                <CoursesStoreProvider>
                  <PasscodeProvider>
                    <UnderDevelopmentBanner />
                    <PushSync />
                    <App />
                    <ScrollTopButton />
                  </PasscodeProvider>
                </CoursesStoreProvider>
              </DemoStoreProvider>
            </SessionProvider>
          </ToastProvider>
        </I18nProvider>
      </ThemeProvider>
    </Router>
  </StrictMode>,
)
