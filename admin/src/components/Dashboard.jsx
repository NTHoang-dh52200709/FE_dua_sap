import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../auth'
import { SITE_URL } from '../config'
import { formatPrice } from '../format'
import Accounts from './Accounts'
import Orders from './Orders'
import Products from './Products'

function Dashboard() {
  const { user, logout } = useAuth()
  const [tab, setTab] = useState('orders')
  const [summary, setSummary] = useState(null)

  const loadSummary = useCallback(async () => {
    try {
      setSummary(await api('/api/admin/summary'))
    } catch {
      setSummary(null)
    }
  }, [])

  useEffect(() => {
    loadSummary()
  }, [loadSummary])

  const stats = summary && [
    { label: 'Tổng đơn', value: summary.totalOrders, icon: 'bi-receipt' },
    { label: 'Chờ xác nhận', value: summary.pendingOrders, icon: 'bi-hourglass-split', attention: summary.pendingOrders > 0 },
    { label: 'Doanh thu đã hoàn thành', value: formatPrice(summary.completedRevenue), icon: 'bi-cash-coin' },
    { label: 'Sản phẩm sắp hết (≤5)', value: summary.lowStock, icon: 'bi-exclamation-triangle', attention: summary.lowStock > 0 },
  ]

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <img src="/logo.svg" alt="" />
          <span><strong>Dừa sáp Trà Vinh</strong><small>Quản trị cửa hàng</small></span>
        </div>
        <div className="topbar-user">
          <span><i className="bi bi-person-circle" aria-hidden="true" /> {user.fullName}</span>
          <a className="btn light" href={`${SITE_URL}/tai-khoan`}>
            <i className="bi bi-shop" aria-hidden="true" /> Giao diện khách hàng
          </a>
          <button className="btn light" type="button" onClick={logout}>
            <i className="bi bi-box-arrow-right" aria-hidden="true" /> Đăng xuất
          </button>
        </div>
      </header>

      <main className="content">
        {stats && (
          <div className="stats">
            {stats.map((stat) => (
              <div key={stat.label} className={`stat${stat.attention ? ' attention' : ''}`}>
                <i className={`bi ${stat.icon}`} aria-hidden="true" />
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        )}

        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'orders'} className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>
            <i className="bi bi-receipt" aria-hidden="true" /> Đơn hàng
          </button>
          <button type="button" role="tab" aria-selected={tab === 'products'} className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>
            <i className="bi bi-box-seam" aria-hidden="true" /> Sản phẩm
          </button>
          <button type="button" role="tab" aria-selected={tab === 'accounts'} className={tab === 'accounts' ? 'active' : ''} onClick={() => setTab('accounts')}>
            <i className="bi bi-people" aria-hidden="true" /> Tài khoản
          </button>
        </div>

        {tab === 'orders' && <Orders onChanged={loadSummary} />}
        {tab === 'products' && <Products onChanged={loadSummary} />}
        {tab === 'accounts' && <Accounts />}
      </main>
    </div>
  )
}

export default Dashboard
