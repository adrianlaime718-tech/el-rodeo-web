import { useState } from 'react'

import type { Order, PreparationStatus } from '../../../types/order'

import Button from '../../../components/ui/Button'

interface KitchenOrderCardProps {
  order: Order
  onChangeItemPreparation: (
    itemId: number,
    status: PreparationStatus
  ) => Promise<void>
  onCancelOrder: (orderId: number) => Promise<void>
}

function KitchenOrderCard({
  order,
  onChangeItemPreparation,
  onCancelOrder,
}: KitchenOrderCardProps) {
  const [processingItems, setProcessingItems] = useState<number[]>([])
  const [isCancelling, setIsCancelling] = useState(false)

  const hasCompletedItems = order.items.some(
    (item) => item.preparation_status === 'completed'
  )

  const createdAt = new Date(order.created_at)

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

  const handleCancel = async () => {
    const confirmed = window.confirm(
      `¿Estás seguro de cancelar el pedido #${order.id}?`
    )

    if (!confirmed) return

    setIsCancelling(true)

    try {
      await onCancelOrder(order.id)
    } finally {
      setIsCancelling(false)
    }
  }

  const handlePreparation = async (
    itemId: number,
    status: PreparationStatus
  ) => {
    setProcessingItems((current) => [...current, itemId])

    try {
      await onChangeItemPreparation(itemId, status)
    } finally {
      setProcessingItems((current) =>
        current.filter((id) => id !== itemId)
      )
    }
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
        {order.items.map((item) => {
          const isProcessing = processingItems.includes(item.id)

          return (
            <div key={item.id} className="kitchen-order-item">
              <div>
                <strong>{item.quantity} ×</strong>
                <span>{item.product?.name ?? 'Producto no disponible'}</span>

                <small>
                  {item.preparation_status === 'pending'
                    ? 'Pendiente'
                    : item.preparation_status === 'preparing'
                      ? 'En preparación'
                      : 'Completado'}
                </small>
              </div>

              <div className="kitchen-item-actions">
                {item.preparation_status === 'pending' && (
                  <Button
                    disabled={isProcessing}
                    onClick={() => handlePreparation(item.id, 'preparing')}
                  >
                    {isProcessing ? 'Procesando...' : 'Iniciar'}
                  </Button>
                )}

                {item.preparation_status === 'preparing' && (
                  <Button
                    variant="success"
                    disabled={isProcessing}
                    onClick={() => handlePreparation(item.id, 'completed')}
                  >
                    {isProcessing ? 'Procesando...' : 'Completar'}
                  </Button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="kitchen-order-actions">
        {(order.status === 'pending' || order.status === 'confirmed') && (
          <Button
            variant="danger"
            disabled={
              order.payment_status === 'paid' ||
              hasCompletedItems ||
              isCancelling
            }
            title={
              order.payment_status === 'paid'
                ? 'No se puede cancelar un pedido pagado'
                : hasCompletedItems
                  ? 'No se puede cancelar un pedido que tiene productos completados'
                  : 'Cancelar pedido'
            }
            onClick={handleCancel}
          >
            {isCancelling ? 'Cancelando...' : 'Cancelar pedido'}
          </Button>
        )}
      </div>
    </article>
  )
}

export default KitchenOrderCard
