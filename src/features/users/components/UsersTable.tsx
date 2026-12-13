import type { User } from '../../../types/user'
import DataTable from '../../../components/ui/DataTable'
import type { DataTableColumn } from '../../../components/ui/DataTable'

interface UsersTableProps {
  users: User[]
  loading: boolean
  onEdit: (user: User) => void
  onToggleActive: (user: User) => void
}

function UsersTable({
  users,
  loading,
  onEdit,
  onToggleActive,
}: UsersTableProps) {
  const columns: DataTableColumn<User>[] = [
    {
      key: 'name',
      header: 'Nombre',
      render: (user) => <strong>{user.name}</strong>,
    },
    {
      key: 'email',
      header: 'Correo',
      render: (user) => user.email,
    },
    {
      key: 'role',
      header: 'Rol',
      render: (user) => (
        <span className="users-role">
          {user.role === 'admin'
            ? 'Administrador'
            : user.role === 'mesero'
              ? 'Mesero'
              : user.role === 'cocina'
                ? 'Cocina'
                : 'Cajero'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      render: (user) => (
        <span
          className={`data-table-status ${
            user.is_active ? 'is-positive' : 'is-negative'
          }`}
        >
          {user.is_active ? 'Activo' : 'Inactivo'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: (user) => (
        <div className="data-table-actions">
          <button
            type="button"
            className="data-table-action-edit"
            onClick={() => onEdit(user)}
          >
            Editar
          </button>

          <button
            type="button"
            className="data-table-action-delete"
            onClick={() => onToggleActive(user)}
          >
            {user.is_active ? 'Desactivar' : 'Activar'}
          </button>
        </div>
      ),
    },
  ]

  return (
    <DataTable
      rows={users}
      columns={columns}
      getRowKey={(user) => user.id}
      loading={loading}
      loadingMessage="Cargando usuarios..."
      emptyMessage="No hay usuarios registrados."
      minWidth={750}
    />
  )
}

export default UsersTable
