import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../../components/ui/PageHeader'
import Drawer from '../../components/ui/Drawer'
import Button from '../../components/ui/Button'
import { getOrders, getTables } from '../../services/api'
import type { Order } from '../../types/order'
import type { Table } from '../../types/table'
import { useAuth } from '../../contexts/AuthContext'

import './TableOccupancy.css'

function formatCurrency(value: string | number) {
  return `Bs ${Number(value).toFixed(2)}`
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('es-BO', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

function getElapsedTime(value: string, now: number) {
  const elapsed = Math.max(0, now - new Date(value).getTime())
  const minutes = Math.floor(elapsed / 60000)
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (hours > 0) return `${hours} h ${remainingMinutes} min`
  return `${minutes} min`
}

function getOrderStatusLabel(status: Order['status']) {
  const labels: Record<Order['status'], string> = {
    pending: 'Pendiente',
    confirmed: 'En preparación',
    completed: 'Completado',
    cancelled: 'Cancelado',
  }

  return labels[status]
}

function TableOccupancy() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const role = user?.role ?? ''

  const canEditOrders =
    role === 'admin' ||
    role === 'mesero' ||
    role === 'cajero'

  const canPayOrders =
    role === 'admin' ||
    role === 'cajero'

  const [tables, setTables] = useState<Table[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [selectedTableId, setSelectedTableId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [now, setNow] = useState(Date.now())
  const isLoadingData = useRef(false)

  const loadData = useCallback(async () => {
    if (isLoadingData.current) return

    isLoadingData.current = true

    try {
      setError('')

      const [tablesData, ordersData] = await Promise.all([
        getTables(),
        getOrders(),
      ])

      setTables(tablesData)
      setOrders(ordersData)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo cargar la ocupación de las mesas',
      )
    } finally {
      isLoadingData.current = false
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()

    const refreshInterval = window.setInterval(() => {
      void loadData()
    }, 15000)

    const clockInterval = window.setInterval(() => {
      setNow(Date.now())
    }, 60000)

    return () => {
      window.clearInterval(refreshInterval)
      window.clearInterval(clockInterval)
    }
  }, [loadData])

  const activeTables = useMemo(
    () =>
      tables
        .filter((table) => table.is_active)
        .sort((a, b) =>
          a.name.localeCompare(b.name, undefined, {
            numeric: true,
            sensitivity: 'base',
          })
        ),
    [tables],
  )

  const selectedTable = activeTables.find(
    (table) => table.id === selectedTableId,
  ) ?? null

  const selectedOrder = selectedTable?.active_order
    ? orders.find(
        (order) => order.id === selectedTable.active_order?.id,
      ) ?? null
    : null

  const occupiedCount = activeTables.filter(
    (table) => table.is_occupied,
  ).length

  const availableCount = activeTables.length - occupiedCount

  const handleCreateOrder = () => {
    if (!selectedTable || selectedTable.is_occupied) return

    navigate('/pedidos', {
      state: {
        mode: 'create',
        tableId: selectedTable.id,
      },
    })
  }

  const handleEditOrder = () => {
    if (
      !selectedOrder ||
      selectedOrder.payment_status === 'paid' ||
      selectedOrder.status !== 'pending'
    ) {
      return
    }

    navigate('/pedidos', {
      state: {
        mode: 'edit',
        orderId: selectedOrder.id,
      },
    })
  }

  const handlePayOrder = () => {
    if (
      !selectedOrder ||
      selectedOrder.payment_status === 'paid' ||
      selectedOrder.status === 'cancelled'
    ) {
      return
    }

    navigate('/pedidos', {
      state: {
        mode: 'payment',
        orderId: selectedOrder.id,
      },
    })
  }

  const handlePrintPreBill = () => {
    if (!selectedOrder) return
    window.print()
  }

  return (
    <div className="page table-occupancy-page">
      <PageHeader
        eyebrow="GESTIÓN DEL RESTAURANTE"
        title="Ocupación de mesas"
        description="Consulta las mesas disponibles y los pedidos activos."
        action={
          <Button variant="secondary" onClick={loadData}>
            Actualizar
          </Button>
        }
      />

      {error && (
        <div className="error-message">
          {error}
          <Button variant="secondary" onClick={loadData}>
            Reintentar
          </Button>
        </div>
      )}

      <section className="occupancy-summary">
        <article className="occupancy-summary-card">
          <span>Mesas activas</span>
          <strong>{activeTables.length}</strong>
        </article>

        <article className="occupancy-summary-card available">
          <span>Disponibles</span>
          <strong>{availableCount}</strong>
        </article>

        <article className="occupancy-summary-card occupied">
          <span>Ocupadas</span>
          <strong>{occupiedCount}</strong>
        </article>
      </section>

      <div className="occupancy-layout">
        <section className="occupancy-tables-section">
          <div className="occupancy-section-heading">
            <div>
              <h2>Mesas</h2>
              <p>Selecciona una mesa para consultar sus detalles.</p>
            </div>
            <span>{activeTables.length} mesas</span>
          </div>

          {loading ? (
            <p className="occupancy-message">Cargando mesas...</p>
          ) : activeTables.length === 0 ? (
            <p className="occupancy-message">
              No hay mesas activas disponibles.
            </p>
          ) : (
            <div className="occupancy-table-grid">
              {activeTables.map((table) => (
                <button
                  key={table.id}
                  type="button"
                  className={[
                    'occupancy-table',
                    table.is_occupied ? 'is-occupied' : 'is-available',
                    selectedTableId === table.id ? 'is-selected' : '',
                  ].join(' ')}
                  onClick={() => setSelectedTableId(table.id)}
                >
                  <span className="occupancy-table-icon">
                    {table.is_occupied ? '●' : '○'}
                  </span>
                  <strong>{table.name}</strong>
                  <span>
                    {table.is_occupied ? 'Ocupada' : 'Disponible'}
                  </span>
                  {table.active_order && (
                    <small>
                      Pedido #{table.active_order.id}
                    </small>
                  )}
                </button>
              ))}
            </div>
          )}
        </section>

        
        {selectedTable && (
          <Drawer
            open={!!selectedTable}
            onClose={() => setSelectedTableId(null)}
            title={`Detalles de ${selectedTable.name}`}
            className="occupancy-details"
          >
            <div className="occupancy-details-content">
              <span className="occupancy-details-eyebrow">
                MESA SELECCIONADA
              </span>

              {selectedTable.is_occupied ? (
                selectedOrder ? (
                  <div className="occupancy-order-details">
                    <div className="occupancy-order-heading">
                      <strong>Pedido #{selectedOrder.id}</strong>
                      <span className={`status ${selectedOrder.status}`}>
                        {getOrderStatusLabel(selectedOrder.status)}
                      </span>
                    </div>

                    <div className="occupancy-order-meta">
                      <div>
                        <span>Atendido por</span>
                        <strong>{selectedOrder.user?.name ?? 'No disponible'}</strong>
                      </div>
                      <div>
                        <span>Registrado</span>
                        <strong>{formatDate(selectedOrder.created_at)}</strong>
                      </div>
                      <div>
                        <span>Tiempo transcurrido</span>
                        <strong>{getElapsedTime(selectedOrder.created_at, now)}</strong>
                      </div>
                      <div>
                        <span>Pago</span>
                        <strong>
                          {selectedOrder.payment_status === 'paid'
                            ? 'Pagado'
                            : 'Pendiente'}
                        </strong>
                      </div>
                    </div>

                    <div className="occupancy-order-items">
                      <h3>Productos del pedido</h3>

                      {selectedOrder.items.map((item) => (
                        <div className="occupancy-order-item" key={item.id}>
                          <div>
                            <strong>{item.product?.name ?? 'Producto no disponible'}</strong>
                            <span>
                              {item.quantity} × {formatCurrency(item.unit_price)}
                            </span>
                          </div>
                          <strong>{formatCurrency(item.subtotal)}</strong>
                        </div>
                      ))}
                    </div>

                    <div className="occupancy-order-total">
                      <span>Total del pedido</span>
                      <strong>{formatCurrency(selectedOrder.total)}</strong>
                    </div>

                    <div className="occupancy-details-actions">
                      {canPayOrders &&
                        selectedOrder.payment_status === 'pending' &&
                        selectedOrder.status !== 'cancelled' && (
                          <Button onClick={handlePayOrder}>
                            Cobrar pedido
                          </Button>
                        )}
                        
                      {canEditOrders &&
                        selectedOrder.payment_status === 'pending' &&
                        selectedOrder.status === 'pending' && (
                          <Button onClick={handleEditOrder}>
                            Editar pedido en POS
                          </Button>
                        )}

                      <Button
                        variant="secondary"
                        onClick={handlePrintPreBill}
                      >
                        Imprimir pre-cuenta
                      </Button>

                      <Button variant="secondary" disabled>
                        Transferir mesa · Próximamente
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="occupancy-message">
                    No se encontró el detalle del pedido activo. Actualiza la
                    información para volver a consultarlo.
                  </p>
                )
              ) : (
                <div className="occupancy-empty-table">
                  <span className="occupancy-available-indicator">
                    Disponible
                  </span>
                  <p>
                    Esta mesa está libre y puede recibir un nuevo pedido.
                  </p>
                  <Button onClick={handleCreateOrder}>
                    Crear pedido en POS
                  </Button>
                </div>
              )}
            </div>
          </Drawer>
        )}

      </div>

      {selectedOrder && (
        <section className="occupancy-print-only">
          <h1>EL RODEO</h1>
          <h2>Pre-cuenta · Mesa {selectedTable?.name}</h2>
          <p>Pedido #{selectedOrder.id}</p>
          <p>Fecha: {formatDate(selectedOrder.created_at)}</p>
          <hr />
          {selectedOrder.items.map((item) => (
            <div key={item.id}>
              {item.quantity} × {item.product?.name ?? 'Producto'} —{' '}
              {formatCurrency(item.subtotal)}
            </div>
          ))}
          <hr />
          <h3>Total: {formatCurrency(selectedOrder.total)}</h3>
          <p>Documento informativo. No constituye comprobante de pago.</p>
        </section>
      )}
    </div>
  )
}

export default TableOccupancy
