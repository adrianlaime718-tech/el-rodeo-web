interface TableStatsProps {
  total: number
  active: number
  inactive: number
}

function TableStats({ total, active, inactive }: TableStatsProps) {
  return (
    <div className="tables-stats">
      <article className="tables-stat-card">
        <span className="tables-stat-icon">▦</span>
        <div>
          <p>Total de mesas</p>
          <strong>{total}</strong>
        </div>
      </article>

      <article className="tables-stat-card">
        <span className="tables-stat-icon tables-stat-icon-active">✓</span>
        <div>
          <p>Mesas activas</p>
          <strong>{active}</strong>
        </div>
      </article>

      <article className="tables-stat-card">
        <span className="tables-stat-icon tables-stat-icon-inactive">−</span>
        <div>
          <p>Mesas inactivas</p>
          <strong>{inactive}</strong>
        </div>
      </article>
    </div>
  )
}

export default TableStats
