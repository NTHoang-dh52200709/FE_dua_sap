import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

const ConfirmContext = createContext(() => Promise.resolve(false))

// Hộp thoại xác nhận nằm giữa trang, thay cho window.confirm của trình duyệt.
// Dùng: const confirm = useConfirm(); if (!(await confirm({ title, message, confirmText, tone: 'danger' }))) return
export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null)
  const cancelRef = useRef(null)

  const confirm = useCallback(
    (options) => new Promise((resolve) => setDialog({ ...options, resolve })),
    [],
  )

  const close = useCallback((result) => {
    setDialog((current) => {
      current?.resolve(result)
      return null
    })
  }, [])

  useEffect(() => {
    if (!dialog) return undefined
    cancelRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') close(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [dialog, close])

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {dialog && (
        <div className="confirm-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && close(false)}>
          <div className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
            <span className={`confirm-icon ${dialog.tone === 'danger' ? 'danger' : ''}`} aria-hidden="true">
              <i className={`bi ${dialog.tone === 'danger' ? 'bi-exclamation-triangle' : 'bi-question-circle'}`} />
            </span>
            <h2 id="confirm-title">{dialog.title || 'Xác nhận'}</h2>
            <p id="confirm-message">{dialog.message}</p>
            <div className="confirm-actions">
              <button ref={cancelRef} type="button" className="confirm-btn" onClick={() => close(false)}>
                {dialog.cancelText || 'Hủy bỏ'}
              </button>
              <button type="button" className={`confirm-btn ${dialog.tone === 'danger' ? 'danger' : 'solid'}`} onClick={() => close(true)}>
                {dialog.confirmText || 'Đồng ý'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useConfirm = () => useContext(ConfirmContext)
