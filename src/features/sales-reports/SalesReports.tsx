import { useEffect, useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import { getSalesReport, ApiError } from '../../services/api'
import type {
  SalesReportData,
  SalesReportSale,
  SalesReportPeriod,
  PaymentMethod,
  SalesReportParams,
} from './types/salesReport'
import './SalesReports.css'
import SalesReportSummary from './components/SalesReportSummary'
import SalesReportFilters from './components/SalesReportFilters'
import SalesReportTable from './components/SalesReportTable'
import SalesReportPrint from './components/SalesReportPrint'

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
  
  const buildParams = (
    nextPage: number,
    overrides: Partial<{
      period: SalesReportPeriod
      dateFrom: string
      dateTo: string
      method: PaymentMethod | ''
      cashierId: string
    }> = {}
  ): SalesReportParams => {
    const nextPeriod = overrides.period ?? period
    const nextDateFrom = overrides.dateFrom ?? dateFrom
    const nextDateTo = overrides.dateTo ?? dateTo
    const nextMethod = overrides.method ?? method
    const nextCashierId = overrides.cashierId ?? cashierId

    return {
      period: nextPeriod,
      ...(nextPeriod === 'custom'
        ? { date_from: nextDateFrom, date_to: nextDateTo }
        : {}),
      ...(nextMethod ? { method: nextMethod } : {}),
      ...(nextCashierId ? { cashier_id: Number(nextCashierId) } : {}),
      per_page: perPage,
      page: nextPage,
    }
  }

  const applyFilters = (
    overrides: Parameters<typeof buildParams>[1] = {}
  ) => {
    const params = buildParams(1, overrides)

    if (
      params.period === 'custom' &&
      (!params.date_from || !params.date_to)
    ) {
      return
    }

    if (
      params.period === 'custom' &&
      params.date_from &&
      params.date_to &&
      params.date_from > params.date_to
    ) {
      setError('La fecha inicial no puede ser posterior a la fecha final.')
      return
    }

    setPage(1)
    void loadReport(params)
  }

  const handlePeriodChange = (value: SalesReportPeriod) => {
    setPeriod(value)

    if (value === 'custom') {
      setDateFrom('')
      setDateTo('')
      return
    }

    setDateFrom('')
    setDateTo('')
    applyFilters({ period: value, dateFrom: '', dateTo: '' })
  }

  const handleDateFromChange = (value: string) => {
    setDateFrom(value)
    applyFilters({ dateFrom: value })
  }

  const handleDateToChange = (value: string) => {
    setDateTo(value)
    applyFilters({ dateTo: value })
  }

  const handleMethodChange = (value: PaymentMethod | '') => {
    setMethod(value)
    applyFilters({ method: value })
  }

  const handleCashierChange = (value: string) => {
    setCashierId(value)
    applyFilters({ cashierId: value })
  }

  const handleResetFilters = () => {
    setPeriod('today')
    setDateFrom('')
    setDateTo('')
    setMethod('')
    setCashierId('')
    setPage(1)

    void loadReport({
      period: 'today',
      per_page: perPage,
      page: 1,
    })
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
        // action={
        //   <Button
        //     variant="dark"
        //     onClick={() => void handlePrint()}
        //     disabled={!report || loading || printing}
        //   >
        //     {printing ? 'Preparando reporte...' : 'Imprimir / Exportar PDF'}
        //   </Button>
        // }
      />

      <SalesReportFilters
        period={period}
        dateFrom={dateFrom}
        dateTo={dateTo}
        method={method}
        cashierId={cashierId}
        cashiers={report?.cashiers ?? []}
        onPeriodChange={handlePeriodChange}
        onDateFromChange={handleDateFromChange}
        onDateToChange={handleDateToChange}
        onMethodChange={handleMethodChange}
        onCashierChange={handleCashierChange}
        onReset={handleResetFilters}
      />

      {error && (
        <div className="sales-reports-error" role="alert">
          {error}
        </div>
      )}

      <SalesReportSummary summary={report?.summary} />

      <SalesReportTable
        report={report}
        loading={loading}
        printing={printing}
        page={page}
        onPageChange={handlePageChange}
        onPrint={handlePrint}
      />

      {printData && (
        <SalesReportPrint
          report={printData.report}
          sales={printData.sales}
        />
      )}
    </div>
  )
}

export default SalesReports
