import type {
  SalesReportData,
  SalesReportSale,
} from '../types/salesReport'
import {
  methodLabels,
  periodLabels,
} from '../utils/salesReportFormatters'
import { salesReportColumns } from '../utils/salesReportColumns'
import { getSalesReportMetrics } from '../utils/salesReportMetrics'

import './SalesReportPrint.css'

interface SalesReportPrintProps {
  report: SalesReportData
  sales: SalesReportSale[]
}

function SalesReportPrint({ report, sales }: SalesReportPrintProps) {
  const cashierName = report.filters.cashier_id
    ? report.cashiers.find(
        (cashier) => cashier.id === report.filters.cashier_id
      )?.name ?? 'No disponible'
    : 'Todos'

  const metrics = getSalesReportMetrics(report.summary)

  return (
    <section className="sales-reports-print">
      <header className="sales-reports-print-header">
        <h1>EL RODEO</h1>
        <h2>Reporte de ventas</h2>

        <p>
          Generado:{' '}
          {new Date().toLocaleString('es-BO', {
            timeZone: report.filters.timezone,
          })}
        </p>

        <p>
          Período: {periodLabels[report.filters.period]}
          {report.filters.period === 'custom' &&
            ` (${report.filters.date_from} al ${report.filters.date_to})`}
        </p>

        <p>
          Método:{' '}
          {report.filters.method
            ? methodLabels[report.filters.method]
            : 'Todos'}
        </p>

        <p>Responsable: {cashierName}</p>
      </header>

      <div className="sales-reports-print-stats">
        {metrics.map((metric) => (
          <div key={metric.key}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
          </div>
        ))}
      </div>

      <h3>Detalle de ventas ({sales.length} pagos)</h3>

      <table className="sales-reports-print-table">
        <thead>
          <tr>
            {salesReportColumns.map((column) => (
              <th key={column.key}>{column.header}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {sales.map((sale) => (
            <tr key={sale.id}>
              {salesReportColumns.map((column) => (
                <td key={column.key}>{column.render(sale)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <footer className="sales-reports-print-footer">
        <span>El Rodeo - Sistema de gestión</span>
        <span>Zona horaria: {report.filters.timezone}</span>
      </footer>
    </section>
  )
}

export default SalesReportPrint
