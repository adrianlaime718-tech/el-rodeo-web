import type { Order } from '../../../types/order'
import Button from '../../../components/ui/Button'
import './PaymentForm.css'

interface PaymentFormProps {
  order: Order
  paymentMethod: 'cash' | 'qr' | 'card'
  receivedAmount: string
  processingPayment: boolean
  onMethodChange: (method: 'cash' | 'qr' | 'card') => void
  onReceivedAmountChange: (amount: string) => void
  onCancel: () => void
  onSubmit: () => void
}

function PaymentForm({
  order,
  paymentMethod,
  receivedAmount,
  processingPayment,
  onMethodChange,
  onReceivedAmountChange,
  onCancel,
  onSubmit,
}: PaymentFormProps) {
  const total = Number(order.total)
  const received = Number(receivedAmount)
  const change = received - total

  const methods = [
    {
      id: 'cash' as const,
      icon: '💵',
      title: 'Efectivo',
      description: 'Pago en efectivo',
    },
    {
      id: 'qr' as const,
      icon: '▦',
      title: 'Código QR',
      description: 'Pago mediante QR',
    },
    {
      id: 'card' as const,
      icon: '💳',
      title: 'Tarjeta',
      description: 'Débito o crédito',
    },
  ]

  return (
    <div className="payment-form">
      <div className="payment-summary">
        <div>
          <span className="payment-summary-label">TOTAL A COBRAR</span>
          <strong>Bs. {total.toFixed(2)}</strong>
          <small>Pedido #{order.id}</small>
        </div>
        <span className="payment-summary-icon" aria-hidden="true">
          $
        </span>
      </div>

      <section className="payment-method-section">
        <h3>Método de pago</h3>
        <p className="payment-description">
          Selecciona cómo realizará el pago el cliente.
        </p>

        <div className="payment-methods">
          {methods.map((method) => (
            <button
              key={method.id}
              type="button"
              className={`payment-method ${
                paymentMethod === method.id ? 'selected' : ''
              }`}
              aria-pressed={paymentMethod === method.id}
              onClick={() => onMethodChange(method.id)}
              disabled={processingPayment}
            >
              <span className="payment-method-icon" aria-hidden="true">
                {method.icon}
              </span>
              <strong>{method.title}</strong>
              <small>{method.description}</small>
              <span className="payment-method-check" aria-hidden="true">
                ✓
              </span>
            </button>
          ))}
        </div>
      </section>

      {paymentMethod === 'cash' && (
        <section className="payment-cash-section form-field">
          <label className="form-label" htmlFor="payment-received">
            Dinero recibido <span>(Bs.)</span>
          </label>

          <input
            className="form-control"
            id="payment-received"
            type="number"
            min={total}
            step="0.01"
            placeholder="Ej. 100.00"
            value={receivedAmount}
            onChange={(event) =>
              onReceivedAmountChange(event.target.value)
            }
            disabled={processingPayment}
          />

          {receivedAmount !== '' && (
            <div
              className={`payment-change ${
                change >= 0 ? 'valid' : 'invalid'
              }`}
            >
              <span>
                {change >= 0 ? 'Cambio a devolver' : 'Falta por cobrar'}
              </span>
              <strong>
                Bs. {Math.abs(change).toFixed(2)}
              </strong>
            </div>
          )}
        </section>
      )}

      {paymentMethod === 'qr' && (
        <div className="payment-method-notice">
          <span aria-hidden="true">▦</span>
          <p>
            Verifica que el cliente haya realizado el pago mediante QR
            antes de confirmar la operación.
          </p>
        </div>
      )}

      {paymentMethod === 'card' && (
        <div className="payment-method-notice">
          <span aria-hidden="true">💳</span>
          <p>
            Verifica que la transacción con tarjeta haya sido aprobada
            antes de confirmar el pago.
          </p>
        </div>
      )}

      <div className="payment-form-actions form-actions">
        <Button
          variant="secondary"
          onClick={onCancel}
          disabled={processingPayment}
        >
          Cancelar
        </Button>

        <Button
          variant="dark"
          onClick={onSubmit}
          disabled={processingPayment}
        >
          {processingPayment ? 'Procesando...' : 'Confirmar pago'}
        </Button>
      </div>
    </div>
  )
}

export default PaymentForm
