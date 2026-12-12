import useCategories from './hooks/useCategories'

import CategoryStats from './components/CategoryStats'
import CategoryFilters from './components/CategoryFilters'
import CategoryTable from './components/CategoryTable'
// import CategoryTable from './components/CategoryTableOld'
import CategoryForm from './components/CategoryForm'
// import CategoryForm from './components/CategoryFormOld'
import Button from '../../components/ui/Button'
import PageHeader from '../../components/ui/PageHeader'


import './Categories.css'

function Categories() {
  const {
    categories,
    filteredCategories,
    loading,
    saving,
    error,
    setError,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    isFormOpen,
    editingCategoryId,
    formData,
    setFormData,
    openCreateForm,
    openEditForm,
    closeForm,
    saveCategory,
    removeCategory,
  } = useCategories()

  return (
    <section className="page categories">
      {/* <header className="categories-header">
        <div>
          <span className="categories-label">
            GESTIÓN DEL RESTAURANTE
          </span>

          <h1>Categorías</h1>

          <p>
            Organiza y administra las categorías del catálogo de El Rodeo.
          </p>
        </div>

        <Button
          type="button"
          onClick={openCreateForm}
        >
          + Nuevo categoría
        </Button>
      </header> */}
      <PageHeader
        eyebrow="GESTIÓN DEL RESTAURANTE"
        title="Categorías"
        description="Organiza y administra las categorías del catálogo de El Rodeo."
        action={
          <Button type="button" onClick={openCreateForm}>
            + Nueva categoría
          </Button>
        }
      />

      {error && (
        <div className="categories-error" role="alert">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Cerrar mensaje"
          >
            ×
          </button>
        </div>
      )}

      <CategoryStats categories={categories} />

      <section className="categories-catalog">
        <div className="categories-catalog-header">
          <div>
            <h2>Catálogo de categorías</h2>
            <p>
              {loading
                ? 'Cargando categorías...'
                : `${filteredCategories.length} categorías encontradas`}
            </p>
          </div>
        </div>

        <CategoryFilters
          search={search}
          statusFilter={statusFilter}
          onSearchChange={setSearch}
          onStatusChange={setStatusFilter}
        />

        <CategoryTable
          categories={filteredCategories}
          loading={loading}
          onEdit={openEditForm}
          onDelete={removeCategory}
        />
      </section>

      {isFormOpen && (
        <CategoryForm
          formData={formData}
          setFormData={setFormData}
          editing={editingCategoryId !== null}
          saving={saving}
          onClose={closeForm}
          onSave={saveCategory}
        />
      )}
    </section>
  )
}

export default Categories
