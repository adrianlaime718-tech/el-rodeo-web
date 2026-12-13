import type { FormEvent, Dispatch, SetStateAction } from 'react'

import Modal from '../../../components/ui/Modal'
import Button from '../../../components/ui/Button'
import type { CategoryFormData } from '../hooks/useCategories'

interface CategoryFormProps {
  formData: CategoryFormData
  setFormData: Dispatch<SetStateAction<CategoryFormData>>
  editing: boolean
  saving: boolean
  onClose: () => void
  onSave: () => Promise<void>
}

function CategoryForm({
  formData,
  setFormData,
  editing,
  saving,
  onClose,
  onSave,
}: CategoryFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void onSave()
  }

  return (
    <Modal
      title={editing ? 'Editar categoría' : 'Nueva categoría'}
      eyebrow="CATÁLOGO"
      description={
        editing
          ? 'Actualiza la información de esta categoría.'
          : 'Completa los datos para agregar una categoría.'
      }
      onClose={onClose}
      closeDisabled={saving}
      maxWidth={540}
    >
      <form onSubmit={handleSubmit}>
        <div className="category-form-fields">
          <div className="form-field">
            <label className="form-label" htmlFor="category-name">Nombre</label>
            <input
              className="form-control"
              id="category-name"
              type="text"
              placeholder="Ej. Bebidas"
              value={formData.name}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              maxLength={255}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="category-description">Descripción</label>
            <textarea
              className="form-control"
              id="category-description"
              placeholder="Describe brevemente la categoría..."
              value={formData.description}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              rows={4}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="category-status">Estado</label>
            <select
              className="form-control"
              id="category-status"
              value={formData.is_active ? 'true' : 'false'}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  is_active: event.target.value === 'true',
                }))
              }
            >
              <option value="true">Activa</option>
              <option value="false">Inactiva</option>
            </select>
          </div>
        </div>

        <div className="form-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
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
              : editing
                ? 'Guardar cambios'
                : 'Crear categoría'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default CategoryForm
