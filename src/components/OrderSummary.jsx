import { useShop } from '../shop/ShopContext'
import { formatPrice } from '../utils/format'

// Tóm tắt tiền của giỏ hàng hiện tại (dùng ở Giỏ hàng và Thanh toán).
function OrderSummary({ showItems = false }) {
  const { lines, subtotal, shippingFee, total } = useShop()

  return (
    <div className="order-summary">
      <h2>Tóm tắt đơn hàng</h2>
      {showItems && (
        <ul className="order-summary-items">
          {lines.map(({ product, quantity }) => (
            <li key={product.id}>
              <img src={product.image} alt="" />
              <span>{product.name}<small>{quantity} × {formatPrice(product.price)}</small></span>
              <strong>{formatPrice(product.price * quantity)}</strong>
            </li>
          ))}
        </ul>
      )}
      <dl>
        <div><dt>Tạm tính</dt><dd>{formatPrice(subtotal)}</dd></div>
        <div><dt>Phí giao hàng</dt><dd>{shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee)}</dd></div>
        <div className="order-summary-total"><dt>Tổng cộng</dt><dd>{formatPrice(total)}</dd></div>
      </dl>
    </div>
  )
}

export default OrderSummary
