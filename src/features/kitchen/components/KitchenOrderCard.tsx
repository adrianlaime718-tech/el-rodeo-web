import type { Order } from '../../../types/order'

import Button from '../../../components/ui/Button'

interface KitchenOrderCardProps {
  order: Order
  onChangeStatus: (
    orderId: number,
    status: Order['status']
  ) => Promise<void>
}

function KitchenOrderCard({
  order,
  onChangeStatus,
}: KitchenOrderCardProps) {
  const createdAt = new Date(order.created_at)
  console.log('Fecha del pedido:', order.created_at)
  console.log('Fecha interpretada:', createdAt)

  const elapsedMinutes = Math.max(
    0,
    Math.floor((Date.now() - createdAt.getTime()) / 60000)
  )

  const elapsedLabel =
    elapsedMinutes < 60
      ? `${elapsedMinutes} min`
      : elapsedMinutes < 1440
        ? `${Math.floor(elapsedMinutes / 60)} h ${elapsedMinutes % 60} min`
        : `${Math.floor(elapsedMinutes / 1440)} d ${Math.floor((elapsedMinutes % 1440) / 60)} h`

  const isPending = order.status === 'pending'
  const isConfirmed = order.status === 'confirmed'

  const handleAction = async (status: Order['status']) => {
    if (status === 'cancelled') {
      const confirmed = window.confirm(
        `¿Estás seguro de cancelar el pedido #${order.id}?`
      )

      if (!confirmed) {
        return
      }
    }

    await onChangeStatus(order.id, status)
  }

  return (
    <article className="kitchen-order-card">
      <div className="kitchen-order-header">
        <div>
          <h3>Pedido #{order.id}</h3>
          <span>
            {order.type === 'mesa'
              ? order.table?.name ?? 'Mesa no asignada'
              : 'Para llevar'}
          </span>
        </div>

        <span
          className={`kitchen-time ${
            elapsedMinutes >= 30
              ? 'late'
              : elapsedMinutes >= 15
                ? 'warning'
                : ''
          }`}
        >
          {elapsedLabel}
        </span>
      </div>

      <div className="kitchen-order-items">
        {order.items.map((item) => (
          <div key={item.id} className="kitchen-order-item">
            <strong>{item.quantity} ×</strong>
            <span>{item.product?.name ?? 'Producto no disponible'}</span>
          </div>
        ))}
      </div>

      <div className="kitchen-order-actions">
        {isPending && (
          <Button
            // className="kitchen-button confirm"
            onClick={() => handleAction('confirmed')}
          >
            Confirmar
          </Button>
        )}

        {isConfirmed && (
          <Button
            // className="kitchen-button complete"
            variant="success"
            onClick={() => handleAction('completed')}
          >
            Completar
          </Button>
        )}

        {(isPending || isConfirmed) && (
          <Button
            // className="kitchen-button cancel"
            variant="danger"
            disabled={order.payment_status === 'paid'}
            title={
              order.payment_status === 'paid'
                ? 'No se puede cancelar un pedido pagado'
                : 'Cancelar pedido'
            }
            onClick={() => handleAction('cancelled')}
          >
            Cancelar
          </Button>
        )}
      </div>
    </article>
  )
}

export default KitchenOrderCard
