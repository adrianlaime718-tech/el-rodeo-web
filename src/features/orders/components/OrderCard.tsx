import type { Order } from '../../../types/order'
import Button from '../../../components/ui/Button'

interface OrderCardProps {
  order: Order
  role: string
  onPay: (order: Order) => void
  onEdit: (order: Order) => void
  onDelete: (order: Order) => void
}

function OrderCard({
  order,
  role,
  onPay,
  onEdit,
  onDelete,
}: OrderCardProps) {
  const canPay =
    (role === 'admin' || role === 'cajero') &&
    order.payment_status !== 'paid' &&
    order.status !== 'cancelled'

  const isPaid = order.payment_status === 'paid'

  const canEdit =
    !isPaid &&
    (
      (role === 'admin' &&
        (order.status === 'pending' ||
          order.status === 'confirmed')) ||
      (role === 'mesero' && order.status === 'pending')
    )

  const canChangeStatus =
    (role === 'admin' || role === 'cocina') &&
    (order.status === 'pending' ||
      order.status === 'confirmed')

  const canDelete = role === 'admin'

  const statusLabels: Record<string, string> = {
    pending: 'Pendiente',
    confirmed: 'En preparación',
    completed: 'Completado',
    cancelled: 'Cancelado',
  }

  const paymentMethodLabels: Record<string, string> = {
    cash: 'Efectivo',
    qr: 'QR',
    card: 'Tarjeta',
  }

  const getElapsedTime = () => {
    const createdAt = new Date(order.created_at)
    const elapsed = Date.now() - createdAt.getTime()

    if (!Number.isFinite(elapsed) || elapsed < 0) {
      return 'Hora no disponible'
    }

    const minutes = Math.floor(elapsed / 60000)

    if (minutes < 1) return 'Hace menos de 1 min'
    if (minutes < 60) return `Hace ${minutes} min`

    const hours = Math.floor(minutes / 60)

    if (hours < 24) return `Hace ${hours} h`

    const days = Math.floor(hours / 24)
    return `Hace ${days} día${days === 1 ? '' : 's'}`
  }

  const statusLabel =
    statusLabels[order.status] ?? order.status

  const paymentMethod =
    order.payment?.method
      ? paymentMethodLabels[order.payment.method] ?? order.payment.method
      : ''

  return (
    <article className={`order-card order-card-${order.status}`}>
      {/* ENCABEZADO */}
      <div className="order-card-header">
        <div className="order-card-heading">
          <span className="order-card-number">
            #{String(order.id).padStart(3, '0')}
          </span>

          <div>
            <h3>Pedido #{order.id}</h3>
            <span className="order-card-time">
              {getElapsedTime()}
            </span>
          </div>
        </div>

        <span className={`status ${order.status}`}>
          {statusLabel}
        </span>
      </div>

      {/* INFORMACIÓN DEL PEDIDO */}
      <div className="order-card-info">
        <div>
          <span className="order-card-label">
            {order.type === 'mesa' ? 'Mesa' : 'Cliente'}
          </span>

          <strong>
            {order.type === 'mesa'
              ? order.table?.name ?? 'Sin mesa'
              : order.customer_name ?? 'Sin cliente'}
          </strong>
        </div>

        <div>
          <span className="order-card-label">
            Modalidad
          </span>

          <strong>
            {order.type === 'mesa' ? 'En restaurante' : 'Para llevar'}
          </strong>
        </div>

        <div>
          <span className="order-card-label">
            Atendido por
          </span>

          <strong>
            {order.user?.name ?? 'Sin usuario'}
          </strong>
        </div>
      </div>

      {/* PRODUCTOS */}
      <div className="order-card-products">
        <div className="order-card-products-header">
          <h4>Productos del pedido</h4>

          <span>
            {order.items.length} producto(s)
          </span>
        </div>

        {order.items.length > 0 ? (
          <ul>
            {order.items.map((item) => (
              <li key={item.id}>
                <span className="order-item-quantity">
                  {String(item.quantity).padStart(2, '0')}
                </span>

                <span className="order-item-name">
                  {item.product?.name ?? 'Producto'}
                </span>

                <span className="order-item-multiplier">
                  x{item.quantity}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="order-card-no-products">
            Sin productos registrados.
          </p>
        )}
      </div>

      {/* PAGO Y TOTAL */}
      <div className="order-card-payment">
        <div className="order-payment-status">
          <span className="order-card-label">
            Estado del pago
          </span>

          {order.payment_status === 'paid' && order.payment ? (
            <>
              <span className="status completed">
                Pagado
              </span>

              <small>
                {paymentMethod}
              </small>

              {order.payment.method === 'cash' && (
                <small>
                  Cambio: Bs. {order.payment.change_amount}
                </small>
              )}
            </>
          ) : (
            <span className="status pending">
              Pendiente de pago
            </span>
          )}
        </div>

        <div className="order-total-container">
          <span className="order-card-label">
            Total del pedido
          </span>

          <strong className="order-card-total">
            Bs. {order.total}
          </strong>
        </div>
      </div>

      {/* ACCIONES */}
      {(canPay || canEdit || canChangeStatus || canDelete) && (
        <div className="order-card-actions">
          {canEdit && (
            <Button
              variant="secondary"
              onClick={() => onEdit(order)}
            >
              {role === 'admin' && order.status === 'confirmed'
                ? 'Cambiar estado'
                : 'Editar'}
            </Button>
          )}

          {canChangeStatus && (
            <Button
              variant="secondary"
              onClick={() => onEdit(order)}
            >
              Cambiar estado
            </Button>
          )}

          {canDelete && (
            <Button
              variant="danger"
              onClick={() => onDelete(order)}
            >
              Eliminar
            </Button>
          )}

          {canPay && (
            <Button
              variant="primary"
              onClick={() => onPay(order)}
            >
              Cobrar pedido
            </Button>
          )}
        </div>
      )}

      {!canPay && !canEdit && !canChangeStatus && !canDelete && (
        <div className="order-card-readonly">
          Pedido sin acciones disponibles
        </div>
      )}
    </article>
  )
}

export default OrderCard