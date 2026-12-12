import type { TableStatusFilter } from '../hooks/useTables'

interface TableFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  statusFilter: TableStatusFilter
  onStatusChange: (value: TableStatusFilter) => void
}

function TableFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
}: TableFiltersProps) {
  return (
    <div className="tables-filters">
      <div className="tables-search">
        <span>⌕</span>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Buscar mesa..."
          aria-label="Buscar mesa"
        />
      </div>

      <select
        value={statusFilter}
        onChange={(event) =>
          onStatusChange(event.target.value as TableStatusFilter)
        }
        aria-label="Filtrar por estado"
      >
        <option value="all">Todos los estados</option>
        <option value="active">Activas</option>
        <option value="inactive">Inactivas</option>
      </select>
    </div>
  )
}

export default TableFilters
