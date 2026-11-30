import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { API_URL } from '../api'
import OrderDetails from '../components/OrderDetails'
import { useConfirm } from '../confirm'
import { useShop } from '../shop/ShopContext'
import { LAST_ORDER_KEY, networkMessage } from '../utils/format'

const readLastOrder = () => {
  try {
    return JSON.parse(localStorage.getItem(LAST_ORDER_KEY) || 'null') || {}
  } catch {
    return {}
  }
}

function OrderLookup() {
  const location = useLocation()
  const { reloadProducts } = useShop()
  const confirm = useConfirm()
  const justPlaced = Boolean(location.state?.justPlaced)
  const [order, setOrder] = useState(location.state?.order || null)
  const [lastOrder] = useState(readLastOrder)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)

  useEffect(() => {
    document.title = 'Tra cứu đơn hàng | Dừa sáp Trà Vinh'
    return () => { document.title = 'Dừa sáp Trà Vinh' }
  }, [])

  const handleLookup = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setIsLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}/api/orders/lookup`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: form.get('code'), phone: form.get('phone') }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setOrder(data.order)
    } catch (lookupError) {
      setOrder(null)
      setError(networkMessage(lookupError, 'Không tìm thấy đơn hàng.'))
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = async () => {
    if (!(await confirm({
      title: 'Hủy đơn hàng',
      message: `Bạn muốn hủy đơn hàng ${order.code}?`,
      confirmText: 'Hủy đơn',
      cancelText: 'Giữ đơn',
      tone: 'danger',
    }))) return
    setIsCancelling(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}/api/orders/${order.code}/cancel`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: order.phone }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setOrder(data.order)
      reloadProducts()
    } catch (cancelError) {
      setError(networkMessage(cancelError, 'Không thể hủy đơn hàng.'))
    } finally {
      setIsCancelling(false)
    }
  }

  return (
    <main className="shop-page">
      <div className="container order-page">
        {justPlaced && order ? (
          <div className="order-success">
            <i className="bi bi-check-circle-fill" aria-hidden="true" />
            <div>
              <h1>Đặt hàng thành công!</h1>
              <p>
                Cảm ơn {order.customerName}. Cửa hàng sẽ gọi số {order.phone} để xác nhận đơn.
                Hãy lưu mã <strong>{order.code}</strong> để tra cứu đơn hàng.
              </p>
            </div>
          </div>
        ) : (
          <div className="shop-page-heading">
            <p className="section-eyebrow">Đơn hàng</p>
            <h1>Tra cứu đơn hàng</h1>
          </div>
        )}

        {!justPlaced && (
          <form className="order-lookup-form" onSubmit={handleLookup}>
            <label className="shop-field">
              <span>Mã đơn hàng</span>
              <input name="code" required maxLength="20" placeholder="DS261130ABCDE" defaultValue={lastOrder.code || ''} style={{ textTransform: 'uppercase' }} />
            </label>
            <label className="shop-field">
              <span>Số điện thoại đặt hàng</span>
              <input name="phone" type="tel" required maxLength="20" placeholder="0901 234 567" defaultValue={lastOrder.phone || ''} />
            </label>
            <button className="shop-button solid" type="submit" disabled={isLoading}>
              {isLoading ? 'Đang tìm...' : 'Tra cứu'}
            </button>
          </form>
        )}

        {error && <p className="shop-alert error" role="alert">{error}</p>}

        {order && (
          <OrderDetails order={order} onCancel={handleCancel} isCancelling={isCancelling} />
        )}

        <p className="shop-lookup-link">
          <Link to="/san-pham"><i className="bi bi-arrow-left" aria-hidden="true" /> Tiếp tục mua sắm</Link>
          {' · '}
          <Link to="/tai-khoan">Đơn hàng trong tài khoản</Link>
        </p>
      </div>
    </main>
  )
}

export default OrderLookup
