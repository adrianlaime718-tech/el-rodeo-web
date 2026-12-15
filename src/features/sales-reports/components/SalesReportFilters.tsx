import Button from '../../../components/ui/Button'
import type {
  SalesReportData,
  SalesReportPeriod,
  PaymentMethod,
} from '../types/salesReport'

interface SalesReportFiltersProps {
  period: SalesReportPeriod
  dateFrom: string
  dateTo: string
  method: PaymentMethod | ''
  cashierId: string
  cashiers: SalesReportData['cashiers']
  onPeriodChange: (value: SalesReportPeriod) => void
  onDateFromChange: (value: string) => void
  onDateToChange: (value: string) => void
  onMethodChange: (value: PaymentMethod | '') => void
  onCashierChange: (value: string) => void
  onReset: () => void
}

function SalesReportFilters({
  period,
  dateFrom,
  dateTo,
  method,
  cashierId,
  cashiers,
  onPeriodChange,
  onDateFromChange,
  onDateToChange,
  onMethodChange,
  onCashierChange,
  onReset,
}: SalesReportFiltersProps) {
  return (
    <div className="sales-reports-filters">
      <div className="form-field sales-reports-filter">
        <label className="form-label" htmlFor="report-period">Período</label>
        <select
          id="report-period"
          className="form-control"
          value={period}
          onChange={(event) =>
            onPeriodChange(event.target.value as SalesReportPeriod)
          }
        >
          <option value="today">Hoy</option>
          <option value="yesterday">Ayer</option>
          <option value="last_7_days">Últimos 7 días</option>
          <option value="this_month">Este mes</option>
          <option value="custom">Personalizado</option>
        </select>
      </div>

      {period === 'custom' && (
        <>
          <div className="form-field sales-reports-filter">
            <label className="form-label" htmlFor="report-date-from">Desde</label>
            <input
              id="report-date-from"
              className="form-control"
              type="date"
              value={dateFrom}
              onChange={(event) => onDateFromChange(event.target.value)}
              required
            />
          </div>

          <div className="form-field sales-reports-filter">
            <label className="form-label" htmlFor="report-date-to">Hasta</label>
            <input
              id="report-date-to"
              className="form-control"
              type="date"
              value={dateTo}
              onChange={(event) => onDateToChange(event.target.value)}
              min={dateFrom || undefined}
              required
            />
          </div>
        </>
      )}

      <div className="form-field sales-reports-filter">
        <label className="form-label" htmlFor="report-method">Método de pago</label>
        <select
          id="report-method"
          className="form-control"
          value={method}
          onChange={(event) =>
            onMethodChange(event.target.value as PaymentMethod | '')
          }
        >
          <option value="">Todos</option>
          <option value="cash">Efectivo</option>
          <option value="qr">Código QR</option>
          <option value="card">Tarjeta</option>
        </select>
      </div>

      <div className="form-field sales-reports-filter">
        <label className="form-label" htmlFor="report-cashier">Responsable del pago</label>
        <select
          id="report-cashier"
          className="form-control"
          value={cashierId}
          onChange={(event) => onCashierChange(event.target.value)}
        >
          <option value="">Todos</option>
          {cashiers.map((cashier) => (
            <option key={cashier.id} value={cashier.id}>
              {cashier.name} ({cashier.role === 'admin' ? 'Admin' : 'Cajero'})
            </option>
          ))}
        </select>
      </div>

      <Button type="button" variant="secondary" onClick={onReset}>
        Limpiar
      </Button>
    </div>
  )
}

export default SalesReportFilters
