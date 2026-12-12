import { formatCurrency } from '../utils/dashboardFormatters'

interface DashboardStatsProps {
  loading: boolean
  ordersCount: number
  canSeeSales: boolean
  totalSales: number
  paidCount: number
  pendingCount: number
  completedCount: number
}

function DashboardStats({
  loading,
  ordersCount,
  canSeeSales,
  totalSales,
  paidCount,
  pendingCount,
  completedCount,
}: DashboardStatsProps) {
  return (
    <div className="dashboard-stats">
      <article className="dashboard-stat">
        <div className="stat-icon stat-icon-dark">▣</div>
        <div>
          <span>Total de pedidos</span>
          <strong>{loading ? '—' : ordersCount}</strong>
          <small>Pedidos registrados</small>
        </div>
      </article>

      {canSeeSales && (
        <article className="dashboard-stat">
          <div className="stat-icon stat-icon-gold">$</div>
          <div>
            <span>Ventas cobradas</span>
            <strong className="stat-sales">
              {loading ? '—' : formatCurrency(totalSales)}
            </strong>
            <small>{paidCount} pedidos pagados</small>
          </div>
        </article>
      )}

      <article className="dashboard-stat">
        <div className="stat-icon stat-icon-orange">◷</div>
        <div>
          <span>Pendientes</span>
          <strong>{loading ? '—' : pendingCount}</strong>
          <small>Esperando confirmación</small>
        </div>
      </article>

      <article className="dashboard-stat">
        <div className="stat-icon stat-icon-green">✓</div>
        <div>
          <span>Completados</span>
          <strong>{loading ? '—' : completedCount}</strong>
          <small>Pedidos finalizados</small>
        </div>
      </article>
    </div>
  )
}

export default DashboardStats
