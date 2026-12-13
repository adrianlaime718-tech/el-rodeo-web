import type { Category } from '../../../types/category'
import DataTable from '../../../components/ui/DataTable'
import type { DataTableColumn } from '../../../components/ui/DataTable'

interface CategoryTableProps {
  categories: Category[]
  loading: boolean
  onEdit: (category: Category) => void
  onDelete: (category: Category) => void
}

function CategoryTable({
  categories,
  loading,
  onEdit,
  onDelete,
}: CategoryTableProps) {
  const columns: DataTableColumn<Category>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (category) => (
        <span className="data-table-id">#{category.id}</span>
      ),
    },
    {
      key: 'name',
      header: 'Nombre',
      render: (category) => <strong>{category.name}</strong>,
    },
    {
      key: 'description',
      header: 'Descripción',
      render: (category) => (
        <span className="category-description">
          {category.description || 'Sin descripción'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      render: (category) => (
        <span
          className={`data-table-status ${
            category.is_active ? 'is-positive' : 'is-negative'
          }`}
        >
          {category.is_active ? 'Activa' : 'Inactiva'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: (category) => (
        <div className="data-table-actions">
          <button
            type="button"
            className="data-table-action-edit"
            onClick={() => onEdit(category)}
          >
            Editar
          </button>

          <button
            type="button"
            className="data-table-action-delete"
            onClick={() => onDelete(category)}
          >
            Eliminar
          </button>
        </div>
      ),
    },
  ]

  return (
    <DataTable
      rows={categories}
      columns={columns}
      getRowKey={(category) => category.id}
      loading={loading}
      loadingMessage="Cargando categorías..."
      emptyMessage="No se encontraron categorías."
      minWidth={700}
    />
  )
}

export default CategoryTable
