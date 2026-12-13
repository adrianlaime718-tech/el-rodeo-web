import type { Table } from '../../../types/table'

interface TableGridProps {
  tables: Table[]
  loading: boolean
  onEdit: (table: Table) => void
  onToggleStatus: (table: Table) => void
}

function TableGrid({
  tables,
  loading,
  onEdit,
  onToggleStatus,
}: TableGridProps) {
  if (loading) {
    return <p className="tables-empty">Cargando mesas...</p>
  }

  if (tables.length === 0) {
    return (
      <div className="tables-empty-state">
        <span>▦</span>
        <h4>No se encontraron mesas</h4>
        <p>Prueba con otro filtro o registra una nueva mesa.</p>
      </div>
    )
  }

  return (
    <div className="tables-grid">
      {tables.map((table) => (
        <article
          className={`table-card ${
            table.is_active ? '' : 'table-card-inactive'
          }`}
          key={table.id}
        >
          <div className="table-card-top">
            <span className="table-card-number">
              #{String(table.id).padStart(2, '0')}
            </span>

            <span
              className={`tables-status ${
                table.is_active
                  ? 'tables-status-active'
                  : 'tables-status-inactive'
              }`}
            >
              <span className="tables-status-dot" />
              {table.is_active ? 'Activa' : 'Inactiva'}
            </span>
          </div>

          <div className="table-card-main">
            <span className="table-card-icon">▦</span>
            <h4>{table.name}</h4>
          </div>

          <div className="table-card-actions">
            <button
              type="button"
              className="tables-edit-button"
              onClick={() => onEdit(table)}
            >
              Editar
            </button>

            <button
              type="button"
              className={
                table.is_active
                  ? 'tables-deactivate-button'
                  : 'tables-activate-button'
              }
              onClick={() => onToggleStatus(table)}
            >
              {table.is_active ? 'Desactivar' : 'Activar'}
            </button>
          </div>
        </article>
      ))}
    </div>
  )
}

export default TableGrid
