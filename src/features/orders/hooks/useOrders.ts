import { useEffect, useState } from 'react'

import {
  getOrders,
  getProducts,
  getTables,
  createOrder,
  updateOrder,
  updateOrderItems,
  deleteOrder,
} from '../../../services/api'

import type { Order } from '../../../types/order'
import type { Product } from '../../../types/product'
import type { Table } from '../../../types/table'

interface NewOrderData {
  type: 'mesa' | 'para_llevar'
  table_id: number | null
  customer_name: string | null
  items: {
    product_id: number
    quantity: number
  }[]
}

interface OrderItemData {
  product_id: number
  quantity: number
}

function useOrders(role: string) {
  const [orders, setOrders] = useState<Order[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [tables, setTables] = useState<Table[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadData = async () => {
      try {
        const [ordersData, productsData] = await Promise.all([
          getOrders(),
          getProducts(),
        ])

        setOrders(ordersData)
        setProducts(productsData)

        if (
          role === 'admin' ||
          role === 'mesero' ||
          role === 'cajero'
        ) {
          const tablesData = await getTables()
          setTables(tablesData)
        }
      } catch {
        setError('No se pudieron cargar los pedidos.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [role])

  const refreshOrders = async () => {
    const refreshedOrders = await getOrders()
    setOrders(refreshedOrders)
  }

  const createNewOrder = async (data: NewOrderData) => {
    const newOrder = await createOrder(data)

    setOrders((current) => [newOrder, ...current])

    return newOrder
  }

  const updateExistingOrder = async (
    orderId: number,
    items?: OrderItemData[],
    status?: string
  ) => {
    if (items !== undefined) {
      await updateOrderItems(orderId, items)
    }

    if (status !== undefined) {
      await updateOrder(orderId, { status })
    }

    await refreshOrders()
  }

  const removeOrder = async (orderId: number) => {
    await deleteOrder(orderId)

    setOrders((current) =>
      current.filter((order) => order.id !== orderId)
    )
  }

  return {
    orders,
    setOrders,
    products,
    tables,
    loading,
    error,
    setError,
    refreshOrders,
    createNewOrder,
    updateExistingOrder,
    removeOrder,
  }
}

export default useOrders
