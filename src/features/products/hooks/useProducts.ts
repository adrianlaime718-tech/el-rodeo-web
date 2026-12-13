import { useEffect, useMemo, useState } from 'react'

import {
  getProducts,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../../../services/api'

import type { Product } from '../../../types/product'
import type { Category } from '../../../types/category'

export interface ProductFormData {
  name: string
  description: string
  category_id: string
  price: string
  is_available: boolean
}

const initialFormData: ProductFormData = {
  name: '',
  description: '',
  category_id: '',
  price: '',
  is_available: true,
}

export type AvailabilityFilter = 'all' | 'available' | 'unavailable'

export default function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [availabilityFilter, setAvailabilityFilter] =
    useState<AvailabilityFilter>('all')

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProductId, setEditingProductId] = useState<number | null>(null)
  const [formData, setFormData] = useState<ProductFormData>(initialFormData)

  useEffect(() => {
    async function loadData() {
      try {
        const productsData = await getProducts()
        setProducts(productsData)
      } catch {
        setError('No se pudieron cargar los productos.')
      } finally {
        setLoading(false)
      }

      try {
        const categoriesData = await getCategories()
        setCategories(categoriesData)
      } catch {
        setError('No se pudieron cargar las categorías.')
      }
    }

    void loadData()
  }, [])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.trim().toLowerCase())

      const matchesCategory =
        categoryFilter === 'all' ||
        String(product.category_id) === categoryFilter

      const matchesAvailability =
        availabilityFilter === 'all' ||
        (availabilityFilter === 'available' && product.is_available) ||
        (availabilityFilter === 'unavailable' && !product.is_available)

      return matchesSearch && matchesCategory && matchesAvailability
    })
  }, [products, search, categoryFilter, availabilityFilter])

  const openCreateForm = () => {
    setEditingProductId(null)
    setFormData(initialFormData)
    setError('')
    setIsFormOpen(true)
  }

  const openEditForm = (product: Product) => {
    setEditingProductId(product.id)

    setFormData({
      name: product.name,
      description: product.description ?? '',
      category_id: String(product.category_id),
      price: product.price,
      is_available: product.is_available,
    })

    setError('')
    setIsFormOpen(true)
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setEditingProductId(null)
    setFormData(initialFormData)
    setError('')
  }

  const saveProduct = async () => {
    setSaving(true)
    setError('')

    const productData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      category_id: Number(formData.category_id),
      price: Number(formData.price),
      is_available: formData.is_available,
    }

    try {
      if (editingProductId !== null) {
        const updatedProduct = await updateProduct(
          editingProductId,
          productData
        )

        setProducts((current) =>
          current.map((product) =>
            product.id === editingProductId ? updatedProduct : product
          )
        )
      } else {
        const newProduct = await createProduct(productData)

        setProducts((current) => [newProduct, ...current])
      }

      closeForm()
    } catch {
      setError(
        editingProductId !== null
          ? 'No se pudo actualizar el producto.'
          : 'No se pudo crear el producto.'
      )
    } finally {
      setSaving(false)
    }
  }

  const removeProduct = async (product: Product) => {
    const confirmed = window.confirm(
      `¿Estás seguro de eliminar el producto "${product.name}"?`
    )

    if (!confirmed) return

    setError('')

    try {
      await deleteProduct(product.id)

      setProducts((current) =>
        current.filter((item) => item.id !== product.id)
      )
    } catch {
      setError('No se pudo eliminar el producto.')
    }
  }

  return {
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
  }
}
