import type { Category } from '../../../types/category'
import type { AvailabilityFilter } from '../hooks/useProducts'

interface ProductFiltersProps {
  categories: Category[]
  search: string
  categoryFilter: string
  availabilityFilter: AvailabilityFilter
  onSearchChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onAvailabilityChange: (value: AvailabilityFilter) => void
}

function ProductFilters({
  categories,
  search,
  categoryFilter,
  availabilityFilter,
  onSearchChange,
  onCategoryChange,
  onAvailabilityChange,
}: ProductFiltersProps) {
  return (
    <div className="product-filters catalog-filters">
      <div className="catalog-search">
        <span>⌕</span>
        <input
          type="search"
          placeholder="Buscar productos..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      <select
        value={categoryFilter}
        onChange={(event) => onCategoryChange(event.target.value)}
        aria-label="Filtrar por categoría"
      >
        <option value="all">Todas las categorías</option>

        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      <select
        value={availabilityFilter}
        onChange={(event) =>
          onAvailabilityChange(event.target.value as AvailabilityFilter)
        }
        aria-label="Filtrar por disponibilidad"
      >
        <option value="all">Todos los estados</option>
        <option value="available">Disponibles</option>
        <option value="unavailable">No disponibles</option>
      </select>
    </div>
  )
}

export default ProductFilters
