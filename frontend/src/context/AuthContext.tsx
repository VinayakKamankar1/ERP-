import {
  createContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { authService } from '@/services/authService'
import type { AuthUser, LoginPayload } from '@/types/auth'

const SUPER_ADMIN_ROLE = 'Super Admin'

export interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  isSuperAdmin: boolean
  initializing: boolean
  login: (payload: LoginPayload) => Promise<AuthUser>
  logout: () => Promise<void>
  refreshUser: () => Promise<AuthUser | null>
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function hasSuperAdminRole(user: AuthUser | null): boolean {
  return Boolean(user && user.roles.includes(SUPER_ADMIN_ROLE))
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [initializing, setInitializing] = useState<boolean>(true)

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const currentUser = await authService.getCurrentUser()
      if (!hasSuperAdminRole(currentUser)) {
        setUser(null)
        return null
      }
      setUser(currentUser)
      return currentUser
    } catch {
      setUser(null)
      return null
    }
  }, [])

  useEffect(() => {
    let active = true

    const hydrateSession = async () => {
      try {
        const currentUser = await authService.getCurrentUser()
        if (!active) return
        setUser(hasSuperAdminRole(currentUser) ? currentUser : null)
      } catch {
        if (!active) return
        setUser(null)
      } finally {
        if (active) {
          setInitializing(false)
        }
      }
    }

    void hydrateSession()

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (payload: LoginPayload): Promise<AuthUser> => {
    const authenticatedUser = await authService.login(payload)

    if (!hasSuperAdminRole(authenticatedUser)) {
      setUser(null)
      throw new Error('Access denied. Super Admin privileges are required.')
    }

    const verifiedUser = await authService.getCurrentUser()
    if (!hasSuperAdminRole(verifiedUser)) {
      setUser(null)
      throw new Error('Access denied. Super Admin privileges are required.')
    }

    setUser(verifiedUser)
    return verifiedUser
  }, [])

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authService.logout()
    } finally {
      setUser(null)
    }
  }, [])

  const isSuperAdmin = hasSuperAdminRole(user)

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user) && isSuperAdmin,
        isSuperAdmin,
        initializing,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
