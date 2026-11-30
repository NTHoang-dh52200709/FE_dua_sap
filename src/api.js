const localApiUrl = `${window.location.protocol}//${window.location.hostname}:3000`

// Trang quản trị (host riêng). Khi phát triển mặc định là cổng 5174; khi build thật đặt VITE_ADMIN_URL.
export const ADMIN_URL = (import.meta.env.VITE_ADMIN_URL || (import.meta.env.DEV ? `${window.location.protocol}//${window.location.hostname}:5174` : '')).replace(/\/$/, '')

export const API_URL = (import.meta.env.VITE_API_URL || localApiUrl).replace(/\/$/, '')
