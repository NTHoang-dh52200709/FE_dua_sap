import { useCallback, useEffect, useState } from 'react'
import { api, errorMessage } from '../api'
import { imageUrl } from '../config'
import { formatPrice } from '../format'

const emptyProduct = {
  slug: '', name: '', category: '', badge: '', shortDescription: '', description: '',
  image: '/images/', price: 0, unit: '', stock: 0, sortOrder: 0, featured: false, isActive: true,
}

function ProductForm({ product, onSaved, onCancel }) {
  const [values, setValues] = useState({ ...emptyProduct, ...product })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const isNew = !product?.id

  const set = (key) => (event) => {
    const { type, checked, value } = event.target
    setValues((current) => ({ ...current, [key]: type === 'checkbox' ? checked : value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    const { id: _id, ...rest } = values
    const payload = { ...rest, price: Number(values.price), stock: Number(values.stock), sortOrder: Number(values.sortOrder) }
    try {
      const data = await api(isNew ? '/api/admin/products' : `/api/admin/products/${product.id}`, {
        method: isNew ? 'POST' : 'PUT',
        body: payload,
      })
      onSaved(data.product)
    } catch (saveError) {
      setError(errorMessage(saveError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="product-form" onSubmit={submit}>
      <div className="form-grid">
        <label className="field"><span>Tên sản phẩm *</span><input value={values.name} onChange={set('name')} required maxLength="150" /></label>
        <label className="field"><span>Slug (đường dẫn) *</span><input value={values.slug} onChange={set('slug')} required pattern="[a-z0-9]+(-[a-z0-9]+)*" title="chữ thường không dấu, số, dấu gạch ngang" maxLength="120" /></label>
        <label className="field"><span>Giá (VND) *</span><input type="number" min="0" step="1000" value={values.price} onChange={set('price')} required /></label>
        <label className="field"><span>Quy cách *</span><input value={values.unit} onChange={set('unit')} required maxLength="60" placeholder="Hộp 300g" /></label>
        <label className="field"><span>Tồn kho *</span><input type="number" min="0" value={values.stock} onChange={set('stock')} required /></label>
        <label className="field"><span>Thứ tự hiển thị</span><input type="number" min="0" value={values.sortOrder} onChange={set('sortOrder')} /></label>
        <label className="field"><span>Nhóm *</span><input value={values.category} onChange={set('category')} required maxLength="60" /></label>
        <label className="field"><span>Nhãn</span><input value={values.badge || ''} onChange={set('badge')} maxLength="60" /></label>
        <label className="field wide"><span>Ảnh * (đường dẫn trong public/images của website, hoặc https://)</span><input value={values.image} onChange={set('image')} required maxLength="255" /></label>
        <label className="field wide"><span>Mô tả ngắn *</span><textarea rows="2" value={values.shortDescription} onChange={set('shortDescription')} required maxLength="500" /></label>
        <label className="field wide"><span>Mô tả chi tiết</span><textarea rows="4" value={values.description || ''} onChange={set('description')} maxLength="5000" /></label>
      </div>
      <div className="form-actions">
        <label className="check"><input type="checkbox" checked={values.isActive} onChange={set('isActive')} /> Đang bán</label>
        <label className="check"><input type="checkbox" checked={values.featured} onChange={set('featured')} /> Nổi bật</label>
        {error && <span className="alert error inline" role="alert">{error}</span>}
        <span className="spacer" />
        {onCancel && <button className="btn" type="button" onClick={onCancel}>Hủy</button>}
        <button className="btn solid" type="submit" disabled={saving}>{saving ? 'Đang lưu...' : isNew ? 'Thêm sản phẩm' : 'Lưu thay đổi'}</button>
      </div>
    </form>
  )
}

function Products({ onChanged }) {
  const [products, setProducts] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const data = await api('/api/admin/products')
      setProducts(data.products)
      setError('')
    } catch (loadError) {
      setError(errorMessage(loadError))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const saved = (product) => {
    setProducts((current) => (
      current.some((item) => item.id === product.id)
        ? current.map((item) => (item.id === product.id ? product : item))
        : [...current, product]
    ))
    setEditingId(null)
    onChanged()
  }

  return (
    <section aria-label="Quản lý sản phẩm">
      <div className="toolbar">
        <p className="count">{products.length} sản phẩm</p>
        <span className="spacer" />
        <button className="btn solid" type="button" onClick={() => setEditingId('new')}>
          <i className="bi bi-plus-lg" aria-hidden="true" /> Thêm sản phẩm
        </button>
      </div>
      {error && <p className="alert error" role="alert">{error}</p>}
      {editingId === 'new' && (
        <div className="panel"><ProductForm onSaved={saved} onCancel={() => setEditingId(null)} /></div>
      )}
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Sản phẩm</th><th>Giá</th><th>Tồn kho</th><th>Trạng thái</th><th aria-label="Thao tác" /></tr>
          </thead>
          <tbody>
            {products.map((product) => (
              editingId === product.id ? (
                <tr key={product.id}><td colSpan="5"><ProductForm product={product} onSaved={saved} onCancel={() => setEditingId(null)} /></td></tr>
              ) : (
                <tr key={product.id} className={product.isActive ? '' : 'inactive'}>
                  <td>
                    <div className="product-cell">
                      <img src={imageUrl(product.image)} alt="" />
                      <span>{product.name}<small>{product.category} · {product.unit}</small></span>
                    </div>
                  </td>
                  <td>{formatPrice(product.price)}</td>
                  <td className={product.stock <= 5 ? 'low' : ''}>{product.stock}</td>
                  <td>{product.isActive ? 'Đang bán' : 'Ngừng bán'}{product.featured ? ' · Nổi bật' : ''}</td>
                  <td><button className="btn" type="button" onClick={() => setEditingId(product.id)}><i className="bi bi-pencil" aria-hidden="true" /> Sửa</button></td>
                </tr>
              )
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default Products
