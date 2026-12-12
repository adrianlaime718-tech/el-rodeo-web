import { useCallback, useEffect, useState } from 'react'

import { getOrders, updateOrder } from '../../../services/api'
import type { Order } from '../../../types/order'

export function useKitchenOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadOrders = useCallback(async () => {
    try {
      const ordersData = await getOrders()

      setOrders(ordersData)
      setError('')
    } catch {
      setError('No se pudieron actualizar los pedidos.')
    } finally {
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

  const changeOrderStatus = async (
    orderId: number,
    status: Order['status']
  ) => {
    try {
      await updateOrder(orderId, { status })
      await loadOrders()
    } catch (err) {
      throw err
    }
  }

  return {
    orders,
    loading,
    error,
    changeOrderStatus,
  }
}
