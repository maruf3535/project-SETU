import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { syncPush } from '../api/push'
import { useI18n } from '../i18n/I18nProvider'
import { useSession } from '../store/Session'

// Keeps this browser's notifications with the signed-in account, and opens the page a tapped one is about
export default function PushSync() {
  const { user } = useSession()
  const { lang } = useI18n()
  const navigate = useNavigate()
  const userId = user?.id

  useEffect(() => {
    if (userId) syncPush(lang).catch(() => {})
  }, [userId, lang])

  useEffect(() => {
    const worker = navigator.serviceWorker
    if (!worker) return undefined
    const onMessage = ({ data }) => data?.type === 'setu-open' && navigate(data.path)
    worker.addEventListener('message', onMessage)
    worker.startMessages()
    return () => worker.removeEventListener('message', onMessage)
  }, [navigate])

  return null
}
