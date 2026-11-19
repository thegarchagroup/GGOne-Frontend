import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as authApi from '../api/authApi'
import { SESSION_EXPIRED_EVENT } from '../api/client'
import { TOKEN_KEY } from '../config/env'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false) // true once we know whether a saved session is valid

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  // Restore session on first load
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setReady(true)
      return
    }
    authApi
      .fetchMe()
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setReady(true))
  }, [])

  // Any 401 from the API logs the user out
  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, logout)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, logout)
  }, [logout])

  const login = useCallback(async (username, password) => {
    const { access_token, user: u } = await authApi.login(username, password)
    localStorage.setItem(TOKEN_KEY, access_token)
    setUser(u)
    return u
  }, [])

  const refreshUser = useCallback(() => authApi.fetchMe().then(setUser), [])

  const value = useMemo(
    () => ({ user, ready, isAdmin: !!user, login, logout, refreshUser }), // only admins have accounts
    [user, ready, login, logout, refreshUser],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
