import type { FormEvent, ChangeEvent } from 'react'

import Modal from '../../../components/ui/Modal'
import Button from '../../../components/ui/Button'
import type { User } from '../../../types/user'
import type { UserFormData } from '../hooks/useUsers'

interface UserFormProps {
  formData: UserFormData
  editingUser: User | null
  saving: boolean
  onChange: (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void
  onActiveChange: (isActive: boolean) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onCancel: () => void
}

function UserForm({
  formData,
  editingUser,
  saving,
  onChange,
  onActiveChange,
  onSubmit,
  onCancel,
}: UserFormProps) {
  return (
    <Modal
      title={editingUser ? 'Editar usuario' : 'Nuevo usuario'}
      eyebrow="USUARIOS"
      description={
        editingUser
          ? 'Actualiza la información del usuario.'
          : 'Completa los datos para registrar un nuevo usuario.'
      }
      onClose={onCancel}
      closeDisabled={saving}
      maxWidth={580}
    >
      <form onSubmit={onSubmit}>
        <div className="user-form-grid">
          <div className="form-field user-field-full">
            <label className="form-label" htmlFor="user-name">
              Nombre
            </label>
            <input
              className="form-control"
              id="user-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Nombre completo"
              value={formData.name}
              onChange={onChange}
              required
              maxLength={255}
            />
          </div>

          <div className="form-field user-field-full">
            <label className="form-label" htmlFor="user-email">
              Correo electrónico
            </label>
            <input
              className="form-control"
              id="user-email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="correo@ejemplo.com"
              value={formData.email}
              onChange={onChange}
              required
            />
          </div>

          <div className="form-field user-field-full">
            <label className="form-label" htmlFor="user-password">
              Contraseña
              {editingUser && ' (opcional al editar)'}
            </label>
            <input
              className="form-control"
              id="user-password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder={
                editingUser
                  ? 'Dejar vacío para conservar la actual'
                  : 'Mínimo 8 caracteres'
              }
              value={formData.password}
              onChange={onChange}
              required={!editingUser}
              minLength={8}
            />
          </div>

          <div className="form-field user-field-full">
            <label className="form-label" htmlFor="user-role">
              Rol
            </label>
            <select
              className="form-control"
              id="user-role"
              name="role"
              value={formData.role}
              onChange={onChange}
            >
              <option value="admin">Administrador</option>
              <option value="mesero">Mesero</option>
              <option value="cocina">Cocina</option>
              <option value="cajero">Cajero</option>
            </select>
          </div>

          <label className="form-checkbox">
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={(event) =>
                onActiveChange(event.target.checked)
              }
            />
            Usuario activo
          </label>
        </div>

        <div className="form-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={saving}
          >
            Cancelar
          </Button>

          <Button
            type="submit"
            variant="dark"
            disabled={saving}
          >
            {saving
              ? 'Guardando...'
              : editingUser
                ? 'Guardar cambios'
                : 'Crear usuario'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default UserForm
