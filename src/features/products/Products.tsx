import useProducts from './hooks/useProducts'

import ProductStats from './components/ProductStats'
import ProductFilters from './components/ProductFilters'
import ProductTable from './components/ProductTable'
// import ProductTable from './components/ProductTableOld'
import ProductForm from './components/ProductForm'
// import ProductForm from './components/ProductFormOld'
import Button from '../../components/ui/Button'
import PageHeader from '../../components/ui/PageHeader'

import './Products.css'

function Products() {
  const {
    products,
    categories,
    filteredProducts,
    loading,
    saving,
    error,
    setError,
    search,
    setSearch,
    categoryFilter,
    setCategoryFilter,
    availabilityFilter,
    setAvailabilityFilter,
    isFormOpen,
    editingProductId,
    formData,
    setFormData,
    openCreateForm,
    openEditForm,
    closeForm,
    saveProduct,
    removeProduct,
  } = useProducts()

  return (
    <section className="page products">
      <PageHeader
        eyebrow="GESTIÓN DEL RESTAURANTE"
        title="Productos"
        description="Administra el catálogo, los precios y la disponibilidad de los productos de El Rodeo."
        action={
          <Button type="button" onClick={openCreateForm}>
            + Nuevo producto
          </Button>
        }
      />

      {error && (
        <div className="products-error" role="alert">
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

      <ProductStats products={products} />

      <section className="products-catalog">
        <div className="products-catalog-header">
          <div>
            <h2>Catálogo de productos</h2>
            <p>
              {loading
                ? 'Cargando catálogo...'
                : `${filteredProducts.length} productos encontrados`}
            </p>
          </div>
        </div>

        <ProductFilters
          categories={categories}
          search={search}
          categoryFilter={categoryFilter}
          availabilityFilter={availabilityFilter}
          onSearchChange={setSearch}
          onCategoryChange={setCategoryFilter}
          onAvailabilityChange={setAvailabilityFilter}
        />

        <ProductTable
          products={filteredProducts}
          loading={loading}
          onEdit={openEditForm}
          onDelete={removeProduct}
        />
      </section>

      {isFormOpen && (
        <ProductForm
          categories={categories}
          formData={formData}
          setFormData={setFormData}
          editing={editingProductId !== null}
          saving={saving}
          onClose={closeForm}
          onSave={saveProduct}
        />
      )}
    </section>
  )
}

export default Products
