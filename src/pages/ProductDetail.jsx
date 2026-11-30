import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import ShopPolicies from '../components/ShopPolicies'
import { useShop } from '../shop/ShopContext'
import { formatPrice } from '../utils/format'

function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { products, status, config, addToCart, cart } = useShop()
  // Số lượng chọn được gắn với từng sản phẩm, tự về 1 khi chuyển sang sản phẩm khác.
  const [picked, setPicked] = useState({ slug, value: 1 })
  const quantity = picked.slug === slug ? picked.value : 1
  const setQuantity = (next) => setPicked({ slug, value: typeof next === 'function' ? next(quantity) : next })
  const product = products.find((item) => item.slug === slug)

  useEffect(() => {
    if (!product) return undefined
    document.title = `${product.name} | Dừa sáp Trà Vinh`
    return () => { document.title = 'Dừa sáp Trà Vinh' }
  }, [product])

  if (!product) {
    return (
      <main className="shop-page">
        <div className="container shop-empty">
          {status === 'loading' ? (
            <p role="status">Đang tải sản phẩm...</p>
          ) : (
            <>
              <i className="bi bi-search" aria-hidden="true" />
              <h1>Không tìm thấy sản phẩm</h1>
              <p>Sản phẩm có thể đã ngừng bán hoặc đường dẫn chưa đúng.</p>
              <Link className="btn btn-primary" to="/san-pham">Xem tất cả sản phẩm</Link>
            </>
          )}
        </div>
      </main>
    )
  }

  const canBuy = Boolean(product.id) && typeof product.price === 'number'
  const inCart = cart.find((line) => line.productId === product.id)?.quantity || 0
  const maxQuantity = Math.max(0, Math.min(product.stock, 99) - inCart)
  const soldOut = canBuy && product.stock <= 0
  const related = products.filter((item) => item.slug !== product.slug).slice(0, 3)

  const handleAdd = (goToCart) => {
    const added = addToCart(product, quantity)
    if (added && goToCart) navigate('/gio-hang')
  }

  return (
    <main className="shop-page">
      <div className="container">
        <nav className="shop-breadcrumb" aria-label="Đường dẫn">
          <Link to="/">Trang chủ</Link>
          <i className="bi bi-chevron-right" aria-hidden="true" />
          <Link to="/san-pham">Sản phẩm</Link>
          <i className="bi bi-chevron-right" aria-hidden="true" />
          <span aria-current="page">{product.name}</span>
        </nav>

        <section className="product-detail" aria-labelledby="product-detail-title">
          <div className="product-detail-image">
            <img src={product.image} alt={product.name} />
            {product.badge && <span className="product-badge">{product.badge}</span>}
          </div>

          <div className="product-detail-info">
            <p className="section-eyebrow">{product.category}</p>
            <h1 id="product-detail-title">{product.name}</h1>

            {canBuy ? (
              <>
                <p className="product-detail-price">
                  <strong>{formatPrice(product.price)}</strong>
                  <span>/ {product.unit}</span>
                </p>
                <p className={`product-stock${soldOut ? ' out' : product.stock <= 5 ? ' low' : ''}`}>
                  <i className={`bi ${soldOut ? 'bi-x-circle' : 'bi-check-circle'}`} aria-hidden="true" />
                  {soldOut ? 'Tạm hết hàng' : product.stock <= 5 ? `Chỉ còn ${product.stock} sản phẩm` : 'Còn hàng'}
                </p>
              </>
            ) : (
              <p className="shop-alert">Giá đang được cập nhật. Vui lòng quay lại sau.</p>
            )}

            <p className="product-detail-lead">{product.shortDescription}</p>
            {product.description && product.description !== product.shortDescription && (
              <p className="product-detail-text">{product.description}</p>
            )}

            {canBuy && !soldOut && (
              <div className="product-buy-box">
                <div className="quantity-input" aria-label="Số lượng">
                  <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Giảm số lượng" disabled={quantity <= 1}>
                    <i className="bi bi-dash" aria-hidden="true" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={Math.max(1, maxQuantity)}
                    value={quantity}
                    onChange={(event) => setQuantity(Math.max(1, Math.min(Number(event.target.value) || 1, Math.max(1, maxQuantity))))}
                    aria-label="Số lượng"
                  />
                  <button type="button" onClick={() => setQuantity((q) => Math.min(Math.max(1, maxQuantity), q + 1))} aria-label="Tăng số lượng" disabled={quantity >= maxQuantity}>
                    <i className="bi bi-plus" aria-hidden="true" />
                  </button>
                </div>
                <button className="shop-button" type="button" onClick={() => handleAdd(false)} disabled={maxQuantity === 0}>
                  <i className="bi bi-bag-plus" aria-hidden="true" /> Thêm vào giỏ
                </button>
                <button className="shop-button solid" type="button" onClick={() => handleAdd(true)} disabled={maxQuantity === 0}>
                  Mua ngay
                </button>
                {inCart > 0 && <p className="product-in-cart">Đã có {inCart} trong <Link to="/gio-hang">giỏ hàng</Link>.</p>}
              </div>
            )}

            <ul className="product-detail-perks">
              <li><i className="bi bi-patch-check" aria-hidden="true" /> Dừa sáp Trà Vinh · chỉ dẫn địa lý được bảo hộ</li>
              <li>
                <i className="bi bi-truck" aria-hidden="true" />
                {config.freeShippingFrom > 0
                  ? `Miễn phí giao hàng cho đơn từ ${formatPrice(config.freeShippingFrom)}`
                  : `Phí giao hàng ${formatPrice(config.shippingFee)}`}
              </li>
              <li><i className="bi bi-cash-coin" aria-hidden="true" /> Kiểm tra hàng, thanh toán khi nhận</li>
            </ul>
          </div>
        </section>

        <ShopPolicies />

        {related.length > 0 && (
          <section className="product-related" aria-labelledby="related-title">
            <p className="section-eyebrow">Gợi ý thêm</p>
            <h2 id="related-title">Có thể bạn cũng thích</h2>
            <div className="detail-products">
              {related.map((item) => <ProductCard key={item.slug} product={item} />)}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

export default ProductDetail
