import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import {
  createUser,
  getUsers,
  updateUser,
} from '../../../services/api'
import type { User } from '../../../types/user'

export type UserFormData = {
  name: string
  email: string
  password: string
  role: User['role']
  is_active: boolean
}

const emptyForm: UserFormData = {
  name: '',
  email: '',
  password: '',
  role: 'mesero',
  is_active: true,
}

export function useUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [formData, setFormData] = useState<UserFormData>(emptyForm)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)

  const loadUsers = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await getUsers()
      setUsers(data)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudieron cargar los usuarios'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleActiveChange = (isActive: boolean) => {
    setFormData((current) => ({
      ...current,
      is_active: isActive,
    }))
  }

  const resetForm = () => {
  setFormData(emptyForm)
  setEditingUser(null)
  setError('')
}

  const openCreateForm = () => {
    resetForm()
    setSuccess('')
    setIsFormOpen(true)
  }

  const closeForm = () => {
    if (saving) return

    resetForm()
    setIsFormOpen(false)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      if (editingUser) {
        const data: {
          name: string
          email: string
          role: User['role']
          is_active: boolean
          password?: string
        } = {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          is_active: formData.is_active,
        }

        if (formData.password.trim()) {
          data.password = formData.password
        }

        const updatedUser = await updateUser(editingUser.id, data)

        setUsers((current) =>
          current.map((user) =>
            user.id === updatedUser.id ? updatedUser : user
          )
        )

        setSuccess('Usuario actualizado correctamente.')
      } else {
        const newUser = await createUser({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          is_active: formData.is_active,
        })

        setUsers((current) => [...current, newUser])
        setSuccess('Usuario creado correctamente.')
      }

      resetForm()
      setIsFormOpen(false)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo guardar el usuario'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (user: User) => {
    setEditingUser(user)
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      is_active: user.is_active,
    })
    setError('')
    setSuccess('')
    setIsFormOpen(true)
  }

  const handleToggleActive = async (user: User) => {
    setError('')
    setSuccess('')

    try {
      const updatedUser = await updateUser(user.id, {
        is_active: !user.is_active,
      })

      setUsers((current) =>
        current.map((item) =>
          item.id === updatedUser.id ? updatedUser : item
        )
      )

      setSuccess(
        updatedUser.is_active
          ? 'Usuario activado correctamente.'
          : 'Usuario desactivado correctamente.'
      )
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo cambiar el estado del usuario'
      )
    }
  }

  return {
    users,
    formData,
    editingUser,
    loading,
    saving,
    error,
    success,
    handleChange,
    handleActiveChange,
    handleSubmit,
    handleEdit,
    handleToggleActive,
    resetForm,
    isFormOpen,
    openCreateForm,
    closeForm,
  }
}
