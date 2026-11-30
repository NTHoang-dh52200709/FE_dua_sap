import { useCallback, useEffect, useState } from 'react'
import { api, errorMessage } from '../api'
import { useAuth } from '../auth'
import { useConfirm } from '../confirm'
import { formatDateTime } from '../format'

const ROLE_LABEL = { superadmin: 'Admin tổng', admin: 'Quản trị viên', customer: 'Khách hàng' }
const ROLE_BADGE = { superadmin: 'status-shipping', admin: 'status-completed', customer: '' }

function Accounts() {
  const { user: me } = useAuth()
  const confirm = useConfirm()
  const isSuper = me.role === 'superadmin'
  const [users, setUsers] = useState([])
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [tempPassword, setTempPassword] = useState(null)
  const [copied, setCopied] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (query.trim()) params.set('q', query.trim())
      if (role) params.set('role', role)
      const data = await api(`/api/admin/users?${params}`)
      setUsers(data.users)
      setError('')
    } catch (loadError) {
      setError(errorMessage(loadError))
    }
  }, [query, role])

  useEffect(() => {
    const timer = setTimeout(load, 250)
    return () => clearTimeout(timer)
  }, [load])

  // Chạy một thao tác quản lý trên một tài khoản, có xác nhận và xử lý lỗi chung.
  const run = async (account, dialog, action) => {
    if (!(await confirm(dialog))) return
    setBusyId(account.id)
    setNotice('')
    setTempPassword(null)
    try {
      await action()
      setError('')
    } catch (actionError) {
      setError(errorMessage(actionError))
    } finally {
      setBusyId(null)
    }
  }

  const changeRole = (account, nextRole) => run(
    account,
    nextRole === 'admin'
      ? {
          title: 'Cấp quyền quản trị',
          message: `Cấp quyền quản trị cho ${account.fullName} (${account.email})?\nNgười này xem và sửa được đơn hàng, sản phẩm, nhưng không thể sửa hay xóa admin tổng.`,
          confirmText: 'Cấp quyền',
        }
      : {
          title: 'Thu hồi quyền quản trị',
          message: `Thu hồi quyền quản trị của ${account.fullName} (${account.email})?\nNgười này sẽ bị đăng xuất khỏi mọi thiết bị.`,
          confirmText: 'Thu hồi quyền',
          tone: 'danger',
        },
    async () => {
      const data = await api(`/api/admin/users/${account.id}`, { method: 'PATCH', body: { role: nextRole } })
      setUsers((current) => current.map((item) => (item.id === account.id ? data.user : item)))
      setNotice(nextRole === 'admin' ? `Đã cấp quyền quản trị cho ${account.email}.` : `Đã thu hồi quyền quản trị của ${account.email}.`)
    },
  )

  const resetPassword = (account) => run(
    account,
    {
      title: 'Đặt lại mật khẩu',
      message: `Đặt lại mật khẩu cho ${account.email}?\nHệ thống tạo mật khẩu tạm (chỉ hiện một lần) và đăng xuất người này khỏi mọi thiết bị.`,
      confirmText: 'Đặt lại mật khẩu',
    },
    async () => {
      const data = await api(`/api/admin/users/${account.id}/reset-password`, { method: 'POST', body: {} })
      setCopied(false)
      setTempPassword(data)
    },
  )

  const removeAccount = (account) => run(
    account,
    {
      title: 'Xóa tài khoản',
      message: `Xóa tài khoản ${account.fullName} (${account.email})?\nKhông thể hoàn tác. Đơn hàng cũ vẫn được giữ lại.`,
      confirmText: 'Xóa tài khoản',
      tone: 'danger',
    },
    async () => {
      await api(`/api/admin/users/${account.id}`, { method: 'DELETE' })
      setUsers((current) => current.filter((item) => item.id !== account.id))
      setNotice(`Đã xóa tài khoản ${account.email}.`)
    },
  )

  const copyPassword = async () => {
    try {
      await navigator.clipboard.writeText(tempPassword.temporaryPassword)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section aria-label="Quản lý tài khoản">
      <div className="toolbar">
        <input type="search" placeholder="Tìm theo email, tên, số điện thoại..." value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Tìm tài khoản" />
        <select value={role} onChange={(event) => setRole(event.target.value)} aria-label="Lọc theo quyền">
          <option value="">Tất cả tài khoản</option>
          <option value="superadmin">Admin tổng</option>
          <option value="admin">Quản trị viên</option>
          <option value="customer">Khách hàng</option>
        </select>
        <button className="btn" type="button" onClick={load}><i className="bi bi-arrow-clockwise" aria-hidden="true" /> Làm mới</button>
      </div>
      <p className="note">
        {isSuper
          ? 'Bạn là admin tổng: có thể cấp hoặc thu hồi quyền quản trị, đặt lại mật khẩu và xóa tài khoản. Tài khoản admin tổng không ai sửa hay xóa được.'
          : 'Chỉ admin tổng mới được cấp quyền, đặt lại mật khẩu hoặc xóa tài khoản. Bạn chỉ có thể xem danh sách.'}
      </p>
      {error && <p className="alert error" role="alert">{error}</p>}
      {notice && <p className="alert success" role="status">{notice}</p>}
      {tempPassword && (
        <div className="alert info temp-password" role="status">
          <p>Mật khẩu tạm cho <strong>{tempPassword.email}</strong> (chỉ hiện một lần, hãy gửi cho người dùng và nhắc họ đổi mật khẩu sau khi đăng nhập):</p>
          <p><code>{tempPassword.temporaryPassword}</code>
            <button className="btn" type="button" onClick={copyPassword}>{copied ? 'Đã chép' : 'Sao chép'}</button>
            <button className="btn" type="button" onClick={() => setTempPassword(null)}>Ẩn</button>
          </p>
        </div>
      )}
      {users.length === 0 && !error && <p className="empty">Không có tài khoản phù hợp.</p>}
      {users.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Tài khoản</th><th>Số điện thoại</th><th>Ngày tạo</th><th>Quyền</th><th aria-label="Thao tác" /></tr>
            </thead>
            <tbody>
              {users.map((account) => {
                const isMe = account.id === me.id
                const isTarget = account.role === 'superadmin'
                const busy = busyId === account.id
                return (
                  <tr key={account.id}>
                    <td>
                      <div className="account-cell">
                        <span className="avatar">{account.fullName.charAt(0).toUpperCase()}</span>
                        <span>{account.fullName}{isMe ? ' (bạn)' : ''}<small>{account.email}</small></span>
                      </div>
                    </td>
                    <td>{account.phone || '—'}</td>
                    <td>{formatDateTime(account.createdAt)}</td>
                    <td><span className={`badge ${ROLE_BADGE[account.role]}`}>{ROLE_LABEL[account.role]}</span></td>
                    <td className="row-actions">
                      {isSuper && !isMe && !isTarget && (
                        <>
                          {account.role === 'admin' ? (
                            <button className="btn danger" type="button" disabled={busy} onClick={() => changeRole(account, 'customer')}>Thu hồi quyền</button>
                          ) : (
                            <button className="btn solid" type="button" disabled={busy} onClick={() => changeRole(account, 'admin')}>
                              <i className="bi bi-shield-check" aria-hidden="true" /> Cấp quyền quản trị
                            </button>
                          )}
                          <button className="btn" type="button" disabled={busy} onClick={() => resetPassword(account)} title="Đặt lại mật khẩu">
                            <i className="bi bi-key" aria-hidden="true" />
                          </button>
                          <button className="btn danger" type="button" disabled={busy} onClick={() => removeAccount(account)} title="Xóa tài khoản">
                            <i className="bi bi-trash" aria-hidden="true" />
                          </button>
                        </>
                      )}
                      {isTarget && !isMe && <span className="protected"><i className="bi bi-lock" aria-hidden="true" /> Được bảo vệ</span>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default Accounts
