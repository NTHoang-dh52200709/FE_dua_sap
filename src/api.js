const localApiUrl = `${window.location.protocol}//${window.location.hostname}:3000`

// Trang quản trị (host riêng). Khi phát triển mặc định là cổng 5174; khi build thật đặt VITE_ADMIN_URL.
export const ADMIN_URL = (import.meta.env.VITE_ADMIN_URL || (import.meta.env.DEV ? `${window.location.protocol}//${window.location.hostname}:5174` : '')).replace(/\/$/, '')

// Phát triển: mặc định gọi backend ở cổng 3000. Khi build để chạy thật mà không đặt VITE_API_URL thì gọi /api cùng tên miền
// (Vercel chuyển tiếp về backend, nhờ đó cookie đăng nhập hoạt động trên mọi trình duyệt).
export const API_URL = (import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? localApiUrl : '')).replace(/\/$/, '')
