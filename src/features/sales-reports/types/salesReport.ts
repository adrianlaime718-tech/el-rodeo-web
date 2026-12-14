export type SalesReportPeriod =
  | 'today'
  | 'yesterday'
  | 'last_7_days'
  | 'this_month'
  | 'custom'

export type PaymentMethod = 'cash' | 'qr' | 'card'

export interface SalesReportCashier {
  id: number
  name: string
  role: 'admin' | 'cajero'
}

export interface SalesReportSummary {
  sales_count: number
  total_sales: number | string
  average_sale: number | string
  cash_total: number | string
  qr_total: number | string
  card_total: number | string
}

export interface SalesReportSale {
  id: number
  order_id: number
  paid_at: string
  cashier_id: number
  cashier_name: string
  order_type: 'mesa' | 'para_llevar'
  table_id: number | null
  customer_name: string | null
  method: PaymentMethod
  amount: number | string
}

export interface SalesReportPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface SalesReportFilters {
  period: SalesReportPeriod
  date_from: string | null
  date_to: string | null
  timezone: string
  method: PaymentMethod | null
  cashier_id: number | null
}

export interface SalesReportData {
  summary: SalesReportSummary
  sales: SalesReportSale[]
  pagination: SalesReportPagination
  filters: SalesReportFilters
  cashiers: SalesReportCashier[]
}

export interface SalesReportParams {
  period?: SalesReportPeriod
  date_from?: string
  date_to?: string
  method?: PaymentMethod
  cashier_id?: number
  per_page?: number
  page?: number
}