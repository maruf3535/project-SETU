import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../api/client'
import { pausePush } from '../api/push'

// How often an open page asks whether anything changed. This is what makes an approval on the
// government desk show up on the student's phone.
const POLL_MS = 2500

const SessionContext = createContext(null)

export function SessionProvider({ children }) {
  // `shared` is the server's answer: the signed-in account and the records everyone works on
  const [shared, setShared] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | offline
  const rev = useRef('')
  const latest = useRef(0)

  const refresh = useCallback(async () => {
    const turn = ++latest.current
    try {
      const next = await api('GET', `state?rev=${encodeURIComponent(rev.current)}`)
      // A slower, older answer must not replace a newer one
      if (turn !== latest.current) return
      if (!next.unchanged) {
        rev.current = next.rev
        setShared(next)
      }
      setStatus('ready')
    } catch {
      if (turn === latest.current) setStatus('offline')
    }
  }, [])

  useEffect(() => {
    let timer
    let stopped = false
    async function loop() {
      clearTimeout(timer)
      if (!document.hidden) await refresh()
      if (!stopped) timer = setTimeout(loop, POLL_MS)
    }
    const onShow = () => !document.hidden && refresh()
    loop()
    document.addEventListener('visibilitychange', onShow)
    return () => {
      stopped = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onShow)
    }
  }, [refresh])

  const value = useMemo(() => {
    const thenRefresh = async (request) => {
      const result = await request
      await refresh()
      return result
    }
    return {
      shared,
      user: shared?.me ?? null,
      status,
      refresh,
      signUp: (body) => thenRefresh(api('POST', 'auth/register', body)),
      signIn: (email, password) => thenRefresh(api('POST', 'auth/login', { email, password })),
      signOut: async () => {
        // Signing out goes on even when the notifications cannot be reached
        await Promise.race([pausePush().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 3000))])
        return thenRefresh(api('POST', 'auth/logout'))
      },
      // A change on the server, followed by the new state
      send: (method, path, body) => thenRefresh(api(method, path, body)),
    }
  }, [shared, status, refresh])

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession() {
  return useContext(SessionContext)
}

// Where an account belongs right now: its portal, or the verification page until it is approved
export const homeFor = (user) => (user.status === 'verified' ? `/${user.role}` : '/verify')
