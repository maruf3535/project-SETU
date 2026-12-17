// Receives push notifications, also when no Setu page is open. It does not cache or change any page.
self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('push', (event) => {
  let message = {}
  try {
    message = event.data.json()
  } catch {
    // An unreadable message still has to show something: browsers withdraw permission from silent pushes
  }
  const icon = new URL('apple-touch-icon.png', self.registration.scope).href
  event.waitUntil(
    self.registration.showNotification(message.title || 'Setu', { body: message.body, tag: message.tag, renotify: Boolean(message.tag), icon, data: { url: message.url } }),
  )
})

// Opens the page the notification is about, in a Setu tab that is already open when there is one
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const { url } = event.notification.data ?? {}
  const path = typeof url === 'string' && /^\/(?!\/)/.test(url) ? url : '/'
  event.waitUntil(
    (async () => {
      const [page] = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      if (!page) return self.clients.openWindow(path)
      page.postMessage({ type: 'setu-open', path })
      return page.focus()
    })(),
  )
})
