import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { useMutation } from '@apollo/client/react'

import { LOGIN_MUTATION } from '../graphql/mutations'
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../utils/constants'
import { isTokenExpired } from '../utils/jwt'
import { persistItem, persistJSON, readItem, readJSON, removeItem } from '../utils/storage'

type AuthUser = {
  id: string
  role: string
  username?: string
}

type LoginVariables = {
  username: string
  password: string
}

type LoginResponse = {
  login: {
    token: string
    userId: string
    role: string
  }
}

type AuthContextValue = {
  token: string | null
  user: AuthUser | null
  loading: boolean
  login: (variables: LoginVariables) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const readInitialToken = () => {
  const token = readItem(TOKEN_STORAGE_KEY)
  return isTokenExpired(token) ? null : token
}

const readInitialUser = () => readJSON<AuthUser>(USER_STORAGE_KEY)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(() => readInitialToken())
  const [user, setUser] = useState<AuthUser | null>(() => readInitialUser())
  const [loading, setLoading] = useState(false)
  const [loginMutation] = useMutation<LoginResponse, LoginVariables>(LOGIN_MUTATION)

  useEffect(() => {
    if (!token) {
      removeItem(TOKEN_STORAGE_KEY)
      removeItem(USER_STORAGE_KEY)
      setUser(null)
      return
    }

    persistItem(TOKEN_STORAGE_KEY, token)

    if (user) {
      persistJSON(USER_STORAGE_KEY, user)
    } else {
      removeItem(USER_STORAGE_KEY)
    }
  }, [token, user])

  const login = useCallback(
    async ({ username, password }: LoginVariables) => {
      setLoading(true)
      try {
        const { data } = await loginMutation({
          variables: { username, password },
        })

        const authToken: string | undefined = data?.login?.token
        const userId: string | undefined = data?.login?.userId
        const role: string | undefined = data?.login?.role

        if (authToken && userId && role && !isTokenExpired(authToken)) {
          const authUser: AuthUser = { id: userId, role, username }
          setToken(authToken)
          setUser(authUser)
          persistJSON(USER_STORAGE_KEY, authUser)
        } else {
          setToken(null)
          setUser(null)
        }
      } finally {
        setLoading(false)
      }
    },
    [loginMutation]
  )

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
    removeItem(TOKEN_STORAGE_KEY)
    removeItem(USER_STORAGE_KEY)
  }, [])

  useEffect(() => {
    if (token && isTokenExpired(token)) {
      logout()
    }
  }, [token, logout])

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === TOKEN_STORAGE_KEY) {
        setToken(readInitialToken())
      }

      if (event.key === USER_STORAGE_KEY) {
        setUser(readInitialUser())
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      login,
      logout,
    }),
    [token, user, loading, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}


