import type { SalesReportSummary } from '../types/salesReport'
import { formatCurrency } from './salesReportFormatters'

export interface SalesReportMetric {
  key: string
  label: string
  value: string
  description: string
}

export function getSalesReportMetrics(
  summary?: SalesReportSummary
): SalesReportMetric[] {
  return [
    {
      key: 'total',
      label: 'Ventas totales',
      value: formatCurrency(summary?.total_sales ?? 0),
      description: 'Importe cobrado',
    },
    {
      key: 'count',
      label: 'Cantidad de ventas',
      value: String(summary?.sales_count ?? 0),
      description: 'Pagos registrados',
    },
    {
      key: 'average',
      label: 'Promedio por venta',
      value: formatCurrency(summary?.average_sale ?? 0),
      description: 'Importe promedio',
    },
    {
      key: 'cash',
      label: 'Efectivo',
      value: formatCurrency(summary?.cash_total ?? 0),
      description: 'Pagos en efectivo',
    },
    {
      key: 'qr',
      label: 'Código QR',
      value: formatCurrency(summary?.qr_total ?? 0),
      description: 'Pagos por QR',
    },
    {
      key: 'card',
      label: 'Tarjeta',
      value: formatCurrency(summary?.card_total ?? 0),
      description: 'Pagos con tarjeta',
    },
  ]
}
