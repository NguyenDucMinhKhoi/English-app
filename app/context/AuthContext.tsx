import { createContext, FC, PropsWithChildren, useCallback, useContext, useMemo } from "react"
import { useMMKVString } from "react-native-mmkv"

import { resetRoot } from "@/navigators/navigationUtilities"

/** MMKV keys */
const AUTH_TOKEN_KEY = "AuthProvider.authToken"
const AUTH_EMAIL_KEY = "AuthProvider.authEmail"

export type AuthContextType = {
  /** Đã đăng nhập hay chưa (dựa vào token) */
  isAuthenticated: boolean
  /** Token và email hiện tại (nếu có) */
  authToken?: string
  authEmail?: string

  /** Setters thô (nếu muốn gọi trực tiếp) */
  setAuthToken: (token?: string) => void
  setAuthEmail: (email: string) => void

  /** Helpers tiện dụng */
  login: (email: string, token?: string) => void
  logout: () => void

  /** Lỗi validate email ở màn Login */
  validationError: string
}

export const AuthContext = createContext<AuthContextType | null>(null)

export interface AuthProviderProps {}

/**
 * AuthProvider dùng MMKV để lưu email/token (nhanh & persistent).
 * - login(): set token + email, điều hướng vào Main (app có thể tự làm trong LoginScreen)
 * - logout(): clear + resetRoot về Login
 */
export const AuthProvider: FC<PropsWithChildren<AuthProviderProps>> = ({ children }) => {
  const [authToken, setAuthToken] = useMMKVString(AUTH_TOKEN_KEY)
  const [authEmail, setAuthEmail] = useMMKVString(AUTH_EMAIL_KEY)

  const isAuthenticated = !!authToken

  const login = useCallback(
    (email: string, token?: string) => {
      setAuthEmail(email)
      setAuthToken(token ?? String(Date.now())) // mock token nếu chưa có
      // Điều hướng sang Main có thể làm ở LoginScreen bằng resetRoot()
      // Giữ đây “stateless”, tránh vòng phụ thuộc khó kiểm soát.
    },
    [setAuthEmail, setAuthToken],
  )

  const logout = useCallback(() => {
    // 1) Clear state
    setAuthToken(undefined)
    setAuthEmail("")
    // 2) Reset navigation → Login
    resetRoot({
      index: 0,
      routes: [{ name: "Login" as never }],
    })
  }, [setAuthEmail, setAuthToken])

  const validationError = useMemo(() => {
    if (!authEmail || authEmail.length === 0) return "can't be blank"
    if (authEmail.length < 6) return "must be at least 6 characters"
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authEmail)) return "must be a valid email address"
    return ""
  }, [authEmail])

  const value: AuthContextType = {
    isAuthenticated,
    authToken,
    authEmail,
    setAuthToken,
    setAuthEmail,
    login,
    logout,
    validationError,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}
