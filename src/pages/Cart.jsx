import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useShop } from '../shop/ShopContext'
import { formatPrice } from '../utils/format'
import OrderSummary from '../components/OrderSummary'

function Cart() {
  const { lines, status, setQuantity, removeFromCart, config, subtotal } = useShop()

  useEffect(() => {
    document.title = 'Giỏ hàng | Dừa sáp Trà Vinh'
    return () => { document.title = 'Dừa sáp Trà Vinh' }
  }, [])

  const missingForFreeShip = config.freeShippingFrom > 0 ? config.freeShippingFrom - subtotal : 0

  return (
    <main className="shop-page">
      <div className="container">
        <div className="shop-page-heading">
          <p className="section-eyebrow">Cửa hàng</p>
          <h1>Giỏ hàng</h1>
        </div>

        {status === 'loading' && lines.length === 0 ? (
          <p className="shop-empty" role="status">Đang tải giỏ hàng...</p>
        ) : lines.length === 0 ? (
          <div className="shop-empty">
            <i className="bi bi-bag" aria-hidden="true" />
            <h2>Giỏ hàng đang trống</h2>
            <p>
              {status === 'offline'
                ? 'Chưa kết nối được máy chủ bán hàng. Vui lòng thử lại sau.'
                : 'Chọn vài món đặc sản dừa sáp để mang về nhà nhé.'}
            </p>
            <Link className="btn btn-primary" to="/san-pham">Xem sản phẩm</Link>
          </div>
        ) : (
          <div className="checkout-grid">
            <section className="cart-list" aria-label="Sản phẩm trong giỏ">
              {lines.map(({ product, quantity }) => (
                <article className="cart-line" key={product.id}>
                  <Link to={`/san-pham/${product.slug}`} className="cart-line-image">
                    <img src={product.image} alt="" />
                  </Link>
                  <div className="cart-line-info">
                    <h2><Link to={`/san-pham/${product.slug}`}>{product.name}</Link></h2>
                    <p>{formatPrice(product.price)} / {product.unit}</p>
                    {product.stock < quantity && (
                      <p className="cart-line-warning">Chỉ còn {product.stock} sản phẩm</p>
                    )}
                  </div>
                  <div className="quantity-input small">
                    <button type="button" onClick={() => setQuantity(product.id, quantity - 1)} aria-label={`Giảm số lượng ${product.name}`}>
                      <i className="bi bi-dash" aria-hidden="true" />
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={product.stock}
                      value={quantity}
                      onChange={(event) => setQuantity(product.id, Number(event.target.value) || 1)}
                      aria-label={`Số lượng ${product.name}`}
                    />
                    <button type="button" onClick={() => setQuantity(product.id, quantity + 1)} aria-label={`Tăng số lượng ${product.name}`} disabled={quantity >= product.stock}>
                      <i className="bi bi-plus" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="cart-line-total">{formatPrice(product.price * quantity)}</p>
                  <button className="cart-line-remove" type="button" onClick={() => removeFromCart(product.id)} aria-label={`Xóa ${product.name} khỏi giỏ`}>
                    <i className="bi bi-trash3" aria-hidden="true" />
                  </button>
                </article>
              ))}
              <Link className="shop-back-link" to="/san-pham">
                <i className="bi bi-arrow-left" aria-hidden="true" /> Tiếp tục mua sắm
              </Link>
            </section>

            <aside className="checkout-summary">
              <OrderSummary />
              {missingForFreeShip > 0 && (
                <p className="free-ship-hint">
                  <i className="bi bi-truck" aria-hidden="true" /> Mua thêm {formatPrice(missingForFreeShip)} để được miễn phí giao hàng.
                </p>
              )}
              <Link className="shop-button solid wide" to="/thanh-toan">
                Tiến hành đặt hàng <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}

export default Cart
