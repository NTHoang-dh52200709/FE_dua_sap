import { useCallback, useEffect, useState } from 'react'
import { api, errorMessage } from '../api'
import { imageUrl } from '../config'
import { useConfirm } from '../confirm'
import { NEXT_STATUSES, ORDER_STATUS, PAYMENT_LABEL, formatDateTime, formatPrice } from '../format'

function OrderDetail({ order, busy, onStatus }) {
  return (
    <div className="order-detail">
      <ul className="order-items">
        {order.items.map((item, index) => (
          <li key={`${item.productId}-${index}`}>
            {item.image && <img src={imageUrl(item.image)} alt="" />}
            <span>{item.name}<small>{item.quantity} × {formatPrice(item.unitPrice)} / {item.unit}</small></span>
            <strong>{formatPrice(item.lineTotal)}</strong>
          </li>
        ))}
      </ul>
      <div className="order-grid">
        <dl>
          <div><dt>Người nhận</dt><dd>{order.customerName}</dd></div>
          <div><dt>Điện thoại</dt><dd><a href={`tel:${order.phone}`}>{order.phone}</a></dd></div>
          {order.email && <div><dt>Email</dt><dd>{order.email}</dd></div>}
          <div><dt>Địa chỉ</dt><dd>{order.address}</dd></div>
          {order.note && <div><dt>Ghi chú</dt><dd>{order.note}</dd></div>}
          <div><dt>Thanh toán</dt><dd>{PAYMENT_LABEL[order.paymentMethod]}</dd></div>
        </dl>
        <dl>
          <div><dt>Tạm tính</dt><dd>{formatPrice(order.subtotal)}</dd></div>
          <div><dt>Phí giao hàng</dt><dd>{order.shippingFee === 0 ? 'Miễn phí' : formatPrice(order.shippingFee)}</dd></div>
          <div className="total"><dt>Tổng cộng</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
      </div>
      {NEXT_STATUSES[order.status].length > 0 && (
        <div className="actions">
          {NEXT_STATUSES[order.status].map((next) => (
            <button
              key={next}
              type="button"
              className={`btn${next === 'cancelled' ? ' danger' : ' solid'}`}
              disabled={busy}
              onClick={() => onStatus(order, next)}
            >
              {next === 'cancelled' ? 'Hủy đơn' : `Chuyển sang: ${ORDER_STATUS[next]}`}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Orders({ onChanged }) {
  const confirm = useConfirm()
  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (status) params.set('status', status)
      if (query.trim()) params.set('q', query.trim())
      const data = await api(`/api/admin/orders?${params}`)
      setOrders(data.orders)
      setError('')
    } catch (loadError) {
      setError(errorMessage(loadError))
    }
  }, [status, query])

  useEffect(() => {
    const timer = setTimeout(load, 250)
    return () => clearTimeout(timer)
  }, [load])

  const updateStatus = async (order, nextStatus) => {
    if (nextStatus === 'cancelled' && !(await confirm({
      title: 'Hủy đơn hàng',
      message: `Hủy đơn ${order.code}?
Tồn kho sẽ được hoàn lại và khách nhận email thông báo.`,
      confirmText: 'Hủy đơn',
      cancelText: 'Giữ đơn',
      tone: 'danger',
    }))) return
    setBusyId(order.id)
    try {
      const data = await api(`/api/admin/orders/${order.id}`, { method: 'PATCH', body: { status: nextStatus } })
      setOrders((current) => current.map((item) => (item.id === order.id ? data.order : item)))
      setError('')
      onChanged()
    } catch (updateError) {
      setError(errorMessage(updateError))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section aria-label="Quản lý đơn hàng">
      <div className="toolbar">
        <input type="search" placeholder="Tìm mã đơn, SĐT, tên khách..." value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Tìm đơn hàng" />
        <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Lọc trạng thái">
          <option value="">Tất cả trạng thái</option>
          {Object.entries(ORDER_STATUS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <button className="btn" type="button" onClick={load}><i className="bi bi-arrow-clockwise" aria-hidden="true" /> Làm mới</button>
      </div>
      {error && <p className="alert error" role="alert">{error}</p>}
      {orders.length === 0 && !error && <p className="empty">Chưa có đơn hàng phù hợp.</p>}
      <div className="accordion">
        {orders.map((order) => (
          <details key={order.id}>
            <summary>
              <strong>{order.code}</strong>
              <span>{formatDateTime(order.createdAt)}</span>
              <span>{order.customerName} · {order.phone}</span>
              <span className={`badge status-${order.status}`}>{ORDER_STATUS[order.status]}</span>
              <strong>{formatPrice(order.total)}</strong>
            </summary>
            <OrderDetail order={order} busy={busyId === order.id} onStatus={updateStatus} />
          </details>
        ))}
      </div>
    </section>
  )
}

export default Orders
