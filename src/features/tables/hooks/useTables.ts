import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'

import {
  createTable,
  getTables,
  updateTable,
} from '../../../services/api'

import type { Table } from '../../../types/table'

export interface TableFormData {
  name: string
  is_active: boolean
}

export type TableStatusFilter = 'all' | 'active' | 'inactive'

const emptyForm: TableFormData = {
  name: '',
  is_active: true,
}

const sortTables = (tables: Table[]): Table[] =>
  [...tables].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, {
      numeric: true,
      sensitivity: 'base',
    })
  )

function useTables() {
  const [tables, setTables] = useState<Table[]>([])
  const [formData, setFormData] = useState<TableFormData>(emptyForm)
  const [editingTable, setEditingTable] = useState<Table | null>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] =
    useState<TableStatusFilter>('all')

  useEffect(() => {
    const loadTables = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getTables()
        setTables(sortTables(data))
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : 'No se pudieron cargar las mesas'
        )
      } finally {
        setLoading(false)
      }
    }

    loadTables()
  }, [])

  const filteredTables = useMemo(() => {
    return tables.filter((table) => {
      const matchesSearch = table.name
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && table.is_active) ||
        (statusFilter === 'inactive' && !table.is_active)

      return matchesSearch && matchesStatus
    })
  }, [tables, search, statusFilter])

  const resetForm = () => {
    setFormData(emptyForm)
    setEditingTable(null)
    setError('')
  }

  const openEditForm = (table: Table) => {
    setEditingTable(table)
    setFormData({
      name: table.name,
      is_active: table.is_active,
    })
    setError('')
    setSuccess('')
  }

  const saveTable = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      if (editingTable) {
        const updatedTable = await updateTable(editingTable.id, {
          name: formData.name,
          is_active: formData.is_active,
        })

        setTables((current) =>
          sortTables(
            current.map((table) =>
              table.id === updatedTable.id ? updatedTable : table
            )
          )
        )

        setSuccess('Mesa actualizada correctamente.')
      } else {
        const newTable = await createTable({
          name: formData.name,
          is_active: formData.is_active,
        })

        setTables((current) => sortTables([...current, newTable]))

        setSuccess('Mesa creada correctamente.')
      }

      resetForm()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo guardar la mesa'
      )
    } finally {
      setSaving(false)
    }
  }

  const toggleTableStatus = async (table: Table) => {
    setError('')
    setSuccess('')

    try {
      const updatedTable = await updateTable(table.id, {
        is_active: !table.is_active,
      })

      setTables((current) =>
        current.map((item) =>
          item.id === updatedTable.id ? updatedTable : item
        )
      )

      setSuccess(
        updatedTable.is_active
          ? 'Mesa activada correctamente.'
          : 'Mesa desactivada correctamente.'
      )
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo cambiar el estado de la mesa'
      )
    }
  }

  const activeCount = tables.filter((table) => table.is_active).length
  const inactiveCount = tables.length - activeCount

  return {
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
  }
}

export default useTables
