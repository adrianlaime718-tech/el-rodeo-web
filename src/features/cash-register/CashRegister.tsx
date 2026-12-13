import { useState } from 'react'

import useCashRegister from './hooks/useCashRegister'
import calculateExpectedCash from './utils/calculateExpectedCash'
import CashRegisterHistory from './components/CashRegisterHistory'
import CashRegisterDetail from './components/CashRegisterDetail'
import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'

import type { User } from '../../types/user'
import type {
  CashRegister as CashRegisterData,
  CashRegisterPayment,
  CashMovement,
  CashMovementType,
} from './types/cashRegister'

import './CashRegister.css'

function getStoredUser(): Pick<User, 'id' | 'name' | 'role'> | null {
  const userData = localStorage.getItem('user')

  if (!userData) return null

  try {
    const user = JSON.parse(userData) as User

    if (
      typeof user.id !== 'number' ||
      typeof user.name !== 'string' ||
      !['admin', 'cajero'].includes(user.role)
    ) {
      return null
    }

    return {
      id: user.id,
      name: user.name,
      role: user.role,
    }
  } catch {
    return null
  }
}

function formatCurrency(value: string | number | null | undefined) {
  return new Intl.NumberFormat('es-BO', {
    style: 'currency',
    currency: 'BOB',
    minimumFractionDigits: 2,
  }).format(Number(value ?? 0))
}

type CashRegisterActivity = {
  id: string
  kind: 'payment' | 'movement'
  description: string
  detail: string
  amount: number
  date: string
  user: string
  method?: string
}

