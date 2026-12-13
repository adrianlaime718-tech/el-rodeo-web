import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import PaymentForm from './components/PaymentForm'
import OrderCard from './components/OrderCard'
import Modal from '../../components/ui/Modal'
import OrderPOS from './components/OrderPOS'
import PageHeader from '../../components/ui/PageHeader'

import useOrders from './hooks/useOrders'
import useOrderForm from './hooks/useOrderForm'
import useOrderPayment from './hooks/useOrderPayment'

import type { Order } from '../../types/order'

import './Orders.css'
import Button from '../../components/ui/Button'

interface AuthUser {
  id: number
  name: string
  email?: string
  role: string
}

function Orders() {

  const location = useLocation()
  const navigate = useNavigate()

  const [editingOrderId, setEditingOrderId] = useState<number | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')

  const [view, setView] = useState<'list' | 'pos' | 'payment'>('list')
  const [selectedPaymentOrder, setSelectedPaymentOrder] =
    useState<Order | null>(null)

  const storedUser = localStorage.getItem('user')

  let role = ''

  try {
    const user: AuthUser | null =
      storedUser ? JSON.parse(storedUser) : null

    role = user?.role ?? ''
  } catch {
    role = ''
  }

  const canCreate =
    role === 'admin' ||
    role === 'mesero' ||
    role === 'cajero'

  const {
    orders,
    products,
    tables,
    loading,
    error,
    setError,
    createNewOrder,
    updateExistingOrder,
    removeOrder,
    refreshOrders,
  } = useOrders(role)

  const {
    showPaymentForm,
    paymentOrder,
    paymentMethod,
    receivedAmount,
    processingPayment,
    setShowPaymentForm,
    setPaymentOrder,
    setPaymentMethod,
    setReceivedAmount,
    handleOpenPayment,
    handleRegisterPayment,
  } = useOrderPayment(role, setError, refreshOrders)

  const {
    formData,
    setFormData,
    resetFormData,
    handleFormChange,
    handleItemChange,
    getFormTotal,
    validateItems,
  } = useOrderForm(products)

  useEffect(() => {
    const navigationState = location.state as {
      mode?: string
      tableId?: number
      orderId?: number
    } | null

    if (navigationState?.mode === 'create') {
      if (!navigationState.tableId) return

      resetFormData()

      setFormData((current) => ({
        ...current,
        type: 'mesa',
        table_id: String(navigationState.tableId),
        customer_name: '',
      }))

      setEditingOrderId(null)
      setError('')
      setView('pos')

      navigate(`${location.pathname}${location.search}`, {
        replace: true,
        state: null,
      })

      return
    }

    if (
      navigationState?.mode !== 'edit' &&
      navigationState?.mode !== 'payment'
    ) {
      return
    }

    if (loading) return

    const order = orders.find(
      (current) => current.id === navigationState.orderId
    )

    if (navigationState.mode === 'payment') {
      const canPay = role === 'admin' || role === 'cajero'

      if (
        !order ||
        !canPay ||
        order.payment_status !== 'pending' ||
        order.status === 'cancelled'
      ) {
        setError(
          'Este pedido no existe o ya no cumple las condiciones para cobrarlo.'
        )

        navigate(`${location.pathname}${location.search}`, {
          replace: true,
          state: null,
        })

        return
      }

      setSelectedPaymentOrder(order)
      setEditingOrderId(null)
      setError('')
      setView('payment')

      navigate(`${location.pathname}${location.search}`, {
        replace: true,
        state: null,
      })

      return
    }

    const canEdit =
      role === 'admin' ||
      role === 'mesero' ||
      role === 'cajero'

    if (
      !order ||
      !canEdit ||
      order.payment_status !== 'pending' ||
      order.status !== 'pending'
    ) {
      setError(
        'Este pedido no existe o ya no cumple las condiciones para editarse.'
      )

      navigate(`${location.pathname}${location.search}`, {
        replace: true,
        state: null,
      })

      return
    }

    setFormData({
      type: order.type === 'para_llevar' ? 'para_llevar' : 'mesa',
      table_id: order.table?.id ? String(order.table.id) : '',
      customer_name: order.customer_name ?? '',
      items: order.items.map((item) => ({
        product_id: item.product ? String(item.product.id) : '',
        quantity: String(item.quantity),
      })),
    })

    setEditingOrderId(order.id)
    setError('')
    setView('pos')

    navigate(`${location.pathname}${location.search}`, {
      replace: true,
      state: null,
    })
  }, [
    location.key,
    location.pathname,
    location.search,
    location.state,
    loading,
    orders,
    role,
    navigate,
    resetFormData,
    setFormData,
    setError,
  ])


  const resetForm = () => {
    resetFormData()
    setEditingOrderId(null)
    setSelectedPaymentOrder(null)
    setShowPaymentForm(false)
    setPaymentOrder(null)
    setPaymentMethod('cash')
    setReceivedAmount('')
    setView('list')
    setError('')
  }

  const handleAddProductToPOS = (productId: string) => {
    setFormData((current) => {
      const existingIndex = current.items.findIndex(
        (item) => item.product_id === productId
      )

      // Si el formulario todavía tiene su fila inicial vacía,
      // la reutilizamos para el primer producto.
      if (
        current.items.length === 1 &&
        !current.items[0].product_id
      ) {
        return {
          ...current,
          items: [{ product_id: productId, quantity: '1' }],
        }
      }

      // Si el producto ya está en el carrito, aumentamos su cantidad.
      if (existingIndex !== -1) {
        return {
          ...current,
          items: current.items.map((item, index) =>
            index === existingIndex
              ? {
                  ...item,
                  quantity: String(Number(item.quantity) + 1),
                }
              : item
          ),
        }
      }

      return {
        ...current,
        items: [
          ...current.items,
          { product_id: productId, quantity: '1' },
        ],
      }
    })
  }

  const handleRemovePOSItem = (index: number) => {
    setFormData((current) => ({
      ...current,
      items: current.items.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }))
  }

  const handleSaveOrder = async () => {
    setError('')

    /*
     * CREAR PEDIDO
     */
    if (editingOrderId === null) {
      if (!validateItems(setError)) {
        return
      }

      if (
        formData.type === 'mesa' &&
        !formData.table_id
      ) {
        setError('Selecciona una mesa.')
        return
      }

      if (
        formData.type === 'para_llevar' &&
        !formData.customer_name.trim()
      ) {
        setError('Ingresa el nombre del cliente.')
        return
      }

      try {
        await createNewOrder({
          type: formData.type,
          table_id:
            formData.type === 'mesa'
              ? Number(formData.table_id)
              : null,
          customer_name:
            formData.type === 'para_llevar'
              ? formData.customer_name.trim()
              : null,
          items: formData.items.map((item) => ({
            product_id: Number(item.product_id),
            quantity: Number(item.quantity),
          })),
        })

        resetForm()
      } catch {
        setError('No se pudo crear el pedido.')
      }

      return
    }

        /*
     * EDITAR PEDIDO
     *
     * Solo se modifican los productos y sus cantidades.
     * El estado de preparación se gestiona por producto desde Cocina.
     */

    try {
      const currentOrder = orders.find(
        (order) => order.id === editingOrderId
      )

      if (!currentOrder) {
        setError('No se encontró el pedido.')
        return
      }

      const canUpdateItems =
        (role === 'admin' || role === 'mesero' || role === 'cajero') &&
        currentOrder.payment_status === 'pending' &&
        currentOrder.status === 'pending'

      if (canUpdateItems) {
        if (!validateItems(setError)) return

        const itemsToUpdate = formData.items.map((item) => ({
          product_id: Number(item.product_id),
          quantity: Number(item.quantity),
        }))

        await updateExistingOrder(editingOrderId, itemsToUpdate)
      }

      resetForm()
    } catch {
      setError('No se pudo actualizar el pedido.')
    }
  }

  const handleDeleteOrder = async (order: Order) => {
    const confirmed = window.confirm(
      `¿Estás seguro de eliminar el pedido #${order.id}?`
    )

    if (!confirmed) {
      return
    }

    try {
      await removeOrder(order.id)
      setError('')
    } catch {
      setError('No se pudo eliminar el pedido.')
    }
  }

  const handleEditOrder = (order: Order) => {
    const canEdit =
      (role === 'admin' || role === 'mesero' || role === 'cajero') &&
      order.payment_status === 'pending' &&
      order.status === 'pending'

    if (!canEdit) {
      setError('Este pedido ya no puede ser modificado.')
      return
    }

    setFormData({
      type: order.type === 'para_llevar' ? 'para_llevar' : 'mesa',
      table_id: order.table?.id ? String(order.table.id) : '',
      customer_name: order.customer_name ?? '',
      items: order.items.map((item) => ({
        product_id: item.product ? String(item.product.id) : '',
        quantity: String(item.quantity),
      })),
    })

    setEditingOrderId(order.id)
    setError('')
    setView('pos')
  }

  const handleOpenPaymentPOS = (order: Order) => {
    if (role !== 'admin' && role !== 'cajero') return
    if (order.payment_status === 'paid') return
    if (order.status === 'cancelled') return

    setSelectedPaymentOrder(order)
    setError('')
    setView('payment')
  }

  const handleRegisterPaymentFromPOS = async () => {
    const success = await handleRegisterPayment()

    if (success && view === 'payment') {
      setSelectedPaymentOrder(null)
      setEditingOrderId(null)
      setView('list')
    }
  }

  const isEditing = editingOrderId !== null

  const activeOrdersCount = orders.filter(
    (order) =>
      order.status === 'pending' ||
      order.status === 'confirmed'
  ).length

  const completedOrdersCount = orders.filter(
    (order) => order.status === 'completed'
  ).length

  const cancelledOrdersCount = orders.filter(
    (order) => order.status === 'cancelled'
  ).length

  const unpaidOrdersCount = orders.filter(
    (order) =>
      order.payment_status === 'pending' &&
      order.status !== 'cancelled'
  ).length

  const filteredOrders = orders.filter((order) => {
    const search = searchTerm.toLowerCase().trim()

    const matchesSearch =
      !search ||
      String(order.id).includes(search) ||
      (order.table?.name ?? '').toLowerCase().includes(search) ||
      (order.customer_name ?? '').toLowerCase().includes(search) ||
      (order.user?.name ?? '').toLowerCase().includes(search) ||
      order.items.some((item) =>
        (item.product?.name ?? '').toLowerCase().includes(search)
      )

    const matchesStatus =
      statusFilter === 'all' ||
      order.status === statusFilter

    const matchesPayment =
      paymentFilter === 'all' ||
      order.payment_status === paymentFilter

    const matchesType =
      typeFilter === 'all' ||
      order.type === typeFilter

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPayment &&
      matchesType
    )
  })

  if (view === 'pos' || view === 'payment') {
    return (
      <>
        <OrderPOS
          isEditing={isEditing}
          orderId={editingOrderId}
          products={products}
          tables={tables}
          formData={formData}
          error={error}
          onTypeChange={(type) => {
            setFormData((current) => ({
              ...current,
              type,
              table_id: type === 'mesa' ? current.table_id : '',
              customer_name:
                type === 'para_llevar' ? current.customer_name : '',
            }))
          }}
          onTableChange={(value) =>
            handleFormChange('table_id', value)
          }
          onCustomerChange={(value) =>
            handleFormChange('customer_name', value)
          }
          onAddProduct={handleAddProductToPOS}
          onQuantityChange={(index, value) =>
            handleItemChange(index, 'quantity', value)
          }
          onRemoveItem={handleRemovePOSItem}
          getFormTotal={getFormTotal}
          onCancel={resetForm}
          onSave={handleSaveOrder}
          isPaymentMode={view === 'payment'}
          paymentOrder={selectedPaymentOrder}
          onPay={handleOpenPayment}
        />

        {showPaymentForm && paymentOrder && (
          <Modal
            title={`Cobrar pedido #${paymentOrder.id}`}
            closeDisabled={processingPayment}
            onClose={() => {
              setShowPaymentForm(false)
              setPaymentOrder(null)
              setReceivedAmount('')
              setError('')
            }}
          >
            {error && (
              <p className="error-message">{error}</p>
            )}

            <PaymentForm
              order={paymentOrder}
              paymentMethod={paymentMethod}
              receivedAmount={receivedAmount}
              processingPayment={processingPayment}
              onMethodChange={setPaymentMethod}
              onReceivedAmountChange={setReceivedAmount}
              onCancel={() => {
                setShowPaymentForm(false)
                setPaymentOrder(null)
                setReceivedAmount('')
                setError('')
              }}
              onSubmit={handleRegisterPaymentFromPOS}
            />
          </Modal>
        )}
      </>
    )
  }

  return (
    <section className="page orders">
      <PageHeader
        eyebrow="GESTIÓN DE PEDIDOS"
        title="Pedidos"
        description="Administra los pedidos registrados en el restaurante."
        action={
          canCreate ? (
            <Button
              type="button"
              onClick={() => {
                resetFormData()
                setEditingOrderId(null)
                setError('')
                setView('pos')
              }}
            >
              + Nuevo pedido
            </Button>
          ) : undefined
        }
      />

      {!loading && (
        <div className="orders-summary">
          <div className="orders-summary-card">
            <span className="orders-summary-label">
              Pedidos activos
            </span>
            <strong>{activeOrdersCount}</strong>
            <small>Pendientes y confirmados</small>
          </div>

          <div className="orders-summary-card">
            <span className="orders-summary-label">
              Por cobrar
            </span>
            <strong>{unpaidOrdersCount}</strong>
            <small>Pedidos sin pago registrado</small>
          </div>

          <div className="orders-summary-card">
            <span className="orders-summary-label">
              Completados
            </span>
            <strong>{completedOrdersCount}</strong>
            <small>Preparación finalizada</small>
          </div>

          <div className="orders-summary-card">
            <span className="orders-summary-label">
              Cancelados
            </span>
            <strong>{cancelledOrdersCount}</strong>
            <small>Pedidos cancelados</small>
          </div>
        </div>
      )}

      {!loading && (
        <div className="orders-filters">
          <div className="orders-search">
            <label htmlFor="orders-search">
              Buscar pedidos
            </label>

            <input
              id="orders-search"
              type="text"
              placeholder="N.º, mesa, cliente, producto..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
            />
          </div>

          <div className="orders-filter-group">
            <label htmlFor="orders-status-filter">
              Preparación
            </label>

            <select
              id="orders-status-filter"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="all">Todos los estados</option>
              <option value="pending">Pendientes</option>
              <option value="confirmed">Confirmados</option>
              <option value="completed">Completados</option>
              <option value="cancelled">Cancelados</option>
            </select>
          </div>

          <div className="orders-filter-group">
            <label htmlFor="orders-payment-filter">
              Pago
            </label>

            <select
              id="orders-payment-filter"
              value={paymentFilter}
              onChange={(event) =>
                setPaymentFilter(event.target.value)
              }
            >
              <option value="all">Todos los pagos</option>
              <option value="pending">Pendientes de pago</option>
              <option value="paid">Pagados</option>
            </select>
          </div>

          <div className="orders-filter-group">
            <label htmlFor="orders-type-filter">
              Tipo
            </label>

            <select
              id="orders-type-filter"
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value)
              }
            >
              <option value="all">Todos los tipos</option>
              <option value="mesa">Mesa</option>
              <option value="para_llevar">Para llevar</option>
            </select>
          </div>

          <Button
            type="button"
            variant='secondary'
            // className="btn-secondary orders-clear-filters"
            onClick={() => {
              setSearchTerm('')
              setStatusFilter('all')
              setPaymentFilter('all')
              setTypeFilter('all')
            }}
          >
            Limpiar
          </Button>
        </div>
      )}

      {showPaymentForm && paymentOrder && (
        <Modal
          title={`Cobrar pedido #${paymentOrder.id}`}
          closeDisabled={processingPayment}
          onClose={() => {
            setShowPaymentForm(false)
            setPaymentOrder(null)
            setReceivedAmount('')
            setError('')
          }}
        >
          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          <PaymentForm
            order={paymentOrder}
            paymentMethod={paymentMethod}
            receivedAmount={receivedAmount}
            processingPayment={processingPayment}
            onMethodChange={setPaymentMethod}
            onReceivedAmountChange={setReceivedAmount}
            onCancel={() => {
              setShowPaymentForm(false)
              setPaymentOrder(null)
              setReceivedAmount('')
              setError('')
            }}
            onSubmit={handleRegisterPayment}
          />
        </Modal>
      )}

      {loading && (
        <p>Cargando pedidos...</p>
      )}

      {error && !showPaymentForm && (
        <p className="error-message">
          {error}
        </p>
      )}

      {!loading && !error && (
        <div className="orders-grid">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              role={role}
              onPay={handleOpenPaymentPOS}
              onEdit={handleEditOrder}
              onDelete={handleDeleteOrder}
            />
          ))}

          {filteredOrders.length === 0 && (
            <div className="orders-empty">
              {orders.length === 0
                ? 'No hay pedidos registrados.'
                : 'No se encontraron pedidos con esos filtros.'}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default Orders
