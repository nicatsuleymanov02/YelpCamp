import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from './AuthContext.jsx'

const NotificationsContext = createContext(null)

export function NotificationsProvider({ children }) {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [unread, setUnread] = useState(0)
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    if (!user) {
      setItems([])
      setUnread(0)
      return
    }
    setLoading(true)
    try {
      const data = await api.notifications.list()
      setItems(data.items || [])
      setUnread(data.unread || 0)
    } catch {
      // Bildiriş xətası səhifəni pozmasın.
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  const markRead = useCallback(async (id) => {
    await api.notifications.markRead(id)
    setItems((list) => list.map((n) => (n._id === id ? { ...n, read: true } : n)))
    setUnread((n) => Math.max(0, n - 1))
  }, [])

  const markAllRead = useCallback(async () => {
    await api.notifications.markAllRead()
    setItems((list) => list.map((n) => ({ ...n, read: true })))
    setUnread(0)
  }, [])

  const remove = useCallback(async (id) => {
    await api.notifications.remove(id)
    setItems((list) => {
      const target = list.find((n) => n._id === id)
      if (target && !target.read) setUnread((n) => Math.max(0, n - 1))
      return list.filter((n) => n._id !== id)
    })
  }, [])

  const value = useMemo(
    () => ({ items, unread, loading, reload: load, markRead, markAllRead, remove }),
    [items, unread, loading, load, markRead, markAllRead, remove]
  )

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext)
  if (!ctx) throw new Error('useNotifications NotificationsProvider daxilində olmalıdır')
  return ctx
}
