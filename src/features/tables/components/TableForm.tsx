import type { FormEvent } from 'react'
import type { Table } from '../../../types/table'
import type { TableFormData } from '../hooks/useTables'
import Button from '../../../components/ui/Button'

interface TableFormProps {
  formData: TableFormData
  editingTable: Table | null
  saving: boolean
  onChange: (data: TableFormData) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onCancel: () => void
}

function TableForm({
  formData,
  editingTable,
  saving,
  onChange,
  onSubmit,
  onCancel,
}: TableFormProps) {
  return (
    <section className="tables-form-card">
      <div className="tables-section-heading">
        <div>
          <span className="tables-eyebrow">GESTIÓN DE MESAS</span>
          <h3>{editingTable ? 'Editar mesa' : 'Nueva mesa'}</h3>
        </div>
        <span className="tables-heading-icon">▦</span>
      </div>

      <form onSubmit={onSubmit}>
        <div className="tables-form-group form-field">
          <label className="form-label" htmlFor="table-name">Nombre de la mesa</label>
          <input
            className="form-control"
            id="table-name"
            type="text"
            value={formData.name}
            onChange={(event) =>
              onChange({ ...formData, name: event.target.value })
            }
            placeholder="Ej. Mesa 1"
            maxLength={50}
            required
          />
        </div>

        <label className="tables-checkbox form-checkbox">
          <input
            type="checkbox"
            checked={formData.is_active}
            onChange={(event) =>
              onChange({
                ...formData,
                is_active: event.target.checked,
              })
            }
          />
          <span>
            <strong>Mesa activa</strong>
            <small>Disponible para registrar pedidos.</small>
          </span>
        </label>

        <div className="tables-form-actions">
          <Button
            type="submit"
            variant="dark"
            disabled={saving}
          >
            {saving
              ? 'Guardando...'
              : editingTable
                ? 'Guardar cambios'
                : 'Crear mesa'}
          </Button>

          {editingTable && (
            <Button
              type="button"
              variant="secondary"
              onClick={onCancel}
              disabled={saving}
            >
              Cancelar
            </Button>
          )}
        </div>
      </form>
    </section>
  )
}

export default TableForm
