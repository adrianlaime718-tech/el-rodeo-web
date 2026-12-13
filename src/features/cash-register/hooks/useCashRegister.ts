import { useCallback, useEffect, useState } from 'react'

import {
  getCurrentCashRegister,
  getCashRegisters,
  getCashRegister,
  openCashRegister,
  createCashMovement,
  closeCashRegister,
} from '../../../services/api'

import type {
  CashRegister,
  CashMovement,
  CashMovementType,
} from '../types/cashRegister'

import type { User } from '../../../types/user'

function useCashRegister(
  user: Pick<User, 'id' | 'name' | 'role'> | null
) {
  const [currentRegister, setCurrentRegister] =
    useState<CashRegister | null>(null)

  const [registers, setRegisters] = useState<CashRegister[]>([])
  const [selectedRegister, setSelectedRegister] =
    useState<CashRegister | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadCurrentRegister = useCallback(async () => {
    const data = await getCurrentCashRegister()
    setCurrentRegister(data)
    return data
  }, [])

  const loadRegisters = useCallback(async () => {
    const data = await getCashRegisters()
    setRegisters(data)
    return data
  }, [])

  const loadRegisterDetail = useCallback(async (id: number) => {
    const data = await getCashRegister(id)
    setSelectedRegister(data)
    return data
  }, [])

  const refresh = useCallback(async () => {
    setError('')

    try {
      await Promise.all([
        loadCurrentRegister(),
        loadRegisters(),
      ])
    } catch {
      setError('No se pudo actualizar la información de caja.')
    }
  }, [loadCurrentRegister, loadRegisters])

  useEffect(() => {
    if (!user) {
      setLoading(false)
      setCurrentRegister(null)
      setRegisters([])
      setError('')
      return
    }

    const loadData = async () => {
      setLoading(true)
      setError('')

      try {
        await Promise.all([
          loadCurrentRegister(),
          loadRegisters(),
        ])
      } catch {
        setError('No se pudo cargar la información de caja.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [loadCurrentRegister, loadRegisters, user])

  const openRegister = async (openingAmount: number) => {
    setError('')

    try {
      const data = await openCashRegister(openingAmount)

      setCurrentRegister(data)
      await loadRegisters()

      return data
    } catch (err) {
      const message = err instanceof Error
        ? err.message
        : 'No se pudo abrir la caja.'

      setError(message)
      throw err
    }
  }

  const addMovement = async (
    type: CashMovementType,
    amount: number,
    concept: string
  ): Promise<CashMovement> => {
    if (!currentRegister) {
      throw new Error('No tienes una caja abierta.')
    }

    setError('')

    try {
      const movement = await createCashMovement(currentRegister.id, {
        type,
        amount,
        concept,
      })

      const updatedRegister = await getCashRegister(currentRegister.id)

      setCurrentRegister(updatedRegister)

      if (selectedRegister?.id === updatedRegister.id) {
        setSelectedRegister(updatedRegister)
      }

      await loadRegisters()

      return movement
    } catch (err) {
      const message = err instanceof Error
        ? err.message
        : 'No se pudo registrar el movimiento.'

      setError(message)
      throw err
    }
  }

  const closeRegister = async (countedCash: number) => {
    if (!currentRegister) {
      throw new Error('No tienes una caja abierta.')
    }

    setError('')

    try {
      const data = await closeCashRegister(
        currentRegister.id,
        countedCash
      )

      setCurrentRegister(null)
      setSelectedRegister(data)

      await loadRegisters()

      return data
    } catch (err) {
      const message = err instanceof Error
        ? err.message
        : 'No se pudo cerrar la caja.'

      setError(message)
      throw err
    }
  }

  return {
    currentRegister,
    registers,
    selectedRegister,
    loading,
    error,
    setError,
    loadCurrentRegister,
    loadRegisters,
    loadRegisterDetail,
    refresh,
    openRegister,
    addMovement,
    closeRegister,
  }
}

export default useCashRegister
