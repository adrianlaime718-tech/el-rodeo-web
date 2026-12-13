import type { CategoryStatusFilter } from '../hooks/useCategories'

interface CategoryFiltersProps {
  search: string
  statusFilter: CategoryStatusFilter
  onSearchChange: (value: string) => void
  onStatusChange: (value: CategoryStatusFilter) => void
}

function CategoryFilters({
  search,
  statusFilter,
  onSearchChange,
  onStatusChange,
}: CategoryFiltersProps) {
  return (
    <div className="category-filters catalog-filters">
      <div className="catalog-search">
        <span>⌕</span>
        <input
          type="search"
          placeholder="Buscar categorías..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      <select
        value={statusFilter}
        onChange={(event) =>
          onStatusChange(event.target.value as CategoryStatusFilter)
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

export default CategoryFilters
