import { useEffect, useMemo, useState } from 'react'

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../../services/api'

import type { Category } from '../../../types/category'

export interface CategoryFormData {
  name: string
  description: string
  is_active: boolean
}

export type CategoryStatusFilter = 'all' | 'active' | 'inactive'

const initialFormData: CategoryFormData = {
  name: '',
  description: '',
  is_active: true,
}

export default function useCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] =
    useState<CategoryStatusFilter>('all')

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null)
  const [formData, setFormData] =
    useState<CategoryFormData>(initialFormData)

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => {
        setError('No se pudieron cargar las categorías.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const normalizedSearch = search.trim().toLowerCase()

      const matchesSearch =
        category.name.toLowerCase().includes(normalizedSearch) ||
        (category.description ?? '').toLowerCase().includes(normalizedSearch)

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && category.is_active) ||
        (statusFilter === 'inactive' && !category.is_active)

      return matchesSearch && matchesStatus
    })
  }, [categories, search, statusFilter])

  const openCreateForm = () => {
    setEditingCategoryId(null)
    setFormData(initialFormData)
    setError('')
    setIsFormOpen(true)
  }

  const openEditForm = (category: Category) => {
    setEditingCategoryId(category.id)

    setFormData({
      name: category.name,
      description: category.description ?? '',
      is_active: category.is_active,
    })

    setError('')
    setIsFormOpen(true)
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setEditingCategoryId(null)
    setFormData(initialFormData)
    setError('')
  }

  const saveCategory = async () => {
    setSaving(true)
    setError('')

    const categoryData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      is_active: formData.is_active,
    }

    try {
      if (editingCategoryId !== null) {
        const updatedCategory = await updateCategory(
          editingCategoryId,
          categoryData
        )

        setCategories((current) =>
          current.map((category) =>
            category.id === editingCategoryId
              ? updatedCategory
              : category
          )
        )
      } else {
        const newCategory = await createCategory(categoryData)

        setCategories((current) => [...current, newCategory])
      }

      closeForm()
    } catch {
      setError(
        editingCategoryId !== null
          ? 'No se pudo actualizar la categoría.'
          : 'No se pudo crear la categoría.'
      )
    } finally {
      setSaving(false)
    }
  }

  const removeCategory = async (category: Category) => {
    const confirmed = window.confirm(
      `¿Estás seguro de eliminar la categoría "${category.name}"?`
    )

    if (!confirmed) return

    setError('')

    try {
      await deleteCategory(category.id)

      setCategories((current) =>
        current.filter((item) => item.id !== category.id)
      )
    } catch {
      setError('No se pudo eliminar la categoría.')
    }
  }

  return {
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
  }
}
