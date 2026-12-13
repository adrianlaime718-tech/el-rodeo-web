import { useState } from 'react'

import { registerPayment } from '../../../services/api'
import type { Order } from '../../../types/order'

interface PaymentData {
  method: 'cash' | 'qr' | 'card'
  received_amount?: number
}

function useOrderPayment(
  role: string,
  setError: (message: string) => void,
  refreshOrders: () => Promise<void>
) {
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [paymentOrder, setPaymentOrder] = useState<Order | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<
    'cash' | 'qr' | 'card'
  >('cash')
  const [receivedAmount, setReceivedAmount] = useState('')
  const [processingPayment, setProcessingPayment] = useState(false)

  const handleOpenPayment = (order: Order) => {
    if (role !== 'admin' && role !== 'cajero') {
      return
    }

    if (order.payment_status === 'paid') {
      return
    }

    if (order.status === 'cancelled') {
      setError('No se puede cobrar un pedido cancelado.')
      return
    }

    setPaymentOrder(order)
    setPaymentMethod('cash')
    setReceivedAmount('')
    setShowPaymentForm(true)
    setError('')
  }

  const handleRegisterPayment = async (): Promise<boolean> => {
    if (!paymentOrder || processingPayment) {
      return false
    }

    setError('')

    const paymentData: PaymentData = {
      method: paymentMethod,
    }

    if (paymentMethod === 'cash') {
      const received = Number(receivedAmount)

      if (
        !receivedAmount.trim() ||
        !Number.isFinite(received) ||
        received <= 0
      ) {
        setError('Ingresa un monto recibido válido.')
        return false
      }

      if (received < Number(paymentOrder.total)) {
        setError('El dinero recibido no alcanza para cubrir el pedido.')
        return false
      }

      paymentData.received_amount = received
    }

    try {
      setProcessingPayment(true)

      await registerPayment(paymentOrder.id, paymentData)

      setShowPaymentForm(false)
      setPaymentOrder(null)
      setReceivedAmount('')

      try {
        await refreshOrders()
      } catch {
        setError(
          'El pago se registró correctamente, pero no se pudieron actualizar los pedidos. Recarga la página.'
        )
      }

      return true
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo registrar el pago.'
      )

      return false
    } finally {
      setProcessingPayment(false)
    }
  }

  return {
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
  }
}

export default useOrderPayment
