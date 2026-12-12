import type { FormEvent, Dispatch, SetStateAction } from 'react'

import Modal from '../../../components/ui/Modal'
import type { Category } from '../../../types/category'
import type { ProductFormData } from '../hooks/useProducts'
import Button from '../../../components/ui/Button'

interface ProductFormProps {
  categories: Category[]
  formData: ProductFormData
  setFormData: Dispatch<SetStateAction<ProductFormData>>
  editing: boolean
  saving: boolean
  onClose: () => void
  onSave: () => Promise<void>
}

function ProductForm({
  categories,
  formData,
  setFormData,
  editing,
  saving,
  onClose,
  onSave,
}: ProductFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void onSave()
  }

  return (
    <Modal
      title={editing ? 'Editar producto' : 'Nuevo producto'}
      eyebrow="CATÁLOGO"
      description={
        editing
          ? 'Actualiza la información del producto.'
          : 'Completa los datos para agregar un producto.'
      }
      onClose={onClose}
      closeDisabled={saving}
      maxWidth={580}
    >
      <form onSubmit={handleSubmit}>
        <div className="product-form-grid">
          <div className="form-field product-field-full">
            <label className="form-label" htmlFor="product-name">
              Nombre del producto
            </label>
            <input
              className="form-control"
              id="product-name"
              type="text"
              placeholder="Ej. Hamburguesa clásica"
              value={formData.name}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              required
              maxLength={255}
            />
          </div>

          <div className="form-field product-field-full">
            <label className="form-label" htmlFor="product-description">
              Descripción
            </label>
            <textarea
              className="form-control"
              id="product-description"
              placeholder="Describe brevemente el producto..."
              value={formData.description}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              rows={3}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="product-category">
              Categoría
            </label>
            <select
              className="form-control"
              id="product-category"
              value={formData.category_id}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  category_id: event.target.value,
                }))
              }
              required
            >
              <option value="">Selecciona una categoría</option>
              {categories
                .filter((category) => category.is_active)
                .map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="product-price">
              Precio (Bs.)
            </label>
            <input
              className="form-control"
              id="product-price"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={formData.price}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  price: event.target.value,
                }))
              }
              required
            />
          </div>

          <div className="form-field product-field-full">
            <label className="form-label" htmlFor="product-availability">
              Disponibilidad
            </label>
            <select
              className="form-control"
              id="product-availability"
              value={formData.is_available ? 'true' : 'false'}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  is_available: event.target.value === 'true',
                }))
              }
            >
              <option value="true">Disponible</option>
              <option value="false">No disponible</option>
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
                : 'Crear producto'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default ProductForm
