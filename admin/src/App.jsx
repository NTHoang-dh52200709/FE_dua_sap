import { useEffect } from 'react'
import Dashboard from './components/Dashboard'
import { isConfigured, loginUrl } from './config'
import { useAuth } from './auth'

function App() {
  const { status } = useAuth()

  useEffect(() => {
    if (isConfigured && status === 'anonymous') window.location.replace(loginUrl)
  }, [status])

  if (!isConfigured) {
    return (
      <main className="center-screen">
        <div className="panel narrow">
          <h1>Chưa cấu hình</h1>
          <p>
            Bản build này thiếu địa chỉ backend hoặc website. Đặt <code>VITE_API_URL</code> và{' '}
            <code>VITE_SITE_URL</code> (xem <code>.env.example</code>) rồi build lại.
          </p>
        </div>
      </main>
    )
  }

  if (status === 'admin') return <Dashboard />

  return (
    <main className="center-screen">
      <p role="status">{status === 'checking' ? 'Đang kiểm tra phiên đăng nhập...' : 'Đang chuyển đến trang đăng nhập...'}</p>
    </main>
  )
}

export default App
