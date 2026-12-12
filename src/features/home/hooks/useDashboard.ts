import { useEffect, useState } from 'react'
import { getOrders } from '../../../services/api'
import type { Order } from '../../../types/order'

function useDashboard() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadOrders = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getOrders()

        if (active) {
          setOrders(data)
        }
      } catch (err) {
        console.error('Error al cargar el dashboard:', err)

        if (active) {
          setError('No se pudo cargar la información del dashboard.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadOrders()

    return () => {
      active = false
    }
  }, [])

  const pendingOrders = orders.filter(
    (order) => order.status === 'pending',
  )

  const completedOrders = orders.filter(
    (order) => order.status === 'completed',
  )

  const paidOrders = orders.filter(
    (order) => order.payment_status === 'paid',
  )

  const totalSales = paidOrders.reduce(
    (total, order) => total + Number(order.total),
    0,
  )

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime(),
    )
    .slice(0, 5)

  return {
    orders,
    loading,
    error,
    pendingOrders,
    completedOrders,
    paidOrders,
    totalSales,
    recentOrders,
  }
}

export default useDashboard
