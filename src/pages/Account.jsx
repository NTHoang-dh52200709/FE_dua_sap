import { useEffect, useState } from 'react'
import { ADMIN_URL, API_URL } from '../api'
import { useAuth } from '../auth/useAuth'
import ProfileDashboard from '../components/ProfileDashboard'

function Account() {
  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [notice, setNotice] = useState(null)
  // Đăng ký đang chờ OTP: { email, payload } (payload dùng để gửi lại mã).
  const [pending, setPending] = useState(null)
  const [cooldown, setCooldown] = useState(0)
  // Quên mật khẩu: null | 'email' (nhập email) | 'code' (nhập OTP + mật khẩu mới)
  const [resetStep, setResetStep] = useState(null)
  const [resetEmail, setResetEmail] = useState('')
  const { currentUser, setCurrentUser, authError, setAuthError, isRestoringSession } = useAuth()

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const showError = (error, offline) => {
    setNotice({
      type: 'error',
      text: error.message === 'Failed to fetch' ? offline : error.message,
    })
  }

  const postJson = async (path, body) => {
    const response = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.message || 'Không thể hoàn tất yêu cầu.')
    return data
  }

  const verifyOtp = async (event) => {
    event.preventDefault()
    const code = String(new FormData(event.currentTarget).get('otp') || '').trim()
    setIsSubmitting(true)
    setNotice(null)
    try {
      await postJson('/api/register/verify', { email: pending.email, otp: code })
      setPending(null)
      setMode('login')
      setNotice({ type: 'success', text: 'Xác nhận thành công! Tài khoản đã được tạo, hãy đăng nhập.' })
    } catch (error) {
      showError(error, 'Chưa thể kết nối máy chủ. Vui lòng thử lại.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const resendOtp = async () => {
    setIsSubmitting(true)
    setNotice(null)
    try {
      const data = await postJson('/api/register', pending.payload)
      setCooldown(data.resendAfterSeconds || 60)
      setNotice({ type: 'success', text: data.message })
    } catch (error) {
      showError(error, 'Chưa thể kết nối máy chủ. Vui lòng thử lại.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const cancelOtp = () => {
    setPending(null)
    setCooldown(0)
    setNotice(null)
  }

  const requestReset = async (email) => {
    setIsSubmitting(true)
    setNotice(null)
    try {
      const data = await postJson('/api/forgot-password', { email })
      setResetEmail(data.email)
      setResetStep('code')
      setCooldown(data.resendAfterSeconds || 60)
      setNotice({ type: 'success', text: data.message })
    } catch (error) {
      showError(error, 'Chưa thể kết nối máy chủ. Vui lòng thử lại.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const submitResetEmail = (event) => {
    event.preventDefault()
    requestReset(String(new FormData(event.currentTarget).get('email') || '').trim())
  }

  const submitReset = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const newPassword = String(form.get('newPassword') || '')
    if (newPassword !== String(form.get('confirmPassword') || '')) {
      setNotice({ type: 'error', text: 'Mật khẩu nhập lại không khớp.' })
      return
    }
    setIsSubmitting(true)
    setNotice(null)
    try {
      await postJson('/api/reset-password', {
        email: resetEmail,
        otp: String(form.get('otp') || '').trim(),
        newPassword,
      })
      setResetStep(null)
      setMode('login')
      setNotice({ type: 'success', text: 'Đã đặt lại mật khẩu. Hãy đăng nhập bằng mật khẩu mới.' })
    } catch (error) {
      showError(error, 'Chưa thể kết nối máy chủ. Vui lòng thử lại.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const cancelReset = () => {
    setResetStep(null)
    setCooldown(0)
    setNotice(null)
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setNotice(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const formElement = event.currentTarget
    setIsSubmitting(true)
    setNotice(null)

    const form = new FormData(formElement)
    setAuthError(null)
    const payload = {
      email: String(form.get('email') || '').trim(),
      password: String(form.get('password') || ''),
      remember: form.get('remember') === 'on',
    }

    if (mode === 'register') {
      payload.fullName = String(form.get('fullName') || '').trim()
    }

    try {
      const data = await postJson(`/api/${mode}`, payload)

      if (mode === 'register') {
        const { remember: _remember, ...registerPayload } = payload
        setPending({ email: data.email, payload: registerPayload })
        setCooldown(data.resendAfterSeconds || 60)
        setNotice({ type: 'success', text: data.message })
        formElement.reset()
      } else {
        // Tài khoản quản trị: chuyển thẳng sang trang quản trị (host riêng), không ở lại giao diện khách hàng.
        if (['admin', 'superadmin'].includes(data.user.role) && ADMIN_URL) {
          try {
            const handoff = await postJson('/api/admin/handoff', {})
            window.location.assign(`${ADMIN_URL}/#code=${encodeURIComponent(handoff.code)}`)
            return
          } catch {
            // không chuyển được thì ở lại website, vẫn có nút "Quản trị" trên trang tài khoản
          }
        }
        setCurrentUser(data.user)
        setNotice({ type: 'success', text: `Xin chào ${data.user.fullName}!` })
      }
    } catch (error) {
      setNotice({
        type: 'error',
        text: error.message === 'Failed to fetch'
          ? 'Chưa thể kết nối máy chủ. Vui lòng chạy backend tại cổng 3000.'
          : error.message,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const logout = async () => {
    setIsSubmitting(true)
    setNotice(null)
    try {
      const response = await fetch(`${API_URL}/api/logout`, {
        method: 'POST',
        credentials: 'include',
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Không thể đăng xuất.')
      }
      setCurrentUser(null)
      setNotice({ type: 'success', text: 'Bạn đã đăng xuất.' })
    } catch (error) {
      setNotice({
        type: 'error',
        text: error.message === 'Failed to fetch'
          ? 'Chưa thể kết nối máy chủ. Vui lòng thử lại.'
          : error.message,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isRestoringSession) {
    return (
      <main className="account-page">
        <p className="account-loading" role="status">Đang kiểm tra phiên đăng nhập...</p>
      </main>
    )
  }

  if (currentUser) {
    return (
      <main className="account-page">
        <ProfileDashboard
          onLogout={logout}
          isBusy={isSubmitting}
          notice={notice?.type === 'error' ? notice : (authError ? { type: 'error', text: authError } : null)}
        />
      </main>
    )
  }

  return (
    <main className="account-page">
      <div className="account-shell">
        <section className="account-story" aria-label="Giới thiệu dừa sáp Trà Vinh">
          <div className="account-story-content">
            <p className="account-kicker">Dừa sáp Trà Vinh</p>
            <h1>Kết nối để cùng<br />gìn giữ<br />giá trị bản địa</h1>
            <p>
              Tạo tài khoản để lưu lại hành trình khám phá cây dừa đặc sản
              và những câu chuyện từ vùng đất Cầu Kè.
            </p>
            <div className="account-story-meta">
              <span><i className="bi bi-geo-alt-fill" aria-hidden="true" /> Cầu Kè · Trà Vinh</span>
              <span><i className="bi bi-award" aria-hidden="true" /> Chỉ dẫn địa lý</span>
            </div>
          </div>
        </section>

        <section className="account-form-panel" aria-labelledby="account-title">
          {resetStep === 'email' ? (
            <form className="account-form otp-form" onSubmit={submitResetEmail}>
              <div className="account-heading">
                <p className="account-kicker">Khôi phục tài khoản</p>
                <h2 id="account-title">Quên mật khẩu</h2>
              </div>
              <p className="otp-hint">Nhập email đã đăng ký, chúng tôi sẽ gửi mã gồm 6 chữ số để bạn đặt lại mật khẩu.</p>
              {notice && <div className={`account-notice ${notice.type}`} role="status">{notice.text}</div>}
              <label>
                <span>Email</span>
                <div className="account-input">
                  <i className="bi bi-envelope" aria-hidden="true" />
                  <input name="email" type="email" maxLength="255" placeholder="ban@example.com" autoComplete="email" autoFocus required />
                </div>
              </label>
              <button className="account-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Đang gửi...' : 'Gửi mã xác nhận'}
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </button>
              <div className="otp-actions">
                <button type="button" onClick={cancelReset} disabled={isSubmitting}>Quay lại đăng nhập</button>
              </div>
            </form>
          ) : resetStep === 'code' ? (
            <form className="account-form otp-form" onSubmit={submitReset}>
              <div className="account-heading">
                <p className="account-kicker">Khôi phục tài khoản</p>
                <h2 id="account-title">Đặt lại mật khẩu</h2>
              </div>
              <p className="otp-hint">
                Nhập mã gồm 6 chữ số đã gửi đến <strong>{resetEmail}</strong> và mật khẩu mới. Mã có hiệu lực trong 10 phút.
              </p>
              {notice && <div className={`account-notice ${notice.type}`} role="status">{notice.text}</div>}
              <label>
                <span>Mã xác nhận</span>
                <div className="account-input">
                  <i className="bi bi-shield-lock" aria-hidden="true" />
                  <input name="otp" className="otp-input" type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength="6" placeholder="000000" autoComplete="one-time-code" autoFocus required />
                </div>
              </label>
              <label>
                <span>Mật khẩu mới</span>
                <div className="account-input">
                  <i className="bi bi-lock" aria-hidden="true" />
                  <input name="newPassword" type="password" minLength="8" maxLength="72" placeholder="Ít nhất 8 ký tự" autoComplete="new-password" required />
                </div>
              </label>
              <label>
                <span>Nhập lại mật khẩu mới</span>
                <div className="account-input">
                  <i className="bi bi-lock" aria-hidden="true" />
                  <input name="confirmPassword" type="password" minLength="8" maxLength="72" placeholder="Nhập lại mật khẩu" autoComplete="new-password" required />
                </div>
              </label>
              <button className="account-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </button>
              <div className="otp-actions">
                <button type="button" onClick={() => requestReset(resetEmail)} disabled={isSubmitting || cooldown > 0}>
                  {cooldown > 0 ? `Gửi lại mã sau ${cooldown}s` : 'Gửi lại mã'}
                </button>
                <button type="button" onClick={cancelReset} disabled={isSubmitting}>Quay lại</button>
              </div>
            </form>
          ) : pending ? (
            <form className="account-form otp-form" onSubmit={verifyOtp}>
              <div className="account-heading">
                <p className="account-kicker">Bảo mật tài khoản</p>
                <h2 id="account-title">Xác nhận email</h2>
              </div>
              <p className="otp-hint">
                Chúng tôi đã gửi mã gồm 6 chữ số đến <strong>{pending.email}</strong>.
                Nhập mã để hoàn tất đăng ký. Mã có hiệu lực trong 10 phút.
              </p>

              {notice && <div className={`account-notice ${notice.type}`} role="status">{notice.text}</div>}

              <label>
                <span>Mã xác nhận</span>
                <div className="account-input">
                  <i className="bi bi-shield-lock" aria-hidden="true" />
                  <input
                    name="otp"
                    className="otp-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength="6"
                    placeholder="000000"
                    autoComplete="one-time-code"
                    autoFocus
                    required
                  />
                </div>
              </label>

              <button className="account-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Đang xử lý...' : 'Xác nhận và tạo tài khoản'}
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </button>
              <div className="otp-actions">
                <button type="button" onClick={resendOtp} disabled={isSubmitting || cooldown > 0}>
                  {cooldown > 0 ? `Gửi lại mã sau ${cooldown}s` : 'Gửi lại mã'}
                </button>
                <button type="button" onClick={cancelOtp} disabled={isSubmitting}>Quay lại</button>
              </div>
            </form>
          ) : (
            <>
              <div className="account-tabs" role="tablist" aria-label="Chọn đăng nhập hoặc đăng ký">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={mode === 'login' ? 'active' : ''}
                  onClick={() => switchMode('login')}
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  className={mode === 'register' ? 'active' : ''}
                  onClick={() => switchMode('register')}
                >
                  Đăng ký
                </button>
              </div>

              <div className="account-heading">
                <p className="account-kicker">{mode === 'login' ? 'Chào mừng trở lại' : 'Gia nhập cộng đồng'}</p>
                <h2 id="account-title">{mode === 'login' ? 'Đăng nhập tài khoản' : 'Tạo tài khoản mới'}</h2>
              </div>

              {(notice || authError) && (
                <div className={`account-notice ${notice?.type || 'error'}`} role="status">
                  {notice?.text || authError}
                </div>
              )}

              <form className="account-form" onSubmit={handleSubmit}>
                {mode === 'register' && (
                  <label>
                    <span>Họ và tên</span>
                    <div className="account-input">
                      <i className="bi bi-person" aria-hidden="true" />
                      <input
                        name="fullName"
                        type="text"
                        minLength="2"
                        maxLength="100"
                        placeholder="Nguyễn Văn An"
                        autoComplete="name"
                        required
                      />
                    </div>
                  </label>
                )}

                <label>
                  <span>Email</span>
                  <div className="account-input">
                    <i className="bi bi-envelope" aria-hidden="true" />
                    <input
                      name="email"
                      type="email"
                      maxLength="255"
                      placeholder="ban@example.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                </label>

                <label>
                  <span>Mật khẩu</span>
                  <div className="account-input">
                    <i className="bi bi-lock" aria-hidden="true" />
                    <input
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      minLength={mode === 'register' ? 8 : 1}
                      maxLength="72"
                      placeholder={mode === 'register' ? 'Ít nhất 8 ký tự' : 'Nhập mật khẩu'}
                      autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                      required
                    />
                    <button
                      className="password-toggle"
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    >
                      <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                    </button>
                  </div>
                </label>

                {mode === 'login' && (
                  <div className="account-options">
                    <label className="remember-option">
                      <input type="checkbox" name="remember" />
                      <span>Ghi nhớ đăng nhập</span>
                    </label>
                    <button
                      type="button"
                      className="forgot-link"
                      onClick={() => { setResetStep('email'); setNotice(null) }}
                    >
                      Quên mật khẩu?
                    </button>
                  </div>
                )}

                <button className="account-submit" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Đang xử lý...' : (mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản')}
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  )
}

export default Account
