import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { API_URL } from '../api'
import { useConfirm } from '../confirm'
import { useShop } from '../shop/ShopContext'
import { ORDER_STATUS, formatDateTime, formatPrice, networkMessage } from '../utils/format'
import OrderDetails from './OrderDetails'

// Lịch sử đơn hàng của tài khoản đang đăng nhập.
function MyOrders() {
  const { reloadProducts } = useShop()
  const confirm = useConfirm()
  const [orders, setOrders] = useState([])
  const [state, setState] = useState('loading')
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState('')

  const load = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/api/orders/mine`, { credentials: 'include' })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setOrders(data.orders)
      setState('ready')
    } catch (loadError) {
      setError(networkMessage(loadError, 'Không tải được đơn hàng.'))
      setState('error')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const cancel = async (order) => {
    if (!(await confirm({
      title: 'Hủy đơn hàng',
      message: `Bạn muốn hủy đơn hàng ${order.code}?`,
      confirmText: 'Hủy đơn',
      cancelText: 'Giữ đơn',
      tone: 'danger',
    }))) return
    setCancelling(order.code)
    setError('')
    try {
      const response = await fetch(`${API_URL}/api/orders/${order.code}/cancel`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setOrders((current) => current.map((item) => (item.id === data.order.id ? data.order : item)))
      reloadProducts()
    } catch (cancelError) {
      setError(networkMessage(cancelError, 'Không thể hủy đơn hàng.'))
    } finally {
      setCancelling('')
    }
  }

  return (
    <section className="my-orders" aria-labelledby="my-orders-title">
      <div className="my-orders-heading">
        <div>
          <p className="section-eyebrow">Mua sắm</p>
          <h2 id="my-orders-title">Đơn hàng của tôi</h2>
        </div>
        <Link className="shop-button" to="/san-pham"><i className="bi bi-bag" aria-hidden="true" /> Mua thêm</Link>
      </div>

      {error && <p className="shop-alert error" role="alert">{error}</p>}
      {state === 'loading' && <p role="status">Đang tải đơn hàng...</p>}
      {state === 'ready' && orders.length === 0 && (
        <p className="my-orders-empty">Bạn chưa có đơn hàng nào. <Link to="/san-pham">Khám phá sản phẩm</Link></p>
      )}

      <div className="order-accordion">
        {orders.map((order) => (
          <details key={order.id}>
            <summary>
              <strong>{order.code}</strong>
              <span>{formatDateTime(order.createdAt)}</span>
              <span className={`order-status status-${order.status}`}>{ORDER_STATUS[order.status]?.label}</span>
              <strong>{formatPrice(order.total)}</strong>
            </summary>
            <OrderDetails
              order={order}
              onCancel={() => cancel(order)}
              isCancelling={cancelling === order.code}
            />
          </details>
        ))}
      </div>
    </section>
  )
}

export default MyOrders
