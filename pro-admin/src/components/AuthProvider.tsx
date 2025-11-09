import React, { createContext, useContext, useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'

// Hardcoded admin credentials (can be overridden via env vars)
const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL || 'admin@lucahomes.com'
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD || 'admin123'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: React.ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Hydrate locally stored demo auth; no Supabase involved
    const demoAuthRaw = localStorage.getItem('demo_auth')
    if (demoAuthRaw) {
      try {
        const demoAuth = JSON.parse(demoAuthRaw)
        const demoUser = {
          id: demoAuth.id || 'demo-user-id',
          email: demoAuth.email || DEMO_EMAIL,
          app_metadata: { provider: 'demo' },
          user_metadata: { role: 'admin' },
        } as unknown as User
        setUser(demoUser)
      } catch {
        setUser(null)
      }
    } else {
      setUser(null)
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    // Artificial delay to simulate server-side auth and slow down brute-force
    await new Promise(resolve => setTimeout(resolve, 3000))
    // Normalize inputs to avoid common typing issues
    const inputEmail = (email || '').trim().toLowerCase()
    const inputPassword = (password || '').trim()
    const demoEmail = (DEMO_EMAIL || '').toLowerCase()
    const demoPassword = (DEMO_PASSWORD || '')

    // Check against hardcoded/admin credentials only
    if (inputEmail === demoEmail && inputPassword === demoPassword) {
      const demoUser = {
        id: 'demo-user-id',
        email: DEMO_EMAIL,
        app_metadata: { provider: 'demo' },
        user_metadata: { role: 'admin' },
      } as unknown as User
      localStorage.setItem('demo_auth', JSON.stringify({ id: demoUser.id, email: demoUser.email }))
      setUser(demoUser)
      return
    }
    throw new Error('Invalid login credentials')
  }

  const logout = async () => {
    // Clear local demo auth only
    localStorage.removeItem('demo_auth')
    setUser(null)
  }

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    loading,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}