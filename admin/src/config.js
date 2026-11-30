// Cấu hình đọc từ biến môi trường lúc build (xem .env.example).
const clean = (value) => (value || '').trim().replace(/\/$/, '')

// Khi phát triển, mặc định trỏ về backend chạy trên máy. Khi build thật phải đặt VITE_API_URL.
export const API_URL = clean(import.meta.env.VITE_API_URL) || (import.meta.env.DEV ? 'http://localhost:3000' : '')
export const SITE_URL = clean(import.meta.env.VITE_SITE_URL) || (import.meta.env.DEV ? 'http://localhost:5173' : '')

export const isConfigured = Boolean(API_URL && SITE_URL)

// Không có màn hình đăng nhập riêng: mọi tài khoản đăng nhập ở website, quản trị viên được chuyển sang đây.
export const loginUrl = `${SITE_URL}/tai-khoan`

// Ảnh sản phẩm lưu dạng "/images/..." nên cần ghép với địa chỉ website bán hàng.
export const imageUrl = (path) => {
  if (!path) return ''
  return /^https?:\/\//.test(path) ? path : `${SITE_URL}${path}`
}
