import { useEffect, useState } from 'react'
import { API_URL } from '../api'
import { AuthContext } from './AuthContext'

function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [authError, setAuthError] = useState(null)
  const [isRestoringSession, setIsRestoringSession] = useState(true)

  useEffect(() => {
    let isActive = true

    const restoreSession = async () => {
      try {
        // Trang quản trị chuyển về đây kèm ?dang-xuat=1 sau khi đăng xuất: xóa luôn phiên đăng nhập của website.
        if (new URLSearchParams(window.location.search).get('dang-xuat') === '1') {
          await fetch(`${API_URL}/api/logout`, { method: 'POST', credentials: 'include' }).catch(() => {})
          window.history.replaceState(null, '', window.location.pathname)
          return
        }
        const response = await fetch(`${API_URL}/api/me`, { credentials: 'include' })
        if (response.status === 401) return

        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.message || 'Không thể kiểm tra phiên đăng nhập.')
        }

        if (isActive) setCurrentUser(data.user)
      } catch (error) {
        if (!isActive) return
        setAuthError(
          error.message === 'Failed to fetch'
            ? 'Chưa thể kết nối máy chủ. Hãy kiểm tra backend và cấu hình database.'
            : error.message,
        )
      } finally {
        if (isActive) setIsRestoringSession(false)
      }
    }

    restoreSession()
    return () => {
      isActive = false
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{ currentUser, setCurrentUser, authError, setAuthError, isRestoringSession }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
