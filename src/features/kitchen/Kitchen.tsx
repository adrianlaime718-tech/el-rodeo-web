import { useKitchenOrders } from './hooks/useKitchenOrders'
import KitchenOrderCard from './components/KitchenOrderCard'
import PageHeader from '../../components/ui/PageHeader'

import './Kitchen.css'

function Kitchen() {
  const {
    orders,
    loading,
    error,
    changeOrderStatus,
  } = useKitchenOrders()

  const pendingOrders = orders.filter(
    (order) => order.status === 'pending'
  )

  const confirmedOrders = orders.filter(
    (order) => order.status === 'confirmed'
  )

  if (loading) {
    return (
      // <section className="page">
      //   <h2>Panel de cocina</h2>
      //   <p>Cargando pedidos...</p>
      // </section>
      <section className="page">
        <PageHeader
          eyebrow="EL RODEO"
          title="Panel de cocina"
          description="Gestión y seguimiento de pedidos."
        />
        <p>Cargando pedidos...</p>
      </section>
    )
  }

  return (
    <section className="page">
      {/* <div className="page-header">
        <div>
          <span className="page-label">EL RODEO</span>
          <h2>Panel de cocina</h2>
          <p>Gestión y seguimiento de pedidos.</p>
        </div>
      </div> */}
      <PageHeader
        eyebrow="EL RODEO"
        title="Panel de cocina"
        description="Gestión y seguimiento de pedidos."
      />

      {error && (
        <div className="kitchen-message">
          {error}
        </div>
      )}

      <div className="kitchen-board">
        <section className="kitchen-column">
          <div className="kitchen-column-header">
            <h3>Pendientes</h3>
            <span className="kitchen-column-count">
              {pendingOrders.length}
            </span>
          </div>

          <div className="kitchen-order-list">
            {pendingOrders.length === 0 ? (
              <p className="kitchen-empty">
                No hay pedidos pendientes.
              </p>
            ) : (
              pendingOrders.map((order) => (
                <KitchenOrderCard
                  key={order.id}
                  order={order}
                  onChangeStatus={changeOrderStatus}
                />
              ))
            )}
          </div>
        </section>

        <section className="kitchen-column">
          <div className="kitchen-column-header">
            <h3>En preparación</h3>
            <span className="kitchen-column-count">
              {confirmedOrders.length}
            </span>
          </div>

          <div className="kitchen-order-list">
            {confirmedOrders.length === 0 ? (
              <p className="kitchen-empty">
                No hay pedidos en preparación.
              </p>
            ) : (
              confirmedOrders.map((order) => (
                <KitchenOrderCard
                  key={order.id}
                  order={order}
                  onChangeStatus={changeOrderStatus}
                />
              ))
            )}
          </div>
        </section>
      </div>
    </section>
  )
}

export default Kitchen
