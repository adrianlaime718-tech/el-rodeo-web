import { useMemo, useState } from 'react'

import Button from '../../../components/ui/Button'
import type { Product } from '../../../types/product'
import type { Table } from '../../../types/table'
import PageHeader from '../../../components/ui/PageHeader'

import type { FormData } from './OrderForm'
import './OrderPOS.css'

interface OrderPOSProps {
  products: Product[]
  tables: Table[]
  formData: FormData
  error: string
  onTypeChange: (type: 'mesa' | 'para_llevar') => void
  onTableChange: (value: string) => void
  onCustomerChange: (value: string) => void
  onAddProduct: (productId: string) => void
  onQuantityChange: (index: number, value: string) => void
  onRemoveItem: (index: number) => void
  getFormTotal: () => number
  onCancel: () => void
  onSave: () => void
}

function OrderPOS({
  products,
  tables,
  formData,
  error,
  onTypeChange,
  onTableChange,
  onCustomerChange,
  onAddProduct,
  onQuantityChange,
  onRemoveItem,
  getFormTotal,
  onCancel,
  onSave,
}: OrderPOSProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const categories = useMemo(() => {
    const uniqueCategories = new Map<number, string>()

    products.forEach((product) => {
      uniqueCategories.set(
        product.category_id,
        product.category.name
      )
    })

    return Array.from(uniqueCategories, ([id, name]) => ({
      id,
      name,
    }))
  }, [products])

  const availableProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase().trim())

    const matchesCategory =
      selectedCategory === 'all' ||
      product.category_id === Number(selectedCategory)

    return (
      product.is_available &&
      matchesSearch &&
      matchesCategory
    )
  })

  const cartItems = formData.items
    .map((item, index) => {
      const product = products.find(
        (current) => current.id === Number(item.product_id)
      )

      return product
        ? { ...item, product, index }
        : null
    })
    .filter((item) => item !== null)

  const totalQuantity = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  )

  return (
    <section className="page order-pos">
      {/* <header className="order-pos-header">
        <div>
          <span className="page-label">PUNTO DE VENTA</span>
          <h1>Nuevo pedido</h1>
          <p>Selecciona los productos y configura el pedido.</p>
        </div>

        <Button variant="secondary" onClick={onCancel}>
          Volver a pedidos
        </Button>
      </header> */}
      <PageHeader
        eyebrow="PUNTO DE VENTA"
        title="Nuevo pedido"
        description="Selecciona los productos y configura el pedido."
        action={
          <Button variant="secondary" onClick={onCancel}>
            Volver a pedidos
          </Button>
        }
      />

      {error && (
        <div className="order-pos-error" role="alert">
          {error}
        </div>
      )}

      <div className="order-pos-layout">
        <main className="order-pos-catalog">
          <div className="order-pos-catalog-header">
            <div>
              <h2>Productos</h2>
              <p>Selecciona un producto para añadirlo al pedido.</p>
            </div>

            <div className="order-pos-search">
              <input
                type="search"
                placeholder="Buscar producto..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Buscar productos"
              />
            </div>
          </div>

          <div className="order-pos-categories">
            <button
              type="button"
              className={
                selectedCategory === 'all'
                  ? 'order-pos-category active'
                  : 'order-pos-category'
              }
              onClick={() => setSelectedCategory('all')}
            >
              Todos
            </button>

            {categories.map((category) => (
              <button
                type="button"
                key={category.id}
                className={
                  selectedCategory === String(category.id)
                    ? 'order-pos-category active'
                    : 'order-pos-category'
                }
                onClick={() =>
                  setSelectedCategory(String(category.id))
                }
              >
                {category.name}
              </button>
            ))}
          </div>

          <div className="order-pos-products">
            {availableProducts.map((product) => (
              <button
                type="button"
                className="order-pos-product"
                key={product.id}
                onClick={() => onAddProduct(String(product.id))}
              >
                <span className="order-pos-product-icon">
                  <span aria-hidden="true">🍽</span>
                </span>

                <span className="order-pos-product-info">
                  <strong>{product.name}</strong>
                  <small>{product.category.name}</small>
                  <b>Bs. {Number(product.price).toFixed(2)}</b>
                </span>

                <span className="order-pos-add-icon" aria-hidden="true">
                  +
                </span>
              </button>
            ))}

            {availableProducts.length === 0 && (
              <div className="order-pos-empty">
                No se encontraron productos disponibles.
              </div>
            )}
          </div>
        </main>

        <aside className="order-pos-cart">
          <div className="order-pos-cart-header">
            <div>
              <h2>Pedido actual</h2>
              <p>{totalQuantity} unidades seleccionadas</p>
            </div>

            <span className="order-pos-cart-icon" aria-hidden="true">
              🛒
            </span>
          </div>

          <div className="order-pos-cart-settings">
            <label htmlFor="pos-order-type">Tipo de pedido</label>

            <select
              id="pos-order-type"
              value={formData.type}
              onChange={(event) =>
                onTypeChange(event.target.value as 'mesa' | 'para_llevar')
              }
            >
              <option value="mesa">Consumo en mesa</option>
              <option value="para_llevar">Para llevar</option>
            </select>

            {formData.type === 'mesa' ? (
              <>
                <label htmlFor="pos-table">Mesa</label>
                <select
                  id="pos-table"
                  value={formData.table_id}
                  onChange={(event) => onTableChange(event.target.value)}
                >
                  <option value="">Seleccionar mesa</option>
                  {tables
                    .filter((table) => table.is_active)
                    .map((table) => (
                      <option key={table.id} value={table.id}>
                        {table.name}
                      </option>
                    ))}
                </select>
              </>
            ) : (
              <>
                <label htmlFor="pos-customer">Nombre del cliente</label>
                <input
                  id="pos-customer"
                  type="text"
                  placeholder="Nombre del cliente"
                  value={formData.customer_name}
                  onChange={(event) =>
                    onCustomerChange(event.target.value)
                  }
                />
              </>
            )}
          </div>

          <div className="order-pos-cart-items">
            <h3>Productos seleccionados</h3>

            {cartItems.length === 0 && (
              <div className="order-pos-cart-empty">
                <span aria-hidden="true">🛍</span>
                <p>Tu pedido está vacío.</p>
                <small>Selecciona productos del catálogo.</small>
              </div>
            )}

            {cartItems.map((item) => (
              <div className="order-pos-cart-item" key={item.index}>
                <div className="order-pos-cart-item-info">
                  <strong>{item.product.name}</strong>
                  <small>
                    Bs. {Number(item.product.price).toFixed(2)} c/u
                  </small>
                </div>

                <div className="order-pos-quantity">
                  <button
                    type="button"
                    aria-label={`Disminuir cantidad de ${item.product.name}`}
                    onClick={() =>
                      onQuantityChange(
                        item.index,
                        String(Math.max(1, Number(item.quantity) - 1))
                      )
                    }
                    disabled={Number(item.quantity) <= 1}
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    type="button"
                    aria-label={`Aumentar cantidad de ${item.product.name}`}
                    onClick={() =>
                      onQuantityChange(
                        item.index,
                        String(Number(item.quantity) + 1)
                      )
                    }
                  >
                    +
                  </button>
                </div>

                <strong className="order-pos-item-subtotal">
                  Bs. {(Number(item.product.price) * Number(item.quantity)).toFixed(2)}
                </strong>

                <button
                  type="button"
                  className="order-pos-remove"
                  aria-label={`Quitar ${item.product.name}`}
                  onClick={() => onRemoveItem(item.index)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <div className="order-pos-cart-footer">
            <div className="order-pos-total">
              <span>Total</span>
              <strong>Bs. {getFormTotal().toFixed(2)}</strong>
            </div>

            <Button
              onClick={onSave}
              disabled={cartItems.length === 0}
            >
              Registrar pedido
            </Button>

            <button
              type="button"
              className="order-pos-cancel"
              onClick={onCancel}
            >
              Cancelar pedido
            </button>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default OrderPOS