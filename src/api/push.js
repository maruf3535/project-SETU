import { cleanUrls } from '../appUrl'
import { api } from './client'

// The static copy on GitHub Pages has no API, so it offers no notifications
const supported = cleanUrls && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
const isIos = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)
const onHomeScreen = navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches

async function currentSubscription() {
  const registration = await navigator.serviceWorker.getRegistration()
  return (await registration?.pushManager.getSubscription()) ?? null
}

// on | off | blocked | install (an iPhone allows push only from the home screen) | unsupported
export async function pushState() {
  if (!supported) return cleanUrls && isIos && !onHomeScreen ? 'install' : 'unsupported'
  if (Notification.permission === 'denied') return 'blocked'
  return Notification.permission === 'granted' && (await currentSubscription()) ? 'on' : 'off'
}

const save = (subscription, lang) => {
  const { endpoint, keys } = subscription.toJSON()
  return api('POST', 'push/subscriptions', { endpoint, keys, lang })
}

// Call straight from a tap: browsers ignore a permission question that nobody asked for
export async function turnPushOn(lang) {
  if ((await Notification.requestPermission()) !== 'granted') return pushState()
  const { key } = await api('GET', 'push/key')
  if (!key) throw new Error('Push is not set up on the server')
  await navigator.serviceWorker.register('/sw.js')
  const { pushManager } = await navigator.serviceWorker.ready
  // A subscription made with an older server key would never receive anything
  await (await pushManager.getSubscription())?.unsubscribe()
  await save(await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }), lang)
  return 'on'
}

export async function turnPushOff() {
  const subscription = await currentSubscription()
  if (subscription) {
    await api('DELETE', 'push/subscriptions', { endpoint: subscription.endpoint })
    await subscription.unsubscribe()
  }
  return pushState()
}

// After a sign-in or a language change: this browser's notifications belong to that account and language
export async function syncPush(lang) {
  if (!supported || Notification.permission !== 'granted') return
  const subscription = await currentSubscription()
  if (subscription) await save(subscription, lang)
}

// Before a sign-out: the account's notifications stop on this browser. The permission stays, so the
// next sign-in here picks them up again.
export async function pausePush() {
  if (!supported) return
  const subscription = await currentSubscription()
  if (subscription) await api('DELETE', 'push/subscriptions', { endpoint: subscription.endpoint })
}
