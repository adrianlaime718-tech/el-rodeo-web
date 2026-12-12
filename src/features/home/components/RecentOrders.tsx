import { Link } from 'react-router-dom'
import type { Order } from '../../../types/order'
import {
  formatCurrency,
  formatDate,
} from '../utils/dashboardFormatters'

interface RecentOrdersProps {
  loading: boolean
  recentOrders: Order[]
}

const statusLabels: Record<string, string> = {
  pending: 'Pendiente',
  confirmed: 'En preparación',
  completed: 'Completado',
  cancelled: 'Cancelado',
}

function RecentOrders({
  loading,
  recentOrders,
}: RecentOrdersProps) {
  return (
    <section className="dashboard-panel dashboard-activity">
      <div className="dashboard-panel-header">
        <div>
          <h2>Actividad reciente</h2>
          <p>Últimos pedidos registrados.</p>
        </div>

        <Link to="/pedidos">Ver todos →</Link>
      </div>

      {loading ? (
        <div className="dashboard-empty">
          Cargando pedidos...
        </div>
      ) : recentOrders.length === 0 ? (
        <div className="dashboard-empty">
          Todavía no hay pedidos registrados.
        </div>
      ) : (
        <div className="activity-list">
          {recentOrders.map((order) => (
            <article className="activity-item" key={order.id}>
              <div className="activity-order-icon">
                {order.type === 'mesa' ? '▥' : '▣'}
              </div>

              <div className="activity-info">
                <strong>Pedido #{order.id}</strong>
                <span>
                  {order.type === 'mesa'
                    ? order.table?.name ?? 'Mesa'
                    : order.customer_name || 'Para llevar'}
                </span>
                <small>{formatDate(order.created_at)}</small>
              </div>

              <div className="activity-details">
                <strong>
                  {formatCurrency(Number(order.total))}
                </strong>

                <span
                  className={`status-pill status-${order.status}`}
                >
                  {statusLabels[order.status] ?? order.status}
                </span>

                {order.payment_status === 'paid' && (
                  <small className="activity-paid">
                    Pagado
                  </small>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default RecentOrders
