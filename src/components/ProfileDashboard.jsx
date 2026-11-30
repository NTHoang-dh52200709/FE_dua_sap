import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ADMIN_URL, API_URL } from '../api'
import { useAuth } from '../auth/useAuth'
import { formatPrice, networkMessage } from '../utils/format'
import MyOrders from './MyOrders'

const jsonRequest = async (path, method, body) => {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'Không thể hoàn tất yêu cầu.')
  return data
}

function Notice({ notice }) {
  if (!notice) return null
  return <p className={`shop-alert${notice.type === 'error' ? ' error' : ' success'}`} role="status">{notice.text}</p>
}

function ProfileForm({ user, onSaved }) {
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const field = (name) => String(form.get(name) || '').trim()
    setSaving(true)
    setNotice(null)
    try {
      const data = await jsonRequest('/api/profile', 'PUT', {
        fullName: field('fullName'),
        phone: field('phone'),
        addressLine: field('addressLine'),
        ward: field('ward'),
        province: field('province'),
      })
      onSaved(data.user)
      setNotice({ type: 'success', text: 'Đã lưu thông tin. Trang đặt hàng sẽ tự điền sẵn.' })
    } catch (error) {
      setNotice({ type: 'error', text: networkMessage(error, 'Không thể lưu thông tin.') })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="profile-card" onSubmit={submit}>
      <h2>Thông tin cá nhân</h2>
      <p className="profile-card-hint">Địa chỉ này sẽ được điền sẵn khi bạn đặt hàng.</p>
      <div className="form-row-2">
        <label className="shop-field">
          <span>Họ và tên *</span>
          <input name="fullName" required minLength="2" maxLength="100" defaultValue={user.fullName} autoComplete="name" />
        </label>
        <label className="shop-field">
          <span>Số điện thoại</span>
          <input name="phone" type="tel" pattern="^(0|\+84)[\d\s.]{9,13}$" title="Số điện thoại Việt Nam, ví dụ 0901234567" defaultValue={user.phone} autoComplete="tel" placeholder="0901 234 567" />
        </label>
      </div>
      <label className="shop-field">
        <span>Email</span>
        <input value={user.email} disabled readOnly />
      </label>
      <label className="shop-field">
        <span>Địa chỉ (số nhà, tên đường)</span>
        <input name="addressLine" maxLength="250" defaultValue={user.addressLine} autoComplete="street-address" placeholder="12 Lê Lợi" />
      </label>
      <div className="form-row-2">
        <label className="shop-field">
          <span>Phường / Xã</span>
          <input name="ward" maxLength="120" defaultValue={user.ward} placeholder="Phường 1" />
        </label>
        <label className="shop-field">
          <span>Tỉnh / Thành phố</span>
          <input name="province" maxLength="120" defaultValue={user.province} autoComplete="address-level1" placeholder="Trà Vinh" />
        </label>
      </div>
      <Notice notice={notice} />
      <button className="shop-button solid" type="submit" disabled={saving}>
        {saving ? 'Đang lưu...' : 'Lưu thông tin'}
      </button>
    </form>
  )
}

function PasswordForm() {
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const currentPassword = String(form.get('currentPassword') || '')
    const newPassword = String(form.get('newPassword') || '')
    if (newPassword !== String(form.get('confirmPassword') || '')) {
      setNotice({ type: 'error', text: 'Mật khẩu nhập lại không khớp.' })
      return
    }
    setSaving(true)
    setNotice(null)
    try {
      const data = await jsonRequest('/api/change-password', 'POST', { currentPassword, newPassword })
      formElement.reset()
      setNotice({ type: 'success', text: data.message })
    } catch (error) {
      setNotice({ type: 'error', text: networkMessage(error, 'Không thể đổi mật khẩu.') })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="profile-card" onSubmit={submit}>
      <h2>Đổi mật khẩu</h2>
      <p className="profile-card-hint">Sau khi đổi, các thiết bị khác sẽ bị đăng xuất.</p>
      <label className="shop-field">
        <span>Mật khẩu hiện tại</span>
        <input name="currentPassword" type="password" required maxLength="72" autoComplete="current-password" />
      </label>
      <label className="shop-field">
        <span>Mật khẩu mới (ít nhất 8 ký tự)</span>
        <input name="newPassword" type="password" required minLength="8" maxLength="72" autoComplete="new-password" />
      </label>
      <label className="shop-field">
        <span>Nhập lại mật khẩu mới</span>
        <input name="confirmPassword" type="password" required minLength="8" maxLength="72" autoComplete="new-password" />
      </label>
      <Notice notice={notice} />
      <button className="shop-button solid" type="submit" disabled={saving}>
        {saving ? 'Đang đổi...' : 'Đổi mật khẩu'}
      </button>
    </form>
  )
}

