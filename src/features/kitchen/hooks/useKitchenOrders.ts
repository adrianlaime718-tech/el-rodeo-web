import { useCallback, useEffect, useRef, useState } from 'react'

import {
  cancelOrder,
  getOrders,
  updateOrderItemPreparation,
} from '../../../services/api'

import type {
  Order,
  PreparationStatus,
} from '../../../types/order'

export function useKitchenOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const isLoadingOrders = useRef(false)

  const loadOrders = useCallback(async () => {
    if (isLoadingOrders.current) return

    isLoadingOrders.current = true

    try {
      const ordersData = await getOrders()

      setOrders(ordersData)
      setError('')
    } catch {
      setError('No se pudieron actualizar los pedidos.')
    } finally {
      isLoadingOrders.current = false
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadOrders()

    const interval = window.setInterval(() => {
      loadOrders()
    }, 15000)

    return () => window.clearInterval(interval)
  }, [loadOrders])

  const changeItemPreparation = async (
    itemId: number,
    status: PreparationStatus
  ) => {
    try {
      await updateOrderItemPreparation(itemId, status)
      await loadOrders()
    } catch {
      setError('No se pudo actualizar el estado de preparación.')
    }
  }

  const cancelKitchenOrder = async (orderId: number) => {
    try {
      await cancelOrder(orderId)
      await loadOrders()
    } catch {
      setError('No se pudo cancelar el pedido.')
    }
  }

  return {
    orders,
    loading,
    error,
    changeItemPreparation,
    cancelKitchenOrder,
  }
}
