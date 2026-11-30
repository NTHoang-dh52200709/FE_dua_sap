import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API_URL } from '../api'
import { useAuth } from '../auth/useAuth'
import OrderSummary from '../components/OrderSummary'
import { useShop } from '../shop/ShopContext'
import { LAST_ORDER_KEY, PAYMENT_LABEL, networkMessage } from '../utils/format'

function Checkout() {
  const navigate = useNavigate()
  const { currentUser } = useAuth()
  const { lines, config, clearCart, reloadProducts } = useShop()
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    document.title = 'Đặt hàng | Dừa sáp Trà Vinh'
    return () => { document.title = 'Dừa sáp Trà Vinh' }
  }, [])

  if (lines.length === 0) {
    return (
      <main className="shop-page">
        <div className="container shop-empty">
          <i className="bi bi-bag" aria-hidden="true" />
          <h1>Chưa có sản phẩm để đặt</h1>
          <p>Hãy thêm sản phẩm vào giỏ trước khi đặt hàng.</p>
          <Link className="btn btn-primary" to="/san-pham">Xem sản phẩm</Link>
        </div>
      </main>
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const customer = {
      fullName: String(form.get('fullName') || '').trim(),
      phone: String(form.get('phone') || '').trim(),
      email: String(form.get('email') || '').trim(),
      address: [form.get('address'), form.get('ward'), form.get('province')]
        .map((part) => String(part || '').trim())
        .filter(Boolean)
        .join(', '),
      note: String(form.get('note') || '').trim(),
    }

    setIsSubmitting(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer,
          paymentMethod,
          items: lines.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Không thể đặt hàng.')

      try {
        localStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ code: data.order.code, phone: data.order.phone }))
      } catch {
        // bỏ qua nếu trình duyệt chặn lưu trữ
      }
      clearCart()
      reloadProducts()
      navigate('/don-hang', { state: { order: data.order, justPlaced: true } })
    } catch (submitError) {
      setError(networkMessage(submitError, 'Không thể đặt hàng.'))
      reloadProducts()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="shop-page">
      <div className="container">
        <nav className="shop-breadcrumb" aria-label="Đường dẫn">
          <Link to="/gio-hang">Giỏ hàng</Link>
          <i className="bi bi-chevron-right" aria-hidden="true" />
          <span aria-current="page">Thông tin đặt hàng</span>
        </nav>
        <div className="shop-page-heading">
          <p className="section-eyebrow">Thanh toán</p>
          <h1>Thông tin giao hàng</h1>
        </div>

        <form className="checkout-grid" onSubmit={handleSubmit}>
          <section className="checkout-form" aria-label="Thông tin người nhận">
            {!currentUser && (
              <p className="checkout-login-hint">
                <i className="bi bi-person-circle" aria-hidden="true" />
                <span>Đã có tài khoản? <Link to="/tai-khoan">Đăng nhập</Link> để lưu lịch sử đơn hàng. Hoặc tiếp tục đặt hàng không cần tài khoản.</span>
              </p>
            )}

            <div className="form-row-2">
              <label className="shop-field">
                <span>Họ và tên người nhận *</span>
                <input name="fullName" required minLength="2" maxLength="100" autoComplete="name" defaultValue={currentUser?.fullName || ''} />
              </label>
              <label className="shop-field">
                <span>Số điện thoại *</span>
                <input name="phone" type="tel" required pattern="^(0|\+84)[\d\s.]{9,13}$" title="Số điện thoại Việt Nam, ví dụ 0901234567" autoComplete="tel" placeholder="0901 234 567" defaultValue={currentUser?.phone || ''} />
              </label>
            </div>
            <label className="shop-field">
              <span>Email (để nhận thông báo đơn hàng) *</span>
              <input name="email" type="email" required maxLength="255" autoComplete="email" defaultValue={currentUser?.email || ''} />
            </label>
            <label className="shop-field">
              <span>Địa chỉ (số nhà, tên đường) *</span>
              <input name="address" required minLength="5" maxLength="250" autoComplete="street-address" placeholder="12 Lê Lợi" defaultValue={currentUser?.addressLine || ''} />
            </label>
            <div className="form-row-2">
              <label className="shop-field">
                <span>Phường / Xã *</span>
                <input name="ward" required maxLength="120" placeholder="Phường 1" defaultValue={currentUser?.ward || ''} />
              </label>
              <label className="shop-field">
                <span>Tỉnh / Thành phố *</span>
                <input name="province" required maxLength="120" autoComplete="address-level1" placeholder="Trà Vinh" defaultValue={currentUser?.province || ''} />
              </label>
            </div>
            <label className="shop-field">
              <span>Ghi chú</span>
              <textarea name="note" rows="3" maxLength="500" placeholder="Giờ nhận hàng, lời nhắn..." />
            </label>

            <fieldset className="payment-options">
              <legend>Phương thức thanh toán</legend>
              {config.paymentMethods.map((method) => (
                <label key={method} className={paymentMethod === method ? 'active' : ''}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                  />
                  <i className={`bi ${method === 'bank' ? 'bi-bank' : 'bi-cash-stack'}`} aria-hidden="true" />
                  <span>
                    {PAYMENT_LABEL[method]}
                    <small>
                      {method === 'bank'
                        ? 'Thông tin chuyển khoản hiển thị sau khi đặt hàng.'
                        : 'Kiểm tra hàng rồi thanh toán cho người giao.'}
                    </small>
                  </span>
                </label>
              ))}
            </fieldset>
          </section>

          <aside className="checkout-summary">
            <OrderSummary showItems />
            {error && <p className="shop-alert error" role="alert">{error}</p>}
            <button className="shop-button solid wide" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Đang đặt hàng...' : 'Xác nhận đặt hàng'}
            </button>
            <p className="checkout-note">Cửa hàng sẽ gọi điện xác nhận trước khi giao.</p>
          </aside>
        </form>
      </div>
    </main>
  )
}

export default Checkout
