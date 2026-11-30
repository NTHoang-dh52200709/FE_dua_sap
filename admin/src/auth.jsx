import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, errorMessage, getToken, onUnauthorized, setToken } from './api'

const AuthContext = createContext(null)

// Mã chuyển phiên từ website nằm trong phần #code=... của địa chỉ; lấy ra rồi xóa khỏi thanh địa chỉ ngay.
let handoffCode = ''
let exchangePromise = null
function takeHandoffCode() {
  if (handoffCode) return handoffCode
  const match = window.location.hash.match(/^#code=([\w-]{20,128})$/)
  if (match) {
    handoffCode = match[1]
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
  }
  return handoffCode
}

// status: 'checking' (đang kiểm tra) | 'anonymous' (chưa đăng nhập: chuyển về website) | 'admin'
export function AuthProvider({ children }) {
  const [status, setStatus] = useState(getToken() || takeHandoffCode() ? 'checking' : 'anonymous')
  const [user, setUser] = useState(null)

  const clear = useCallback(() => {
    setToken('')
    setUser(null)
    setStatus('anonymous')
  }, [])

  useEffect(() => {
    onUnauthorized(clear)
  }, [clear])

  useEffect(() => {
    let active = true
    const code = takeHandoffCode()
    if (code) {
      // Dùng chung một lời gọi dù hiệu ứng chạy hai lần (StrictMode): mã chỉ đổi được một lần.
      exchangePromise ??= api('/api/admin/exchange', { method: 'POST', body: { code } })
      exchangePromise
        .then((data) => {
          if (!active) return
          setToken(data.token)
          setUser(data.user)
          setStatus('admin')
        })
        .catch(() => active && clear())
      return () => {
        active = false
      }
    }
    if (!getToken()) return undefined
    api('/api/me')
      .then((data) => {
        if (!active) return
        if (['admin', 'superadmin'].includes(data.user?.role)) {
          setUser(data.user)
          setStatus('admin')
        } else {
          clear()
        }
      })
      .catch(() => active && clear())
    return () => {
      active = false
    }
  }, [clear])

  const logout = useCallback(async () => {
    try {
      // credentials: 'include' để backend xóa luôn phiên đăng nhập của website, về đó là thấy form đăng nhập.
      await api('/api/logout', { method: 'POST', body: {}, credentials: 'include' })
    } catch (error) {
      console.warn('Đăng xuất phía máy chủ không thành công:', errorMessage(error))
    }
    clear()
  }, [clear])

  const value = useMemo(() => ({ status, user, logout }), [status, user, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
