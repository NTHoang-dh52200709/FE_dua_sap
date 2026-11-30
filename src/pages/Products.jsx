import { useState } from 'react'
import { Link } from 'react-router-dom'
import { storyCopy } from '../data/editorialData'
import SectionTitle from '../components/SectionTitle'
import DetailCta from '../components/DetailCta'
import PageHero from '../components/PageHero'
import ProductCard from '../components/ProductCard'
import { useShop } from '../shop/ShopContext'
import { formatPrice } from '../utils/format'

function Products() {
  const { products, status, config, itemCount } = useShop()
  const [category, setCategory] = useState('Tất cả')
  const categories = ['Tất cả', ...new Set(products.map((product) => product.category).filter(Boolean))]
  const visibleProducts = category === 'Tất cả'
    ? products
    : products.filter((product) => product.category === category)

  const promises = [
    {
      icon: 'bi-geo-alt',
      title: 'NGUỒN GỐC CẦU KÈ',
      text: 'Sản phẩm từ vùng trồng dừa sáp Trà Vinh, gắn với chỉ dẫn địa lý được bảo hộ.',
    },
    {
      icon: 'bi-truck',
      title: 'GIAO HÀNG TẬN NƠI',
      text: config.freeShippingFrom > 0
        ? `Phí giao ${formatPrice(config.shippingFee)}, miễn phí cho đơn từ ${formatPrice(config.freeShippingFrom)}.`
        : `Phí giao hàng đồng giá ${formatPrice(config.shippingFee)}.`,
    },
    {
      icon: 'bi-wallet2',
      title: 'THANH TOÁN LINH HOẠT',
      text: config.paymentMethods.includes('bank')
        ? 'Trả tiền khi nhận hàng hoặc chuyển khoản ngân hàng.'
        : 'Kiểm tra hàng và thanh toán khi nhận (COD).',
    },
    {
      icon: 'bi-search',
      title: 'THEO DÕI ĐƠN HÀNG',
      text: 'Tra cứu trạng thái đơn bằng mã đơn và số điện thoại bất cứ lúc nào.',
    },
  ]

  return (
    <main>
      <PageHero
        eyebrow="07 · Sản phẩm & Cửa hàng"
        title="TỪ TRÁI DỪA ĐẾN HỆ SINH THÁI SẢN PHẨM"
        description="Tìm hiểu và đặt mua đặc sản dừa sáp Trà Vinh, từ trái tươi đến bánh, kẹo và hộp quà, giao tận nơi."
        image="/images/duasaptuoi.jpg"
      />

      <section className="detail-body shop-section" id="cua-hang">
        <div className="container">
          <div className="shop-heading">
            <SectionTitle
              eyebrow="Cửa hàng"
              title="Mang vị dừa sáp về nhà"
              description={storyCopy.products}
            />
            <Link className="shop-cart-summary" to="/gio-hang">
              <i className="bi bi-bag" aria-hidden="true" />
              <span>Giỏ hàng<strong>{itemCount} sản phẩm</strong></span>
            </Link>
          </div>

          {status === 'offline' && (
            <div className="shop-alert" role="status">
              <i className="bi bi-wifi-off" aria-hidden="true" />
              Chưa kết nối được máy chủ bán hàng nên tạm thời chưa hiển thị giá. Bạn vẫn có thể xem thông tin sản phẩm.
            </div>
          )}

          <div className="shop-filters" role="group" aria-label="Lọc theo nhóm sản phẩm">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={item === category ? 'active' : ''}
                aria-pressed={item === category}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="detail-products" aria-busy={status === 'loading'}>
            {visibleProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="detail-band">
        <div className="container">
          <SectionTitle
            eyebrow="Mua sắm an tâm"
            title="Nhiều hình thức, một nguồn gốc"
          />
          <div className="detail-feature-list shop-promises">
            {promises.map((item) => (
              <article className="detail-feature" key={item.title}>
                <i className={`bi ${item.icon}`} aria-hidden="true" />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="shop-lookup-link">
            Đã đặt hàng? <Link to="/don-hang">Tra cứu đơn hàng <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </p>
        </div>
      </section>

      <DetailCta
        title="Một tên gọi gắn với một vùng đất"
        description="Giá trị sản phẩm được nâng đỡ bởi nguồn gốc và câu chuyện phía sau nó."
        nextPath="/chi-dan-dia-ly"
        nextLabel="Tìm hiểu chỉ dẫn địa lý"
      />
    </main>
  )
}

export default Products
