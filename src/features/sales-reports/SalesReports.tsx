import { useEffect, useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import type { DataTableColumn } from '../../components/ui/DataTable'
import { getSalesReport, ApiError } from '../../services/api'
import type {
  SalesReportData,
  SalesReportSale,
  SalesReportPeriod,
  PaymentMethod,
  SalesReportParams,
} from './types/salesReport'
import './SalesReports.css'
import Button from '../../components/ui/Button'

const currencyFormatter = new Intl.NumberFormat('es-BO', {
  style: 'currency',
  currency: 'BOB',
  minimumFractionDigits: 2,
})

function formatCurrency(value: number | string): string {
  return currencyFormatter.format(Number(value) || 0)
}

// paid_at ya llega convertido a la hora local de Bolivia.
// Se formatea sin volver a aplicar conversiones de zona horaria.
function formatDate(value: string): string {
  const [date, time] = value.split(' ')
  if (!date) return value

  const [year, month, day] = date.split('-')
  const formattedDate = `${day}/${month}/${year}`

  return time
    ? `${formattedDate} ${time.slice(0, 5)}`
    : formattedDate
}

const methodLabels: Record<PaymentMethod, string> = {
  cash: 'Efectivo',
  qr: 'Código QR',
  card: 'Tarjeta',
}

const columns: DataTableColumn<SalesReportSale>[] = [
  {
    key: 'date',
    header: 'Fecha de pago',
    render: (sale) => formatDate(sale.paid_at),
  },
  {
    key: 'order',
    header: 'Pedido',
    render: (sale) => `#${sale.order_id}`,
  },
  {
    key: 'cashier',
    header: 'Responsable',
    render: (sale) => sale.cashier_name,
  },
  {
    key: 'type',
    header: 'Tipo de pedido',
    render: (sale) =>
      sale.order_type === 'mesa' ? 'Mesa' : 'Para llevar',
  },
  {
    key: 'customer',
    header: 'Detalle',
    render: (sale) =>
      sale.order_type === 'mesa'
        ? sale.table_id
          ? `Mesa ${sale.table_id}`
          : 'Mesa'
        : sale.customer_name || 'Sin nombre',
  },
  {
    key: 'method',
    header: 'Método de pago',
    render: (sale) => methodLabels[sale.method],
  },
  {
    key: 'amount',
    header: 'Importe',
    render: (sale) => (
      <strong className="sales-reports-amount">
        {formatCurrency(sale.amount)}
      </strong>
    ),
  },
]

function SalesReports() {
  const [report, setReport] = useState<SalesReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [period, setPeriod] = useState<SalesReportPeriod>('today')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [method, setMethod] = useState<PaymentMethod | ''>('')
  const [cashierId, setCashierId] = useState('')

  const [page, setPage] = useState(1)
  const perPage = 15

  const [printData, setPrintData] = useState<{
    report: SalesReportData
    sales: SalesReportSale[]
  } | null>(null)

  const [printing, setPrinting] = useState(false)

  const loadReport = async (
    params: SalesReportParams,
    showLoading = true
  ) => {
    if (showLoading) setLoading(true)
    setError('')

    try {
      const data = await getSalesReport(params)
      setReport(data)
    } catch (err) {
      setError(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : 'No se pudo obtener el reporte de ventas'
      )
    } finally {
      if (showLoading) setLoading(false)
    }
  }

  useEffect(() => {
    void loadReport({
      period: 'today',
      per_page: perPage,
      page: 1,
    })
    // La carga inicial se realiza una sola vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const buildParams = (nextPage: number): SalesReportParams => ({
    period,
    ...(period === 'custom'
      ? { date_from: dateFrom, date_to: dateTo }
      : {}),
    ...(method ? { method } : {}),
    ...(cashierId ? { cashier_id: Number(cashierId) } : {}),
    per_page: perPage,
    page: nextPage,
  })

  const handleFilterSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (period === 'custom') {
      if (!dateFrom || !dateTo) {
        setError('Selecciona ambas fechas para el rango personalizado.')
        return
      }

      if (dateFrom > dateTo) {
        setError('La fecha inicial no puede ser posterior a la fecha final.')
        return
      }
    }

    setPage(1)
    void loadReport(buildParams(1))
  }

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage)
    void loadReport(buildParams(nextPage))
  }

  const handlePrint = async () => {
    if (!report || loading || printing) return

    setPrinting(true)
    setError('')

    try {
      // Recuperar los filtros que realmente se aplicaron.
      const params: SalesReportParams = {
        period: report.filters.period,
        ...(report.filters.date_from
          ? { date_from: report.filters.date_from }
          : {}),
        ...(report.filters.date_to
          ? { date_to: report.filters.date_to }
          : {}),
        ...(report.filters.method
          ? { method: report.filters.method }
          : {}),
        ...(report.filters.cashier_id
          ? { cashier_id: report.filters.cashier_id }
          : {}),
        per_page: 100,
        page: 1,
      }

      const firstPage = await getSalesReport(params)
      const allSales = [...firstPage.sales]

      if (firstPage.pagination.last_page > 1) {
        const remainingPages = await Promise.all(
          Array.from(
            { length: firstPage.pagination.last_page - 1 },
            (_, index) =>
              getSalesReport({
                ...params,
                page: index + 2,
              })
          )
        )

        remainingPages.forEach((result) => {
          allSales.push(...result.sales)
        })
      }

      setPrintData({
        report: firstPage,
        sales: allSales,
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo preparar el reporte para imprimir.'
      )
    } finally {
      setPrinting(false)
    }
  }

  const summary = report?.summary

  useEffect(() => {
    if (!printData) return

    const handleAfterPrint = () => {
      setPrintData(null)
    }

    window.addEventListener('afterprint', handleAfterPrint)

    const timeout = window.setTimeout(() => {
      window.print()
    }, 150)

    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener('afterprint', handleAfterPrint)
    }
  }, [printData])

  return (
    <div className="sales-reports">
      <PageHeader
        eyebrow="ANÁLISIS Y CONTROL"
        title="Reporte de ventas"
        description="Consulta los pagos registrados y analiza las ventas del restaurante."
        action={
          <Button
            variant="dark"
            onClick={() => void handlePrint()}
            disabled={!report || loading || printing}
          >
            {printing ? 'Preparando reporte...' : 'Imprimir / Exportar PDF'}
          </Button>
        }
      />

      <form className="sales-reports-filters" onSubmit={handleFilterSubmit}>
        <div className="sales-reports-filter">
          <label htmlFor="report-period">Período</label>
          <select
            id="report-period"
            value={period}
            onChange={(event) =>
              setPeriod(event.target.value as SalesReportPeriod)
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
            <div className="sales-reports-filter">
              <label htmlFor="report-date-from">Desde</label>
              <input
                id="report-date-from"
                type="date"
                value={dateFrom}
                onChange={(event) => setDateFrom(event.target.value)}
                required
              />
            </div>

            <div className="sales-reports-filter">
              <label htmlFor="report-date-to">Hasta</label>
              <input
                id="report-date-to"
                type="date"
                value={dateTo}
                onChange={(event) => setDateTo(event.target.value)}
                min={dateFrom || undefined}
                required
              />
            </div>
          </>
        )}

        <div className="sales-reports-filter">
          <label htmlFor="report-method">Método de pago</label>
          <select
            id="report-method"
            value={method}
            onChange={(event) =>
              setMethod(event.target.value as PaymentMethod | '')
            }
          >
            <option value="">Todos</option>
            <option value="cash">Efectivo</option>
            <option value="qr">Código QR</option>
            <option value="card">Tarjeta</option>
          </select>
        </div>

        <div className="sales-reports-filter">
          <label htmlFor="report-cashier">Responsable del pago</label>
          <select
            id="report-cashier"
            value={cashierId}
            onChange={(event) => setCashierId(event.target.value)}
          >
            <option value="">Todos</option>
            {report?.cashiers.map((cashier) => (
              <option key={cashier.id} value={cashier.id}>
                {cashier.name} ({cashier.role === 'admin' ? 'Admin' : 'Cajero'})
              </option>
            ))}
          </select>
        </div>

        <button type="submit" className="sales-reports-filter-button">
          Aplicar filtros
        </button>
      </form>

      {error && (
        <div className="sales-reports-error" role="alert">
          {error}
        </div>
      )}

      <section className="sales-reports-stats">
        <article className="sales-reports-stat sales-reports-stat-primary">
          <span>Ventas totales</span>
          <strong>{formatCurrency(summary?.total_sales ?? 0)}</strong>
          <small>Importe cobrado</small>
        </article>

        <article className="sales-reports-stat">
          <span>Cantidad de ventas</span>
          <strong>{summary?.sales_count ?? 0}</strong>
          <small>Pagos registrados</small>
        </article>

        <article className="sales-reports-stat">
          <span>Promedio por venta</span>
          <strong>{formatCurrency(summary?.average_sale ?? 0)}</strong>
          <small>Importe promedio</small>
        </article>

        <article className="sales-reports-stat">
          <span>Efectivo</span>
          <strong>{formatCurrency(summary?.cash_total ?? 0)}</strong>
          <small>Pagos en efectivo</small>
        </article>

        <article className="sales-reports-stat">
          <span>Código QR</span>
          <strong>{formatCurrency(summary?.qr_total ?? 0)}</strong>
          <small>Pagos por QR</small>
        </article>

        <article className="sales-reports-stat">
          <span>Tarjeta</span>
          <strong>{formatCurrency(summary?.card_total ?? 0)}</strong>
          <small>Pagos con tarjeta</small>
        </article>
      </section>

      <section className="sales-reports-panel">
        <div className="sales-reports-panel-heading">
          <div>
            <h2>Detalle de ventas</h2>
            <p>
              {report
                ? `${report.pagination.total} pagos encontrados`
                : 'Consulta de pagos registrados'}
            </p>
          </div>

          {report && (
            <span className="sales-reports-timezone">
              Zona horaria: {report.filters.timezone}
            </span>
          )}
        </div>

        <DataTable
          rows={report?.sales ?? []}
          columns={columns}
          getRowKey={(sale) => sale.id}
          loading={loading}
          loadingMessage="Cargando reporte de ventas..."
          emptyMessage="No hay pagos registrados para los filtros seleccionados."
          minWidth={950}
        />

        {report && report.pagination.total > 0 && (
          <div className="sales-reports-pagination">
            <span>
              Página {report.pagination.current_page} de{' '}
              {report.pagination.last_page}
            </span>

            <div className="sales-reports-pagination-actions">
              <button
                type="button"
                disabled={loading || page <= 1}
                onClick={() => handlePageChange(page - 1)}
              >
                Anterior
              </button>

              <button
                type="button"
                disabled={loading || page >= report.pagination.last_page}
                onClick={() => handlePageChange(page + 1)}
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </section>

      {printData && (
        <section className="sales-reports-print">
          <header className="sales-reports-print-header">
            <h1>EL RODEO</h1>
            <h2>Reporte de ventas</h2>
            <p>
              Generado: {new Date().toLocaleString('es-BO', {
                timeZone: printData.report.filters.timezone,
              })}
            </p>
            <p>
              Período: {
                {
                  today: 'Hoy',
                  yesterday: 'Ayer',
                  last_7_days: 'Últimos 7 días',
                  this_month: 'Este mes',
                  custom: 'Personalizado',
                }[printData.report.filters.period]
              }
              {printData.report.filters.period === 'custom' &&
                ` (${printData.report.filters.date_from} al ${printData.report.filters.date_to})`}
            </p>
            <p>
              Método: {
                printData.report.filters.method
                  ? methodLabels[printData.report.filters.method]
                  : 'Todos'
              }
            </p>
            <p>
              Responsable: {
                printData.report.filters.cashier_id
                  ? printData.report.cashiers.find(
                      (cashier) =>
                        cashier.id === printData.report.filters.cashier_id
                    )?.name ?? 'No disponible'
                  : 'Todos'
              }
            </p>
          </header>

          <div className="sales-reports-print-stats">
            <div>
              <span>Ventas totales</span>
              <strong>{formatCurrency(printData.report.summary.total_sales)}</strong>
            </div>
            <div>
              <span>Cantidad de ventas</span>
              <strong>{printData.report.summary.sales_count}</strong>
            </div>
            <div>
              <span>Promedio por venta</span>
              <strong>{formatCurrency(printData.report.summary.average_sale)}</strong>
            </div>
            <div>
              <span>Efectivo</span>
              <strong>{formatCurrency(printData.report.summary.cash_total)}</strong>
            </div>
            <div>
              <span>Código QR</span>
              <strong>{formatCurrency(printData.report.summary.qr_total)}</strong>
            </div>
            <div>
              <span>Tarjeta</span>
              <strong>{formatCurrency(printData.report.summary.card_total)}</strong>
            </div>
          </div>

          <h3>Detalle de ventas ({printData.sales.length} pagos)</h3>

          <table className="sales-reports-print-table">
            <thead>
              <tr>
                <th>Fecha de pago</th>
                <th>Pedido</th>
                <th>Responsable</th>
                <th>Tipo</th>
                <th>Detalle</th>
                <th>Método</th>
                <th>Importe</th>
              </tr>
            </thead>
            <tbody>
              {printData.sales.map((sale) => (
                <tr key={sale.id}>
                  <td>{formatDate(sale.paid_at)}</td>
                  <td>#{sale.order_id}</td>
                  <td>{sale.cashier_name}</td>
                  <td>
                    {sale.order_type === 'mesa' ? 'Mesa' : 'Para llevar'}
                  </td>
                  <td>
                    {sale.order_type === 'mesa'
                      ? sale.table_id
                        ? `Mesa ${sale.table_id}`
                        : 'Mesa'
                      : sale.customer_name || 'Sin nombre'}
                  </td>
                  <td>{methodLabels[sale.method]}</td>
                  <td>{formatCurrency(sale.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <footer className="sales-reports-print-footer">
            <span>El Rodeo - Sistema de gestión</span>
            <span>Zona horaria: {printData.report.filters.timezone}</span>
          </footer>
        </section>
      )}
    </div>
  )
}

export default SalesReports
