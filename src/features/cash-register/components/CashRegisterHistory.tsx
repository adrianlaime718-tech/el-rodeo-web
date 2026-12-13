import type { CashRegister } from '../types/cashRegister'
import DataTable, {
  type DataTableColumn,
} from '../../../components/ui/DataTable'
import Button from '../../../components/ui/Button'

import './CashRegisterHistory.css'

interface CashRegisterHistoryProps {
  registers: CashRegister[]
  loading: boolean
  isAdmin: boolean
  onViewDetails: (registerId: number) => void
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

function CashRegisterHistory({
  registers,
  loading,
  isAdmin,
  onViewDetails,
}: CashRegisterHistoryProps) {
  const columns: DataTableColumn<CashRegister>[] = [
    {
      key: 'id',
      header: 'Caja',
      render: (register) => `#${register.id}`,
    },
    ...(isAdmin
      ? [
          {
            key: 'user',
            header: 'Responsable',
            render: (register: CashRegister) =>
              register.user?.name ?? '—',
          },
        ]
      : []),
    {
      key: 'opened_at',
      header: 'Apertura',
      render: (register) => formatDate(register.opened_at),
    },
    {
      key: 'opening_amount',
      header: 'Monto inicial',
      render: (register) => formatCurrency(register.opening_amount),
    },
    {
      key: 'status',
      header: 'Estado',
      render: (register) => (
        <span
          className={`cash-register-history-status ${
            register.is_open ? 'is-open' : 'is-closed'
          }`}
        >
          {register.is_open ? 'Abierta' : 'Cerrada'}
        </span>
      ),
    },
    {
      key: 'closed_at',
      header: 'Cierre',
      render: (register) => formatDate(register.closed_at),
    },
    {
      key: 'difference',
      header: 'Diferencia',
      render: (register) =>
        register.is_open || register.difference === null
          ? '—'
          : formatCurrency(register.difference),
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: (register) => (
        <Button
          type="button"
          variant="secondary"
          onClick={() => onViewDetails(register.id)}
        >
          Ver detalle
        </Button>
      ),
    },
  ]

  return (
    <section className="cash-register-history">
      <div className="cash-register-history-heading">
        <h2>Historial de cajas</h2>
        <p>Consulta las aperturas, cierres y movimientos registrados.</p>
      </div>

      <DataTable
        rows={registers}
        columns={columns}
        getRowKey={(register) => register.id}
        loading={loading}
        loadingMessage="Cargando historial de cajas..."
        emptyMessage="Todavía no hay cajas registradas."
        minWidth={isAdmin ? 1050 : 950}
      />
    </section>
  )
}

export default CashRegisterHistory
