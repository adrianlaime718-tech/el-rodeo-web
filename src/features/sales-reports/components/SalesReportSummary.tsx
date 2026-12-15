import type { SalesReportSummary as SalesReportSummaryData } from '../types/salesReport'
import { getSalesReportMetrics } from '../utils/salesReportMetrics'

interface SalesReportSummaryProps {
  summary?: SalesReportSummaryData
}

function SalesReportSummary({ summary }: SalesReportSummaryProps) {
  const metrics = getSalesReportMetrics(summary)

  return (
    <section className="sales-reports-stats">
      {metrics.map((metric, index) => (
        <article
          key={metric.key}
          className={`sales-reports-stat${index === 0 ? ' sales-reports-stat-primary' : ''}`}
        >
          <span>{metric.label}</span>
          <strong>{metric.value}</strong>
          <small>{metric.description}</small>
        </article>
      ))}
    </section>
  )
}

export default SalesReportSummary
