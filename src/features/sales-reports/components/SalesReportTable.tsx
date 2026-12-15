import DataTable from '../../../components/ui/DataTable'
import { salesReportColumns } from '../utils/salesReportColumns'
import Button from '../../../components/ui/Button'
import type {
  SalesReportData,
  SalesReportSale,
} from '../types/salesReport'

interface SalesReportTableProps {
  report: SalesReportData | null
  loading: boolean
  page: number
  printing: boolean
  onPageChange: (page: number) => void
  onPrint: () => void
}

function SalesReportTable({
  report,
  loading,
  page,
  onPageChange,
  onPrint,
  printing,
}: SalesReportTableProps) {
  return (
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

        <div className="sales-reports-panel-actions">
          {report && (
            <span className="sales-reports-timezone">
              Zona horaria: {report.filters.timezone}
            </span>
          )}

          {report && report.sales.length > 0 && (
            <Button
              onClick={onPrint}
              disabled={loading || printing}
            >
              {printing ? 'Preparando reporte...' : 'Imprimir / Exportar PDF'}
            </Button>
          )}
        </div>
      </div>

      <DataTable<SalesReportSale>
        rows={report?.sales ?? []}
        columns={salesReportColumns}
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
              onClick={() => onPageChange(page - 1)}
            >
              Anterior
            </button>

            <button
              type="button"
              disabled={loading || page >= report.pagination.last_page}
              onClick={() => onPageChange(page + 1)}
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default SalesReportTable
