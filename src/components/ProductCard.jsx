import { Link } from 'react-router-dom'
import { useShop } from '../shop/ShopContext'
import { formatPrice } from '../utils/format'

function ProductCard({ product }) {
  const { addToCart } = useShop()
  const detailPath = `/san-pham/${product.slug}`
  const canBuy = Boolean(product.id) && typeof product.price === 'number'
  const soldOut = canBuy && product.stock <= 0

  return (
    <article className={`product-card${soldOut ? ' is-sold-out' : ''}`}>
      <Link
        className="product-card-image"
        to={detailPath}
        aria-label={`Xem chi tiết ${product.name}`}
        style={{ backgroundImage: `url(${product.image})` }}
      >
        {product.badge && <span className="product-badge">{product.badge}</span>}
        {soldOut && <span className="product-soldout">Hết hàng</span>}
      </Link>
      <div className="product-card-body">
        <p className="product-index">{product.index}{product.category ? ` · ${product.category}` : ''}</p>
        <h3><Link to={detailPath}>{product.name}</Link></h3>
        <p>{product.shortDescription}</p>

        <div className="product-card-footer">
          {canBuy ? (
            <>
              <p className="product-price">
                <strong>{formatPrice(product.price)}</strong>
                <span>/ {product.unit}</span>
              </p>
              <div className="product-card-actions">
                <button
                  className="product-buy-button"
                  type="button"
                  onClick={() => addToCart(product)}
                  disabled={soldOut}
                >
                  <i className="bi bi-bag-plus" aria-hidden="true" />
                  {soldOut ? 'Hết hàng' : 'Thêm vào giỏ'}
                </button>
                <Link className="product-card-button" to={detailPath}>
                  Chi tiết <i className="bi bi-arrow-up-right" aria-hidden="true" />
                </Link>
              </div>
            </>
          ) : (
            <Link className="product-card-button" to={detailPath}>
              Khám phá <i className="bi bi-arrow-up-right" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}

export default ProductCard
