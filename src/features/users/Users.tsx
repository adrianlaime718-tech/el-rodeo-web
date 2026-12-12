import { useUsers } from './hooks/useUsers'

import UserForm from './components/UserForm'
import UsersTable from './components/UsersTable'
import Button from '../../components/ui/Button'

import './Users.css'

function Users() {
  const {
    users,
    formData,
    editingUser,
    loading,
    saving,
    error,
    success,
    handleChange,
    handleActiveChange,
    handleSubmit,
    handleEdit,
    handleToggleActive,
    openCreateForm,
    closeForm,
    isFormOpen,
  } = useUsers()

  return (
    <section className="page users">
      <header className="users-header">
        <div>
          <span className="users-label">
            GESTIÓN DEL RESTAURANTE
          </span>

          <h1>Usuarios</h1>

          <p>
            Administra los usuarios y sus permisos dentro del sistema.
          </p>
        </div>

        <Button
          type="button"
          variant="dark"
          onClick={openCreateForm}
        >
          + Nuevo usuario
        </Button>
      </header>

      {error && (
        <div className="users-message users-message-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="users-message users-message-success" role="status">
          {success}
        </div>
      )}

      <section className="users-catalog">
        <div className="users-catalog-header">
          <div>
            <h2>Usuarios registrados</h2>
            <p>
              {loading
                ? 'Cargando usuarios...'
                : `${users.length} usuarios registrados`}
            </p>
          </div>
        </div>

        <UsersTable
          users={users}
          loading={loading}
          onEdit={handleEdit}
          onToggleActive={handleToggleActive}
        />
      </section>

      {isFormOpen && (
        <UserForm
          formData={formData}
          editingUser={editingUser}
          saving={saving}
          onChange={handleChange}
          onActiveChange={handleActiveChange}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}
    </section>
  )
}

export default Users
