import Drawer from '../../../components/ui/Drawer'
import calculateExpectedCash from '../utils/calculateExpectedCash'
import type {
  CashRegister,
  CashMovement,
  CashRegisterPayment,
} from '../types/cashRegister'
import './CashRegisterDetail.css'

interface CashRegisterDetailProps {
  open: boolean
  onClose: () => void
  register: CashRegister | null
  loading: boolean
  error: string
}

function formatCurrency(value: string | number | null): string {
  return new Intl.NumberFormat('es-BO', {
    style: 'currency',
    currency: 'BOB',
    minimumFractionDigits: 2,
  }).format(Number(value ?? 0))
}

function formatDate(value: string | null): string {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('es-BO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function getPaymentMethodLabel(method: CashRegisterPayment['method']) {
  const labels = {
    cash: 'Efectivo',
    qr: 'QR',
    card: 'Tarjeta',
  }

  return labels[method]
}

function getMovementTypeLabel(type: CashMovement['type']) {
  const labels = {
    income: 'Ingreso',
    withdrawal: 'Retiro',
    expense: 'Gasto',
  }

  return labels[type]
}

function CashRegisterDetail({
  open,
  onClose,
  register,
  loading,
  error,
}: CashRegisterDetailProps) {
  const expectedCash = register
    ? register.is_open
      ? calculateExpectedCash(
          register.opening_amount,
          register.payments,
          register.movements
        ) / 100
      : register.expected_cash
    : null

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={register ? `Detalle de caja #${register.id}` : 'Detalle de caja'}
      className="cash-register-detail-drawer"
    >
      {loading ? (
        <p className="cash-register-detail-message">
          Cargando detalle de caja...
        </p>
      ) : error ? (
        <p className="cash-register-detail-error" role="alert">
          {error}
        </p>
      ) : !register ? (
        <p className="cash-register-detail-message">
          No hay información de caja disponible.
        </p>
      ) : (
        <div className="cash-register-detail">
          <div className="cash-register-detail-status">
            <span
              className={`cash-register-history-status ${
                register.is_open ? 'is-open' : 'is-closed'
              }`}
            >
              {register.is_open ? 'Abierta' : 'Cerrada'}
            </span>
            <span>
              Responsable: {register.user?.name ?? 'No disponible'}
            </span>
          </div>

          <section className="cash-register-detail-section">
            <h3>Información del turno</h3>

            <div className="cash-register-detail-grid">
              <article>
                <span>Apertura</span>
                <strong>{formatDate(register.opened_at)}</strong>
              </article>

              <article>
                <span>Cierre</span>
                <strong>{formatDate(register.closed_at)}</strong>
              </article>

              <article>
                <span>Monto inicial</span>
                <strong>{formatCurrency(register.opening_amount)}</strong>
              </article>

              <article>
                <span>Efectivo esperado</span>
                <strong>{formatCurrency(expectedCash)}</strong>
              </article>

              <article>
                <span>Efectivo contado</span>
                <strong>{formatCurrency(register.counted_cash)}</strong>
              </article>

              <article>
                <span>Diferencia</span>
                <strong>{formatCurrency(register.difference)}</strong>
              </article>
            </div>
          </section>

          <section className="cash-register-detail-section">
            <h3>Pagos ({register.payments?.length ?? 0})</h3>

            {!register.payments?.length ? (
              <p className="cash-register-detail-empty">
                No hay pagos registrados en esta caja.
              </p>
            ) : (
              <div className="cash-register-detail-list">
                {register.payments.map((payment) => (
                  <article
                    key={payment.id}
                    className="cash-register-detail-item"
                  >
                    <div>
                      <strong>Pedido #{payment.order_id}</strong>
                      <span>
                        {getPaymentMethodLabel(payment.method)} ·{' '}
                        {formatDate(payment.paid_at)}
                      </span>
                      <small>
                        {payment.user?.name ?? 'Usuario no disponible'}
                      </small>
                    </div>

                    <strong>
                      {formatCurrency(payment.amount)}
                    </strong>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="cash-register-detail-section">
            <h3>Movimientos ({register.movements?.length ?? 0})</h3>

            {!register.movements?.length ? (
              <p className="cash-register-detail-empty">
                No hay movimientos manuales registrados.
              </p>
            ) : (
              <div className="cash-register-detail-list">
                {register.movements.map((movement) => (
                  <article
                    key={movement.id}
                    className="cash-register-detail-item"
                  >
                    <div>
                      <strong>{movement.concept}</strong>
                      <span>
                        {getMovementTypeLabel(movement.type)} ·{' '}
                        {formatDate(movement.occurred_at)}
                      </span>
                      <small>
                        {movement.user?.name ?? 'Usuario no disponible'}
                      </small>
                    </div>

                    <strong
                      className={
                        movement.type === 'income'
                          ? 'is-income'
                          : 'is-expense'
                      }
                    >
                      {movement.type === 'income' ? '+' : '-'}
                      {formatCurrency(movement.amount)}
                    </strong>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </Drawer>
  )
}

export default CashRegisterDetail
