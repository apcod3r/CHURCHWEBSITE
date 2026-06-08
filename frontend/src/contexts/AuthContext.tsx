import { createContext, useContext, useEffect, useReducer, type ReactNode } from 'react'
import { authService, type MeResponse } from '../services/auth.service'

interface AuthState {
  user: MeResponse | null
  loading: boolean
  isAuthenticated: boolean
}

type AuthAction =
  | { type: 'SET_USER'; user: MeResponse }
  | { type: 'CLEAR_USER' }
  | { type: 'SET_LOADING'; loading: boolean }

const initialState: AuthState = {
  user: null,
  loading: true,
  isAuthenticated: false,
}

function reducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_USER':
      return { user: action.user, loading: false, isAuthenticated: true }
    case 'CLEAR_USER':
      return { user: null, loading: false, isAuthenticated: false }
    case 'SET_LOADING':
      return { ...state, loading: action.loading }
    default:
      return state
  }
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Rehydrate on mount if token exists
  useEffect(() => {
    if (authService.isAuthenticated()) {
      authService.me()
        .then((user) => dispatch({ type: 'SET_USER', user }))
        .catch(() => {
          authService.logout()
          dispatch({ type: 'CLEAR_USER' })
        })
    } else {
      dispatch({ type: 'SET_LOADING', loading: false })
    }
  }, [])

  async function login(email: string, password: string) {
    await authService.login(email, password)
    const user = await authService.me()
    dispatch({ type: 'SET_USER', user })
  }

  function logout() {
    authService.logout()
    dispatch({ type: 'CLEAR_USER' })
  }

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
