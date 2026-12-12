import Button from '../../../components/ui/Button'
import type { Product } from '../../../types/product'
import type { Table } from '../../../types/table'

export interface FormItem {
  product_id: string
  quantity: string
}

export interface FormData {
  type: 'mesa' | 'para_llevar'
  table_id: string
  customer_name: string
  items: FormItem[]
  status: string
}

interface OrderFormProps {
  formData: FormData
  products: Product[]
  tables: Table[]
  isEditing: boolean
  canEditItems: boolean
  canEditStatus: boolean
  role: string
  onFormChange: (field: keyof FormData, value: string) => void
  onTypeChange: (type: 'mesa' | 'para_llevar') => void
  onItemChange: (
    index: number,
    field: keyof FormItem,
    value: string
  ) => void
  onAddItem: () => void
  onRemoveItem: (index: number) => void
  getFormTotal: () => number
  onCancel: () => void
  onSave: () => void
}

function OrderForm({
  formData,
  products,
  tables,
  isEditing,
  canEditItems,
  canEditStatus,
  role,
  onFormChange,
  onTypeChange,
  onItemChange,
  onAddItem,
  onRemoveItem,
  getFormTotal,
  onCancel,
  onSave,
}: OrderFormProps) {
  return (
    <div className="page-form order-form">

      {!isEditing && (
        <>
          <div className="form-field">
            <label className="form-label">Tipo de pedido</label>

            <select
              className="form-control"
              value={formData.type}
              onChange={(event) =>
                onTypeChange(
                  event.target.value as 'mesa' | 'para_llevar'
                )
              }
            >
              <option value="mesa">Mesa</option>
              <option value="para_llevar">Para llevar</option>
            </select>
          </div>

          {formData.type === 'mesa' && (
            <div className="form-field">
              <label className="form-label">Mesa</label>

              <select
                className="form-control"
                value={formData.table_id}
                onChange={(event) =>
                  onFormChange('table_id', event.target.value)
                }
              >
                <option value="">Selecciona una mesa</option>

                {tables
                  .filter((table) => table.is_active)
                  .map((table) => (
                    <option key={table.id} value={table.id}>
                      {table.name}
                    </option>
                  ))}
              </select>
            </div>
          )}

          {formData.type === 'para_llevar' && (
            <div className="form-field">
              <label className="form-label">Cliente</label>

              <input
                className="form-control"
                type="text"
                placeholder="Nombre del cliente"
                value={formData.customer_name}
                onChange={(event) =>
                  onFormChange('customer_name', event.target.value)
                }
              />
            </div>
          )}
        </>
      )}

      {isEditing && !canEditItems && !canEditStatus && (
        <p>Este pedido no tiene campos que puedas modificar.</p>
      )}

      {canEditItems && (
        <div className="order-items-form">
          <div className="order-items-header">
            <h3>Productos</h3>

            <Button
              type="button"
              onClick={onAddItem}
            >
              + Agregar producto
            </Button>
          </div>

          {formData.items.map((item, index) => (
            <div className="order-item-form" key={index}>
              <div className="form-field">
                <label className="form-label">Producto</label>

                <select
                  className="form-control"
                  value={item.product_id}
                  onChange={(event) =>
                    onItemChange(index, 'product_id', event.target.value)
                  }
                >
                  <option value="">Selecciona un producto</option>

                  {products
                    .filter((product) => product.is_available)
                    .map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} - Bs. {product.price}
                      </option>
                    ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label">Cantidad</label>

                <input
                  className="form-control"
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(event) =>
                    onItemChange(index, 'quantity', event.target.value)
                  }
                />
              </div>

              {formData.items.length > 1 && (
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => onRemoveItem(index)}
                >
                  Quitar
                </Button>
              )}
            </div>
          ))}

          <div className="order-form-total">
            <strong>
              Total estimado: Bs. {getFormTotal().toFixed(2)}
            </strong>
          </div>
        </div>
      )}

      {canEditStatus && (
        <div className="form-field">
          <label className="form-label">Estado</label>

          <select
            className="form-control"
            value={formData.status}
            onChange={(event) =>
              onFormChange('status', event.target.value)
            }
          >
            {formData.status === 'pending' && (
              <>
                <option value="pending">Pendiente</option>
                <option value="confirmed">Confirmado</option>
                <option value="cancelled">Cancelado</option>
              </>
            )}

            {formData.status === 'confirmed' && (
              <>
                <option value="confirmed">Confirmado</option>
                <option value="completed">Completado</option>
                <option value="cancelled">Cancelado</option>
              </>
            )}
          </select>
        </div>
      )}

      <div className="form-actions">
        <Button
          variant="secondary"
          onClick={onCancel}
        >
          Cancelar
        </Button>

        <Button
          type="button"
          onClick={onSave}
        >
          {!isEditing
            ? 'Guardar pedido'
            : role === 'cocina'
              ? 'Actualizar estado'
              : 'Actualizar pedido'}
        </Button>
      </div>
    </div>
  )
}

export default OrderForm
