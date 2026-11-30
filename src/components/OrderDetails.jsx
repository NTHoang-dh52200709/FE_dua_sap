import { ORDER_STATUS, PAYMENT_LABEL, formatDateTime, formatPrice } from '../utils/format'

const STEPS = ['pending', 'confirmed', 'shipping', 'completed']

function OrderDetails({ order, onCancel, isCancelling = false, children }) {
  const status = ORDER_STATUS[order.status] || ORDER_STATUS.pending
  const stepIndex = STEPS.indexOf(order.status)

  return (
    <article className="order-card">
      <header className="order-card-header">
        <div>
          <p className="section-eyebrow">Mã đơn hàng</p>
          <h2>{order.code}</h2>
          <p className="order-card-date">Đặt lúc {formatDateTime(order.createdAt)}</p>
        </div>
        <span className={`order-status status-${order.status}`}>
          <i className={`bi ${status.icon}`} aria-hidden="true" /> {status.label}
        </span>
      </header>

      {order.status !== 'cancelled' && (
        <ol className="order-progress" aria-label="Tiến trình đơn hàng">
          {STEPS.map((step, index) => (
            <li key={step} className={index <= stepIndex ? 'done' : ''}>
              <span>{ORDER_STATUS[step].label}</span>
            </li>
          ))}
        </ol>
      )}

      {order.bank && order.status === 'pending' && (
        <div className="order-bank">
          <h3><i className="bi bi-bank" aria-hidden="true" /> Thông tin chuyển khoản</h3>
          <dl>
            <div><dt>Ngân hàng</dt><dd>{order.bank.bankName}</dd></div>
            <div><dt>Số tài khoản</dt><dd>{order.bank.accountNumber}</dd></div>
            <div><dt>Chủ tài khoản</dt><dd>{order.bank.accountName}</dd></div>
            <div><dt>Số tiền</dt><dd>{formatPrice(order.total)}</dd></div>
            <div><dt>Nội dung</dt><dd><strong>{order.code}</strong></dd></div>
          </dl>
        </div>
      )}

      <ul className="order-items">
        {order.items.map((item, index) => (
          <li key={`${item.productId}-${index}`}>
            {item.image && <img src={item.image} alt="" />}
            <span>{item.name}<small>{item.quantity} × {formatPrice(item.unitPrice)} / {item.unit}</small></span>
            <strong>{formatPrice(item.lineTotal)}</strong>
          </li>
        ))}
      </ul>

      <div className="order-card-grid">
        <dl className="order-meta">
          <div><dt>Người nhận</dt><dd>{order.customerName} · {order.phone}</dd></div>
          <div><dt>Địa chỉ</dt><dd>{order.address}</dd></div>
          {order.note && <div><dt>Ghi chú</dt><dd>{order.note}</dd></div>}
          <div><dt>Thanh toán</dt><dd>{PAYMENT_LABEL[order.paymentMethod]}</dd></div>
        </dl>
        <dl className="order-totals">
          <div><dt>Tạm tính</dt><dd>{formatPrice(order.subtotal)}</dd></div>
          <div><dt>Phí giao hàng</dt><dd>{order.shippingFee === 0 ? 'Miễn phí' : formatPrice(order.shippingFee)}</dd></div>
          <div className="order-summary-total"><dt>Tổng cộng</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
      </div>

      {(onCancel && order.status === 'pending') || children ? (
        <footer className="order-card-footer">
          {children}
          {onCancel && order.status === 'pending' && (
            <button className="shop-button danger" type="button" onClick={onCancel} disabled={isCancelling}>
              {isCancelling ? 'Đang hủy...' : 'Hủy đơn hàng'}
            </button>
          )}
        </footer>
      ) : null}
    </article>
  )
}

export default OrderDetails
