import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { API_URL } from '../api'
import productsData from '../data/productsData'
import { ShopContext } from './ShopContext'

const CART_KEY = 'dua_sap_cart'
const MAX_QUANTITY = 99

// Khi chưa kết nối được backend vẫn hiển thị sản phẩm để giới thiệu, nhưng không bán.
const fallbackProducts = productsData.map((product) => ({
  ...product,
  id: null,
  price: null,
  unit: '',
  stock: 0,
}))

const readCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]')
    return Array.isArray(saved)
      ? saved.filter((line) => Number.isInteger(line?.productId) && Number.isInteger(line?.quantity) && line.quantity > 0)
      : []
  } catch {
    return []
  }
}

function ShopProvider({ children }) {
  const [products, setProducts] = useState(fallbackProducts)
  const [status, setStatus] = useState('loading')
  const [config, setConfig] = useState({ shippingFee: 30000, freeShippingFrom: 500000, paymentMethods: ['cod'], bank: null })
  const [cart, setCart] = useState(readCart)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  const loadProducts = useCallback(async () => {
    try {
      const [productsResponse, configResponse] = await Promise.all([
        fetch(`${API_URL}/api/products`, { credentials: 'include' }),
        fetch(`${API_URL}/api/shop/config`, { credentials: 'include' }),
      ])
      if (!productsResponse.ok || !configResponse.ok) throw new Error('API error')
      const [{ products: list }, shopConfig] = await Promise.all([productsResponse.json(), configResponse.json()])
      // Giữ số thứ tự hiển thị (01, 02...) giống phần giới thiệu.
      setProducts(list.map((product, index) => ({ ...product, index: String(index + 1).padStart(2, '0') })))
      setConfig(shopConfig)
      setStatus('ready')
    } catch {
      setStatus((current) => (current === 'ready' ? current : 'offline'))
    }
  }, [])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // Trình duyệt chặn lưu trữ: giỏ hàng vẫn dùng được trong phiên hiện tại.
    }
  }, [cart])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const productById = useMemo(
    () => new Map(products.filter((product) => product.id).map((product) => [product.id, product])),
    [products],
  )

  const lines = useMemo(() => cart
    .map((line) => ({ ...line, product: productById.get(line.productId) }))
    .filter((line) => line.product), [cart, productById])

  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  const shippingFee = subtotal === 0 || (config.freeShippingFrom > 0 && subtotal >= config.freeShippingFrom)
    ? 0
    : config.shippingFee
  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0)

  const showToast = useCallback((message, type = 'success') => {
    clearTimeout(toastTimer.current)
    setToast({ message, type })
    toastTimer.current = setTimeout(() => setToast(null), 3200)
  }, [])

  const addToCart = useCallback((product, quantity = 1) => {
    if (!product?.id || typeof product.price !== 'number') return false
    const inCart = cart.find((line) => line.productId === product.id)?.quantity || 0
    const limit = Math.min(product.stock, MAX_QUANTITY)
    const nextQuantity = Math.min(inCart + quantity, limit)
    if (nextQuantity <= inCart) {
      showToast(product.stock === 0 ? `${product.name} đã hết hàng.` : `Bạn đã chọn tối đa số lượng còn lại của ${product.name}.`, 'error')
      return false
    }
    setCart((current) => (
      current.some((line) => line.productId === product.id)
        ? current.map((line) => (line.productId === product.id ? { ...line, quantity: nextQuantity } : line))
        : [...current, { productId: product.id, quantity: nextQuantity }]
    ))
    showToast(`Đã thêm ${nextQuantity - inCart} × ${product.name} vào giỏ.`)
    return true
  }, [cart, showToast])

  const setQuantity = useCallback((productId, quantity) => {
    const product = productById.get(productId)
    const limit = Math.min(product?.stock ?? MAX_QUANTITY, MAX_QUANTITY)
    const next = Math.max(0, Math.min(Math.floor(quantity) || 0, limit))
    setCart((current) => (
      next === 0
        ? current.filter((line) => line.productId !== productId)
        : current.map((line) => (line.productId === productId ? { ...line, quantity: next } : line))
    ))
  }, [productById])

  const removeFromCart = useCallback((productId) => {
    setCart((current) => current.filter((line) => line.productId !== productId))
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const value = {
    products,
    status,
    config,
    reloadProducts: loadProducts,
    cart,
    lines,
    itemCount,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    addToCart,
    setQuantity,
    removeFromCart,
    clearCart,
    showToast,
  }

  return (
    <ShopContext.Provider value={value}>
      {children}
      {toast && (
        <div className={`shop-toast ${toast.type}`} role="status" aria-live="polite">
          <i className={`bi ${toast.type === 'success' ? 'bi-bag-check-fill' : 'bi-exclamation-circle-fill'}`} aria-hidden="true" />
          <span>{toast.message}</span>
          {toast.type === 'success' && <Link to="/gio-hang" onClick={() => setToast(null)}>Xem giỏ</Link>}
        </div>
      )}
    </ShopContext.Provider>
  )
}

export default ShopProvider
