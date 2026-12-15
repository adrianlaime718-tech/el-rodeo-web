import type {
  PaymentMethod,
  SalesReportPeriod,
} from '../types/salesReport'

const currencyFormatter = new Intl.NumberFormat('es-BO', {
  style: 'currency',
  currency: 'BOB',
  minimumFractionDigits: 2,
})

export function formatCurrency(value: number | string): string {
  return currencyFormatter.format(Number(value) || 0)
}

// paid_at ya llega convertido a la hora local de Bolivia.
// No volver a aplicar conversiones de zona horaria.
export function formatDate(value: string): string {
  const [date, time] = value.split(' ')
  if (!date) return value

  const [year, month, day] = date.split('-')
  const formattedDate = `${day}/${month}/${year}`

  return time
    ? `${formattedDate} ${time.slice(0, 5)}`
    : formattedDate
}

export const methodLabels: Record<PaymentMethod, string> = {
  cash: 'Efectivo',
  qr: 'Código QR',
  card: 'Tarjeta',
}

export const periodLabels: Record<SalesReportPeriod, string> = {
  today: 'Hoy',
  yesterday: 'Ayer',
  last_7_days: 'Últimos 7 días',
  this_month: 'Este mes',
  custom: 'Personalizado',
}
