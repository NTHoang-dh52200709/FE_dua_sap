import { API_URL } from './config'

// Token đăng nhập lưu trong sessionStorage: đóng tab là phải đăng nhập lại.
const TOKEN_KEY = 'dua_sap_admin_token'

export const getToken = () => {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export const setToken = (token) => {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token)
    else sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    // trình duyệt chặn lưu trữ: phiên chỉ sống trong bộ nhớ trang
  }
}

let unauthorizedHandler = () => {}
export const onUnauthorized = (handler) => {
  unauthorizedHandler = handler
}

export const errorMessage = (error, fallback = 'Có lỗi xảy ra.') => (
  error?.message === 'Failed to fetch'
    ? 'Không kết nối được máy chủ. Kiểm tra backend và cấu hình địa chỉ API.'
    : error?.message || fallback
)

export async function api(path, { method = 'GET', body, credentials } = {}) {
  const token = getToken()
  const response = await fetch(`${API_URL}${path}`, {
    method,
    credentials,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    // Token hết hạn hoặc bị thu hồi: quay về trang đăng nhập của website.
    if (response.status === 401 && token) {
      unauthorizedHandler()
    }
    throw new Error(data.message || 'Có lỗi xảy ra.')
  }
  return data
}
