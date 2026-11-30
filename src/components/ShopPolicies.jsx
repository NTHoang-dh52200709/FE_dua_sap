import { useShop } from '../shop/ShopContext'
import { formatPrice } from '../utils/format'

// Thông tin mẫu: thay số điện thoại, Zalo và chính sách bằng thông tin thật của cửa hàng.
export const CONTACT = {
  phone: '0909 123 456',
  phoneHref: 'tel:0909123456',
  zalo: '0909 123 456',
  zaloHref: 'https://zalo.me/0909123456',
  hours: '7:00 – 21:00 hằng ngày',
}

function ShopPolicies() {
  const { config } = useShop()
  const shipping = config.freeShippingFrom > 0
    ? `Phí giao hàng ${formatPrice(config.shippingFee)}, miễn phí cho đơn từ ${formatPrice(config.freeShippingFrom)}.`
    : `Phí giao hàng ${formatPrice(config.shippingFee)}.`

  const items = [
    {
      icon: 'bi-truck',
      title: 'Giao hàng',
      body: `${shipping} Đơn nội tỉnh Trà Vinh giao trong 1–2 ngày, các tỉnh khác 2–4 ngày làm việc. Hàng tươi được đóng gói chống va đập và giữ mát khi cần.`,
    },
    {
      icon: 'bi-thermometer-snow',
      title: 'Bảo quản',
      body: 'Dừa sáp tươi nên để nơi thoáng mát, dùng trong 5–7 ngày; sau khi bổ nên bảo quản ngăn mát và dùng trong 2 ngày. Sản phẩm chế biến xem hạn sử dụng trên bao bì, tránh ánh nắng trực tiếp.',
    },
    {
      icon: 'bi-arrow-repeat',
      title: 'Đổi trả',
      body: 'Đổi hoặc hoàn tiền nếu sản phẩm hư hỏng, dập nát hoặc sai mẫu. Vui lòng chụp ảnh và liên hệ trong vòng 24 giờ kể từ khi nhận hàng.',
    },
  ]

  return (
    <section className="shop-policies" aria-labelledby="policies-title">
      <h2 id="policies-title">Giao hàng, bảo quản và đổi trả</h2>
      <div className="shop-policy-list">
        {items.map((item) => (
          <details key={item.title} className="shop-policy">
            <summary>
              <i className={`bi ${item.icon}`} aria-hidden="true" /> {item.title}
              <i className="bi bi-chevron-down" aria-hidden="true" />
            </summary>
            <p>{item.body}</p>
          </details>
        ))}
      </div>
      <p className="shop-policy-contact">
        Cần tư vấn? Gọi <a href={CONTACT.phoneHref}>{CONTACT.phone}</a> hoặc nhắn{' '}
        <a href={CONTACT.zaloHref} target="_blank" rel="noreferrer">Zalo {CONTACT.zalo}</a> ({CONTACT.hours}).
      </p>
    </section>
  )
}

export default ShopPolicies
