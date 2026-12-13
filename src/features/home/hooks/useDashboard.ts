import { useEffect, useState } from 'react'
import { getDashboard } from '../../../services/api'
import type { DashboardData } from '../../../services/api'

function useDashboard() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getDashboard()

        if (active) {
          setDashboard(data)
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

    loadDashboard()

    return () => {
      active = false
    }
  }, [])

  return {
    ordersCount: dashboard?.orders_count ?? 0,
    pendingCount: dashboard?.pending_count ?? 0,
    completedCount: dashboard?.completed_count ?? 0,
    paidCount: dashboard?.paid_count ?? 0,
    totalSales: Number(dashboard?.total_sales ?? 0),
    recentOrders: dashboard?.recent_orders ?? [],
    loading,
    error,
  }
}

export default useDashboard
