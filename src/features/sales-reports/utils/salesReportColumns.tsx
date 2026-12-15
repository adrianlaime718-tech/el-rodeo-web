import type { DataTableColumn } from '../../../components/ui/DataTable'
import type { SalesReportSale } from '../types/salesReport'
import {
  formatCurrency,
  formatDate,
  methodLabels,
} from './salesReportFormatters'

export const salesReportColumns: DataTableColumn<SalesReportSale>[] = [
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
