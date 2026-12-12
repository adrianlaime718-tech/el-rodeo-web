import type { Product } from '../../../types/product'
import DataTable from '../../../components/ui/DataTable'
import type { DataTableColumn } from '../../../components/ui/DataTable'

interface ProductTableProps {
  products: Product[]
  loading: boolean
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
}

function ProductTable({
  products,
  loading,
  onEdit,
  onDelete,
}: ProductTableProps) {
  const columns: DataTableColumn<Product>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (product) => (
        <span className="data-table-id">#{product.id}</span>
      ),
    },
    {
      key: 'product',
      header: 'Producto',
      render: (product) => (
        <>
          <strong>{product.name}</strong>
          <span className="product-description">
            {product.description || 'Sin descripción'}
          </span>
        </>
      ),
    },
    {
      key: 'category',
      header: 'Categoría',
      render: (product) => product.category?.name ?? 'Sin categoría',
    },
    {
      key: 'price',
      header: 'Precio',
      render: (product) => (
        <span className="product-price">
          Bs. {Number(product.price).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'availability',
      header: 'Disponibilidad',
      render: (product) => (
        <span
          className={`data-table-status ${
            product.is_available ? 'is-positive' : 'is-negative'
          }`}
        >
          {product.is_available ? 'Disponible' : 'No disponible'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: (product) => (
        <div className="data-table-actions">
          <button
            type="button"
            className="data-table-action-edit"
            onClick={() => onEdit(product)}
          >
            Editar
          </button>

          <button
            type="button"
            className="data-table-action-delete"
            onClick={() => onDelete(product)}
          >
            Eliminar
          </button>
        </div>
      ),
    },
  ]

  return (
    <DataTable
      rows={products}
      columns={columns}
      getRowKey={(product) => product.id}
      loading={loading}
      loadingMessage="Cargando productos..."
      emptyMessage="No se encontraron productos."
      minWidth={850}
    />
  )
}

export default ProductTable
