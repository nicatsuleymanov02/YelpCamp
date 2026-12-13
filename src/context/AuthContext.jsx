import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, tokenStore } from '../lib/api'

// JWT əsaslı autentifikasiya. Token localStorage-də saxlanılır,
// hər səhifə açılışında /api/auth/me ilə yoxlanılır.

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => tokenStore.getUser())
  const [ready, setReady] = useState(false)
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function verify() {
      if (!tokenStore.get()) {
        setReady(true)
        return
      }
      try {
        const { user: fresh } = await api.auth.me()
        if (cancelled) return
        setUser(fresh)
        tokenStore.setUser(fresh)
      } catch (err) {
        if (cancelled) return
        if (err.status === 401) {
          tokenStore.clear()
          tokenStore.clearUser()
          setUser(null)
        } else {
          setOffline(true)
        }
      } finally {
        if (!cancelled) setReady(true)
      }
    }

    verify()
    return () => {
      cancelled = true
    }
  }, [])

  async function applyAuth({ token, user: freshUser }) {
    tokenStore.set(token)
    tokenStore.setUser(freshUser)
    setUser(freshUser)
    return freshUser
  }

  async function login({ email, password }) {
    const data = await api.auth.login({ email, password })
    return applyAuth(data)
  }

  async function register({ fullName, name, email, phone, password, confirmPassword }) {
    const data = await api.auth.register({
      fullName: fullName || name,
      email,
      phone,
      password,
      confirmPassword: confirmPassword || password,
    })
    return applyAuth(data)
  }

  function updateUser(freshUser) {
    setUser(freshUser)
    tokenStore.setUser(freshUser)
    return freshUser
  }

  function logout() {
    tokenStore.clear()
    tokenStore.clearUser()
    setUser(null)
  }

  const value = useMemo(
    () => ({
      user,
      ready,
      offline,
      isAdmin: user?.role === 'admin',
      login,
      register,
      updateUser,
      logout,
    }),
    [user, ready, offline]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth AuthProvider daxilində olmalıdır')
  return ctx
}
