import { useMemo, useState } from 'react'

import Button from '../../../components/ui/Button'
import type { Product } from '../../../types/product'
import type { Table } from '../../../types/table'
import PageHeader from '../../../components/ui/PageHeader'
import type { Order } from '../../../types/order'

import type { FormData } from '../types/orderForm'
import './OrderPOS.css'

interface OrderPOSProps {
  isEditing: boolean
  orderId: number | null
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
  isPaymentMode: boolean
  paymentOrder: Order | null
  onPay: (order: Order) => void
}

function OrderPOS({
  isEditing,
  orderId,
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
  isPaymentMode,
  paymentOrder,
  onPay,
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

  if (isPaymentMode && paymentOrder) {
    const canPay =
      paymentOrder.payment_status !== 'paid' &&
      paymentOrder.status !== 'cancelled'

    return (
      <section className="page order-pos">
        <PageHeader
          eyebrow="PUNTO DE VENTA"
          title={`Cobrar pedido #${paymentOrder.id}`}
          description="Revisa los productos y registra el pago del pedido."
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
                <h2>Detalle del pedido</h2>
                <p>
                  {paymentOrder.type === 'mesa'
                    ? `Consumo en ${paymentOrder.table?.name ?? 'mesa no asignada'}`
                    : `Para llevar · ${paymentOrder.customer_name ?? 'Sin cliente'}`}
                </p>
              </div>
            </div>

            <div className="order-pos-cart-items">
              <h3>Productos</h3>

              {paymentOrder.items.map((item) => (
                <div className="order-pos-cart-item" key={item.id}>
                  <div className="order-pos-cart-item-info">
                    <strong>
                      {item.product?.name ?? 'Producto'}
                    </strong>
                    <small>
                      Bs. {Number(item.unit_price).toFixed(2)} c/u
                    </small>
                  </div>

                  <span className="order-pos-quantity">
                    Cantidad: {item.quantity}
                  </span>

                  <strong className="order-pos-item-subtotal">
                    Bs. {Number(item.subtotal).toFixed(2)}
                  </strong>
                </div>
              ))}
            </div>
          </main>

          <aside className="order-pos-cart">
            <div className="order-pos-cart-header">
              <div>
                <h2>Resumen del pedido</h2>
                <p>Pedido #{paymentOrder.id}</p>
              </div>

              <span className="order-pos-cart-icon" aria-hidden="true">
                💳
              </span>
            </div>

            <div className="order-pos-cart-settings">
              <span>Modalidad</span>
              <strong>
                {paymentOrder.type === 'mesa' ? 'En restaurante' : 'Para llevar'}
              </strong>

              <span>Estado de preparación</span>
              <strong>{paymentOrder.status}</strong>

              <span>Estado del pago</span>
              <strong>
                {paymentOrder.payment_status === 'paid'
                  ? 'Pagado'
                  : 'Pendiente de pago'}
              </strong>
            </div>

            <div className="order-pos-cart-footer">
              <div className="order-pos-total">
                <span>Total a cobrar</span>
                <strong>
                  Bs. {Number(paymentOrder.total).toFixed(2)}
                </strong>
              </div>

              <Button
                onClick={() => onPay(paymentOrder)}
                disabled={!canPay}
              >
                {canPay ? 'Registrar pago' : 'Pedido no disponible para cobro'}
              </Button>
            </div>
          </aside>
        </div>
      </section>
    )
  }

  return (
    <section className="page order-pos">
      <PageHeader
        eyebrow="PUNTO DE VENTA"
        title={
          isEditing
            ? `Editar pedido #${orderId}`
            : 'Nuevo pedido'
        }
        description={
          isEditing
            ? 'Modifica los productos y cantidades del pedido.'
            : 'Selecciona los productos y configura el pedido.'
        }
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
              <h2>{isEditing ? `Pedido #${orderId}` : 'Pedido actual'}</h2>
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
              disabled={isEditing}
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
                  disabled={isEditing}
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
                  disabled={isEditing}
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
              {isEditing ? 'Guardar cambios' : 'Registrar pedido'}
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