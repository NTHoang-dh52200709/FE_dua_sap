const priceFormatter = new Intl.NumberFormat('vi-VN')

export const formatPrice = (value) => (
  typeof value === 'number' ? `${priceFormatter.format(value)}đ` : 'Liên hệ'
)

export const formatDateTime = (value) => {
  if (!value) return ''
  return new Date(value).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export const ORDER_STATUS = {
  pending: { label: 'Chờ xác nhận', icon: 'bi-hourglass-split' },
  confirmed: { label: 'Đã xác nhận', icon: 'bi-check2-circle' },
  shipping: { label: 'Đang giao', icon: 'bi-truck' },
  completed: { label: 'Hoàn thành', icon: 'bi-bag-check' },
  cancelled: { label: 'Đã hủy', icon: 'bi-x-circle' },
}

export const PAYMENT_LABEL = {
  cod: 'Thanh toán khi nhận hàng (COD)',
  bank: 'Chuyển khoản ngân hàng',
}

export const networkMessage = (error, fallback = 'Không thể hoàn tất yêu cầu.') => (
  error?.message === 'Failed to fetch'
    ? 'Chưa thể kết nối máy chủ. Vui lòng kiểm tra backend và thử lại.'
    : error?.message || fallback
)

export const LAST_ORDER_KEY = 'dua_sap_last_order'
