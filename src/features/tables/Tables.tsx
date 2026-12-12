import useTables from './hooks/useTables'

import TableStats from './components/TableStats'
import TableFilters from './components/TableFilters'
import TableForm from './components/TableForm'
import TableGrid from './components/TableGrid'
import PageHeader from '../../components/ui/PageHeader'

import './Tables.css'

function Tables() {
  const {
    tables,
    filteredTables,
    formData,
    setFormData,
    editingTable,
    loading,
    saving,
    error,
    success,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    activeCount,
    inactiveCount,
    resetForm,
    openEditForm,
    saveTable,
    toggleTableStatus,
  } = useTables()

  return (
    <section className="tables-page">
      {/* <header className="tables-header">
        <div>
          <span className="tables-eyebrow">ADMINISTRACIÓN</span>
          <h2>Mesas</h2>
          <p>Administra las mesas disponibles en el restaurante.</p>
        </div>
      </header> */}
      <PageHeader
        eyebrow="ADMINISTRACIÓN"
        title="Mesas"
        description="Administra las mesas disponibles en el restaurante."
      />

      <TableStats
        total={tables.length}
        active={activeCount}
        inactive={inactiveCount}
      />

      {error && (
        <div className="tables-message tables-message-error" role="alert">
          <span>!</span>
          {error}
        </div>
      )}

      {success && (
        <div className="tables-message tables-message-success" role="status">
          <span>✓</span>
          {success}
        </div>
      )}

      <div className="tables-content">
        <TableForm
          formData={formData}
          editingTable={editingTable}
          saving={saving}
          onChange={setFormData}
          onSubmit={saveTable}
          onCancel={resetForm}
        />

        <section className="tables-list-card">
          <div className="tables-list-header">
            <div>
              <h3>Mesas registradas</h3>
              <p>Consulta y administra las mesas del restaurante.</p>
            </div>

            <span className="tables-count">
              {filteredTables.length} de {tables.length}
            </span>
          </div>

          <TableFilters
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
          />

          <TableGrid
            tables={filteredTables}
            loading={loading}
            onEdit={openEditForm}
            onToggleStatus={toggleTableStatus}
          />
        </section>
      </div>
    </section>
  )
}

export default Tables