function ProfileDashboard({ onLogout, isBusy, notice }) {
  const { currentUser, setCurrentUser } = useAuth()
  const [orders, setOrders] = useState([])
  const [state, setState] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [openingAdmin, setOpeningAdmin] = useState(false)

  // Mở trang quản trị đã đăng nhập sẵn bằng mã chuyển phiên dùng một lần.
  const openAdmin = async () => {
    setOpeningAdmin(true)
    try {
      const { code } = await jsonRequest('/api/admin/handoff', 'POST', {})
      window.location.assign(`${ADMIN_URL}/#code=${encodeURIComponent(code)}`)
    } catch {
      setOpeningAdmin(false)
    }
  }

  const load = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/api/orders/mine`, { credentials: 'include' })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setOrders(data.orders)
      setState('ready')
    } catch (error) {
      setLoadError(networkMessage(error, 'Không tải được đơn hàng.'))
      setState('error')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const processing = orders.filter((order) => ['pending', 'confirmed', 'shipping'].includes(order.status)).length
  const spent = orders
    .filter((order) => order.status !== 'cancelled')
    .reduce((sum, order) => sum + Number(order.total || 0), 0)
  const ready = state === 'ready'
  const stats = [
    { icon: 'bi-receipt', label: 'Tổng đơn hàng', value: ready ? orders.length : '–' },
    { icon: 'bi-truck', label: 'Đang xử lý', value: ready ? processing : '–' },
    { icon: 'bi-wallet2', label: 'Tổng đã mua', value: ready ? formatPrice(spent) : '–' },
  ]

  return (
    <div className="profile-page">
      <header className="profile-hero">
        <div className="account-avatar">{currentUser.fullName.charAt(0).toUpperCase() || 'U'}</div>
        <div className="profile-hero-text">
          <p className="section-eyebrow">Tài khoản của bạn</p>
          <h1>Xin chào, {currentUser.fullName}!</h1>
          <p>{currentUser.email}</p>
        </div>
        <div className="profile-hero-actions">
          <Link className="shop-button" to="/san-pham"><i className="bi bi-bag" aria-hidden="true" /> Mua sắm</Link>
          <Link className="shop-button" to="/gio-hang"><i className="bi bi-cart3" aria-hidden="true" /> Giỏ hàng</Link>
          {['admin', 'superadmin'].includes(currentUser.role) && ADMIN_URL && (
            <button className="shop-button" type="button" onClick={openAdmin} disabled={openingAdmin}>
              <i className="bi bi-speedometer2" aria-hidden="true" /> {openingAdmin ? 'Đang chuyển...' : 'Quản trị'}
            </button>
          )}
          <button className="shop-button" type="button" onClick={onLogout} disabled={isBusy}>
            <i className="bi bi-box-arrow-right" aria-hidden="true" /> {isBusy ? 'Đang xử lý...' : 'Đăng xuất'}
          </button>
        </div>
      </header>
      <Notice notice={notice} />

      <div className="profile-stats">
        {stats.map((stat) => (
          <div className="profile-stat" key={stat.label}>
            <i className={`bi ${stat.icon}`} aria-hidden="true" />
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>

      <MyOrders orders={orders} setOrders={setOrders} state={state} loadError={loadError} />

      <div className="profile-grid">
        <ProfileForm user={currentUser} onSaved={setCurrentUser} />
        <PasswordForm />
      </div>
    </div>
  )
}

export default ProfileDashboard
