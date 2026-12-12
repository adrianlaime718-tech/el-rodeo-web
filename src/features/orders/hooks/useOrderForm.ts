import { useState } from 'react'

import type { Product } from '../../../types/product'

import type {
  FormData,
  FormItem,
} from '../components/OrderForm'

function useOrderForm(products: Product[]) {
  const [formData, setFormData] = useState<FormData>({
    type: 'mesa',
    table_id: '',
    customer_name: '',
    items: [
      {
        product_id: '',
        quantity: '1',
      },
    ],
    status: 'pending',
  })

  const resetFormData = () => {
    setFormData({
      type: 'mesa',
      table_id: '',
      customer_name: '',
      items: [
        {
          product_id: '',
          quantity: '1',
        },
      ],
      status: 'pending',
    })
  }

  const handleFormChange = (
    field: keyof FormData,
    value: string
  ) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const handleItemChange = (
    index: number,
    field: keyof FormItem,
    value: string
  ) => {
    setFormData((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      ),
    }))
  }

  const addItem = () => {
    setFormData((current) => ({
      ...current,
      items: [
        ...current.items,
        {
          product_id: '',
          quantity: '1',
        },
      ],
    }))
  }

  const removeItem = (index: number) => {
    setFormData((current) => {
      if (current.items.length === 1) {
        return current
      }

      return {
        ...current,
        items: current.items.filter(
          (_, itemIndex) => itemIndex !== index
        ),
      }
    })
  }

  const getFormTotal = () => {
    return formData.items.reduce((total, item) => {
      const product = products.find(
        (currentProduct) =>
          currentProduct.id === Number(item.product_id)
      )

      if (!product) {
        return total
      }

      return (
        total +
        Number(product.price) * Number(item.quantity || 0)
      )
    }, 0)
  }

  const validateItems = (
    setError: (message: string) => void
  ) => {
    if (formData.items.length === 0) {
      setError('Agrega al menos un producto.')
      return false
    }

    const invalidItem = formData.items.some(
      (item) =>
        !item.product_id ||
        Number(item.quantity) < 1
    )

    if (invalidItem) {
      setError(
        'Selecciona un producto y una cantidad válida para cada producto.'
      )
      return false
    }

    return true
  }

  return {
    formData,
    setFormData,
    resetFormData,
    handleFormChange,
    handleItemChange,
    addItem,
    removeItem,
    getFormTotal,
    validateItems,
  }
}

export default useOrderForm