function getCashRegisterActivities(
  payments: CashRegisterPayment[] = [],
  movements: CashMovement[] = []
): CashRegisterActivity[] {
  const paymentActivities: CashRegisterActivity[] = payments.map(
    (payment) => ({
      id: `payment-${payment.id}`,
      kind: 'payment',
      description: `Pago del pedido #${payment.order_id}`,
      detail: `Pago mediante ${
        payment.method === 'cash'
          ? 'efectivo'
          : payment.method === 'qr'
            ? 'QR'
            : 'tarjeta'
      }`,
      amount: Number(payment.amount),
      date: payment.paid_at,
      user: payment.user?.name ?? 'Usuario desconocido',
      method: payment.method,
    })
  )

  const movementActivities: CashRegisterActivity[] = movements.map(
    (movement) => ({
      id: `movement-${movement.id}`,
      kind: 'movement',
      description: movement.concept,
      detail:
        movement.type === 'income'
          ? 'Ingreso de efectivo'
          : movement.type === 'withdrawal'
            ? 'Retiro de efectivo'
            : 'Gasto',
      amount: Number(movement.amount),
      date: movement.occurred_at,
      user: movement.user?.name ?? 'Usuario desconocido',
    })
  )

  return [...paymentActivities, ...movementActivities].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('es-BO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function CashRegister() {
  const [user] = useState(getStoredUser)

  const [openingAmount, setOpeningAmount] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [movementType, setMovementType] =
    useState<CashMovementType>('income')
  const [movementAmount, setMovementAmount] = useState('')
  const [movementConcept, setMovementConcept] = useState('')
  const [movementSaving, setMovementSaving] = useState(false)
  const [movementError, setMovementError] = useState('')
  const [movementSuccess, setMovementSuccess] = useState('')
  const [countedCash, setCountedCash] = useState('')
  const [closing, setClosing] = useState(false)
  const [closingError, setClosingError] = useState('')
  const [closedRegister, setClosedRegister] =
    useState<CashRegisterData | null>(null)
  const [historyDetailLoading, setHistoryDetailLoading] = useState(false)
  const [historyDetailError, setHistoryDetailError] = useState('')
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false)

  const {
    currentRegister,
    registers,
    selectedRegister,
    loading,
    error,
    openRegister,
    addMovement,
    closeRegister,
    loadRegisterDetail,
  } = useCashRegister(user ?? {
    id: 0,
    name: '',
    role: 'cajero',
  })

  const handleViewRegisterDetails = async (registerId: number) => {
    setHistoryDetailError('')
    setHistoryDetailLoading(true)
    setIsHistoryDrawerOpen(true)

    try {
      await loadRegisterDetail(registerId)
    } catch (err) {
      setHistoryDetailError(
        err instanceof Error
          ? err.message
          : 'No se pudo cargar el detalle de la caja.'
      )
    } finally {
      setHistoryDetailLoading(false)
    }
  }

  const expectedCash = currentRegister
    ? calculateExpectedCash(
        currentRegister.opening_amount,
        currentRegister.payments,
        currentRegister.movements
      )
    : 0

  const activities = currentRegister
    ? getCashRegisterActivities(
        currentRegister.payments,
        currentRegister.movements
      )
    : []

  const handleOpenRegister = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()
    setFormError('')

    const amount = Number(openingAmount)

    if (!openingAmount || !Number.isFinite(amount) || amount < 0) {
      setFormError('Ingresa un monto inicial válido.')
      return
    }

    setSaving(true)

    try {
      await openRegister(amount)
      setOpeningAmount('')
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'No se pudo abrir la caja.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleAddMovement = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()
    setMovementError('')
    setMovementSuccess('')

    const amount = Number(movementAmount)
    const concept = movementConcept.trim()

    if (!movementAmount || !Number.isFinite(amount) || amount <= 0) {
      setMovementError('Ingresa un importe mayor a cero.')
      return
    }

    if (!concept) {
      setMovementError('Ingresa el concepto del movimiento.')
      return
    }

    setMovementSaving(true)

    try {
      await addMovement(movementType, amount, concept)

      setMovementAmount('')
      setMovementConcept('')
      setMovementType('income')
      setMovementSuccess('Movimiento registrado correctamente.')
    } catch (err) {
      setMovementError(
        err instanceof Error
          ? err.message
          : 'No se pudo registrar el movimiento.'
      )
    } finally {
      setMovementSaving(false)
    }
  }

  const handleCloseRegister = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()
    setClosingError('')

    const amount = Number(countedCash)

    if (
      countedCash === '' ||
      !Number.isFinite(amount) ||
      amount < 0
    ) {
      setClosingError('Ingresa un monto contado válido.')
      return
    }

    const confirmed = window.confirm(
      '¿Estás seguro de cerrar tu caja? Esta operación no se puede deshacer.'
    )

    if (!confirmed) return

    setClosing(true)

    try {
      const result = await closeRegister(amount)

      setClosedRegister(result)
      setCountedCash('')
    } catch (err) {
      setClosingError(
        err instanceof Error
          ? err.message
          : 'No se pudo cerrar la caja.'
      )
    } finally {
      setClosing(false)
    }
  }

  if (!user) {
    return (
      <section className="page cash-register">
        <div className="cash-register-error">
          No se pudieron obtener los datos del usuario autenticado.
          Cierra sesión e inicia nuevamente.
        </div>
      </section>
    )
  }

  return (
    <section className="page cash-register">
      <PageHeader
        eyebrow="GESTIÓN DE EFECTIVO"
        title="Caja"
        description="Administra tu apertura, movimientos y cierre de caja."
      />

      {error && (
        <div className="cash-register-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="cash-register-loading">
          Cargando información de caja...
        </div>
      ) : closedRegister ? (
        <section className="cash-register-panel cash-register-closed">
          <div className="cash-register-closed-heading">
            <span className="cash-register-closed-icon">✓</span>
            <div>
              <h2>Caja cerrada correctamente</h2>
              <p>
                El arqueo quedó registrado y la caja ya no admite movimientos.
              </p>
            </div>
          </div>

          <div className="cash-register-stats">
            <article className="cash-register-stat">
              <span>Efectivo esperado</span>
              <strong>{formatCurrency(closedRegister.expected_cash)}</strong>
            </article>

            <article className="cash-register-stat">
              <span>Efectivo contado</span>
              <strong>{formatCurrency(closedRegister.counted_cash)}</strong>
            </article>

            <article className="cash-register-stat">
              <span>Diferencia</span>
              <strong>{formatCurrency(closedRegister.difference)}</strong>
              <small>
                {Number(closedRegister.difference ?? 0) > 0
                  ? 'Sobrante'
                  : Number(closedRegister.difference ?? 0) < 0
                    ? 'Faltante'
                    : 'Caja cuadrada'}
              </small>
            </article>
          </div>

          <p>Responsable: {closedRegister.user?.name ?? user.name}</p>

          {closedRegister.closed_at && (
            <p>Fecha de cierre: {formatDate(closedRegister.closed_at)}</p>
          )}

          <Button
            type="button"
            onClick={() => setClosedRegister(null)}
          >
            Continuar
          </Button>
        </section>
      ) : currentRegister ? (
        <>
          <div className="cash-register-status">
            <div>
              <span className="cash-register-status-label">
                CAJA ABIERTA
              </span>
              <h2>Turno en curso</h2>
              <p>
                Responsable: {user.name} · Abierta el{' '}
                {formatDate(currentRegister.opened_at)}
              </p>
            </div>

            <span className="cash-register-status-badge">
              Abierta
            </span>
          </div>

          <div className="cash-register-stats">
            <article className="cash-register-stat">
              <span>Saldo inicial</span>
              <strong>
                {formatCurrency(currentRegister.opening_amount)}
              </strong>
            </article>

            <article className="cash-register-stat">
              <span>Efectivo esperado</span>
              <strong>
                {formatCurrency(expectedCash / 100)}
              </strong>
            </article>
          </div>

          <section className="cash-register-panel">
            <h2>Registrar movimiento</h2>
            <p>
              Registra ingresos, retiros o gastos realizados durante tu turno.
            </p>

            <form onSubmit={handleAddMovement}>
              <div className="cash-register-field">
                <label htmlFor="movement-type">Tipo de movimiento</label>
                <select
                  id="movement-type"
                  value={movementType}
                  onChange={(event) =>
                    setMovementType(event.target.value as CashMovementType)
                  }
                >
                  <option value="income">Ingreso de efectivo</option>
                  <option value="withdrawal">Retiro de efectivo</option>
                  <option value="expense">Gasto</option>
                </select>
              </div>

              <div className="cash-register-field">
                <label htmlFor="movement-amount">Importe (Bs.)</label>
                <input
                  id="movement-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={movementAmount}
                  onChange={(event) => setMovementAmount(event.target.value)}
                  placeholder="Ej. 50.00"
                  required
                />
              </div>

              <div className="cash-register-field">
                <label htmlFor="movement-concept">Concepto</label>
                <input
                  id="movement-concept"
                  type="text"
                  maxLength={255}
                  value={movementConcept}
                  onChange={(event) => setMovementConcept(event.target.value)}
                  placeholder="Describe el motivo del movimiento"
                  required
                />
              </div>

              {movementError && (
                <div className="cash-register-error" role="alert">
                  {movementError}
                </div>
              )}

              {movementSuccess && (
                <p role="status">{movementSuccess}</p>
              )}

              <Button type="submit" disabled={movementSaving}>
                {movementSaving ? 'Registrando...' : 'Registrar movimiento'}
              </Button>
            </form>
          </section>

          <section className="cash-register-panel">
            <h2>Historial de actividad</h2>
            <p>Pagos y movimientos registrados durante tu turno.</p>

            {activities.length === 0 ? (
              <p className="cash-register-empty">
                Todavía no hay pagos ni movimientos registrados.
              </p>
            ) : (
              <div className="cash-register-activity-list">
                {activities.map((activity) => (
                  <article
                    key={activity.id}
                    className="cash-register-activity"
                  >
                    <div className="cash-register-activity-info">
                      <strong>{activity.description}</strong>
                      <span>{activity.detail}</span>
                      <small>
                        {formatDate(activity.date)} · {activity.user}
                      </small>
                    </div>

                    <strong
                      className={`cash-register-activity-amount ${
                        activity.kind === 'payment'
                          ? activity.method === 'cash'
                            ? 'is-income'
                            : 'is-neutral'
                          : activity.detail === 'Ingreso de efectivo'
                            ? 'is-income'
                            : 'is-expense'
                      }`}
                    >
                      {activity.kind === 'payment'
                        ? activity.method === 'cash'
                          ? '+'
                          : ''
                        : activity.detail === 'Ingreso de efectivo'
                          ? '+'
                          : '-'}
                      {formatCurrency(activity.amount)}
                    </strong>
                  </article>
                ))}
              </div>
            )}

          </section>

          <section className="cash-register-panel">
            <h2>Cerrar caja</h2>
            <p>
              Cuenta el efectivo disponible e ingresa el importe para realizar
              el arqueo de tu turno.
            </p>

            <div className="cash-register-stats">
              <article className="cash-register-stat">
                <span>Efectivo esperado</span>
                <strong>{formatCurrency(expectedCash / 100)}</strong>
              </article>
            </div>

            <form onSubmit={handleCloseRegister}>
              <div className="cash-register-field">
                <label htmlFor="counted-cash">
                  Efectivo contado (Bs.)
                </label>
                <input
                  id="counted-cash"
                  type="number"
                  min="0"
                  step="0.01"
                  value={countedCash}
                  onChange={(event) => setCountedCash(event.target.value)}
                  placeholder="Ej. 350.00"
                  required
                />
              </div>

              {closingError && (
                <div className="cash-register-error" role="alert">
                  {closingError}
                </div>
              )}

              <Button type="submit" disabled={closing}>
                {closing ? 'Cerrando caja...' : 'Cerrar mi caja'}
              </Button>
            </form>
          </section>
        </>
      ) : (
        <section className="cash-register-open-panel">
          <div className="cash-register-open-heading">
            <span className="cash-register-open-icon">＋</span>
            <div>
              <h2>Abrir caja</h2>
              <p>
                Ingresa el efectivo disponible al inicio de tu turno.
              </p>
            </div>
          </div>

          <form onSubmit={handleOpenRegister}>
            <div className="cash-register-field">
              <label htmlFor="opening-amount">
                Monto inicial (Bs.)
              </label>

              <input
                id="opening-amount"
                type="number"
                min="0"
                step="0.01"
                value={openingAmount}
                onChange={(event) => setOpeningAmount(event.target.value)}
                placeholder="Ej. 200.00"
                required
              />
            </div>

            {formError && (
              <div className="cash-register-error" role="alert">
                {formError}
              </div>
            )}

            <Button type="submit" disabled={saving}>
              {saving ? 'Abriendo caja...' : 'Abrir mi caja'}
            </Button>
          </form>
        </section>
      )}

      <CashRegisterHistory
        registers={registers}
        loading={loading}
        isAdmin={user.role === 'admin'}
        onViewDetails={handleViewRegisterDetails}
      />

      <CashRegisterDetail
        open={isHistoryDrawerOpen}
        onClose={() => setIsHistoryDrawerOpen(false)}
        register={selectedRegister}
        loading={historyDetailLoading}
        error={historyDetailError}
      />
    </section>
  )
}

export default CashRegister
