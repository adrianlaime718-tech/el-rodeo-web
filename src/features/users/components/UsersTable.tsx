import type { User } from '../../../types/user'
import Button from '../../../components/ui/Button'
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
          <Button
            type="button"
            variant="secondary"
            onClick={() => onEdit(user)}
          >
            Editar
          </Button>

          <Button
            type="button"
            variant={user.is_active ? 'danger' : 'success'}
            onClick={() => onToggleActive(user)}
          >
            {user.is_active ? 'Desactivar' : 'Activar'}
          </Button>
        </div>
      ),
    },
  ]

  return (
    // <div className="users-list-card">
    //   <div className="users-list-header">
    //     <h3>Usuarios registrados</h3>
    //     <span>{users.length} usuarios</span>
    //   </div>

    // </div>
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
