import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from './AuthContext.jsx'

// Sevimlilər MongoDB-də saxlanılır. Giriş yoxdursa siyahı boş qalır.
const FavoritesContext = createContext(null)

export function FavoritesProvider({ children }) {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!user) {
      setItems([])
      return
    }
    try {
      const data = await api.favorites.list()
      setItems(data.items || [])
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  const has = useCallback(
    (kind, slug) => items.some((f) => f.kind === kind && f.slug === slug),
    [items]
  )

  const toggle = useCallback(
    async (kind, slug) => {
      if (!user) throw new Error('Sevimlilərə əlavə etmək üçün hesaba daxil olun.')
      const res = await api.favorites.toggle(kind, slug)
      setItems((list) => {
        const rest = list.filter((f) => !(f.kind === kind && f.slug === slug))
        return res.item ? [res.item, ...rest] : rest
      })
      return res
    },
    [user]
  )

  const remove = useCallback(async (kind, slug) => {
    await api.favorites.remove(kind, slug)
    setItems((list) => list.filter((f) => !(f.kind === kind && f.slug === slug)))
  }, [])

  const value = useMemo(
    () => ({ items, error, reload: load, has, toggle, remove, count: items.length }),
    [items, error, load, has, toggle, remove]
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites FavoritesProvider daxilində olmalıdır')
  return ctx
}
