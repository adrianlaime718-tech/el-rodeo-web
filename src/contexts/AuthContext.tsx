import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import { ApiError, getMe } from '../services/api'
import type { User } from '../types/user'

interface AuthContextValue {
  user: User | null
  loading: boolean
  error: string
  refreshUser: () => Promise<User>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setError('')
    setLoading(false)
  }, [])

  const refreshUser = useCallback(async (): Promise<User> => {
    const token = localStorage.getItem('token')

    if (!token) {
      logout()
      throw new Error('No hay una sesión activa')
    }

    try {
      const authenticatedUser = await getMe()

      if (!authenticatedUser.is_active) {
        logout()
        throw new Error('Tu cuenta está desactivada')
      }

      setUser(authenticatedUser)
      setError('')

      return authenticatedUser
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout()
      } else {
        setUser(null)
        setError(
          err instanceof Error
            ? err.message
            : 'No se pudo verificar la sesión'
        )
      }

      throw err
    }
  }, [logout])

  useEffect(() => {
    const token = localStorage.getItem('token')

    if (!token) {
      setLoading(false)
      return
    }

    refreshUser()
      .catch(() => {
        // El error queda disponible en el contexto.
      })
      .finally(() => {
        setLoading(false)
      })
  }, [refreshUser])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider')
  }

  return context
}
