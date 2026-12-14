import type { Category } from '../types/category'
import type { Order } from '../types/order'
import type { Product } from '../types/product'
import type { Table } from '../types/table'
import type { User } from '../types/user'
import type {
  CashRegister,
  CashMovement,
  CashMovementType,
} from '../features/cash-register/types/cashRegister'
import type {
  SalesReportData,
  SalesReportParams,
} from '../features/sales-reports/types/salesReport'

const API_URL = 'http://localhost:8000/api'

export class ApiError extends Error {
  public status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function authHeaders(): HeadersInit {
  const token = localStorage.getItem('token')

  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
  }
}

async function handleApiError(
  response: Response,
  fallbackMessage: string
): Promise<never> {
  const data = await response.json().catch(() => null)

  throw new ApiError(
    data?.message || fallbackMessage,
    response.status
  )
}

interface ProductsResponse {
  data: Product[]
}

interface CategoriesResponse {
  data: Category[]
}

export interface DashboardData {
  orders_count: number
  pending_count: number
  completed_count: number
  paid_count: number
  total_sales: number | string
  recent_orders: Order[]
}

interface DashboardResponse {
  data: DashboardData
}

interface OrdersResponse {
  data: Order[]
  meta: {
    current_page: number
    last_page: number
  }
  links: {
    next: string | null
  }
}

interface TablesResponse {
  data: Table[]
}

interface UsersResponse {
  data: User[]
}

export async function getMe(): Promise<User> {
  const response = await fetch(`${API_URL}/me`, {
    headers: authHeaders(),
  })

  if (!response.ok) {
    await handleApiError(response, 'No se pudo verificar la sesión')
  }

  const result: { data: User } = await response.json()
  return result.data
}

// ====================
// PRODUCTOS
// ====================

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(`${API_URL}/products`, {
    headers: authHeaders(),
  })

  if (!response.ok) {
    throw new Error('Error al obtener los productos')
  }

  const result: ProductsResponse = await response.json()
  return result.data
}

export async function createProduct(
  product: {
    name: string
    description?: string
    price: number
    category_id: number
    is_available?: boolean
  }
): Promise<Product> {
  const response = await fetch(`${API_URL}/products`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(product),
  })

  if (!response.ok) {
    throw new Error('Error al crear el producto')
  }

  const result = await response.json()
  return result.data
}

export async function updateProduct(
  id: number,
  product: {
    name?: string
    description?: string
    price?: number
    category_id?: number
    is_available?: boolean
  }
): Promise<Product> {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(product),
  })

  if (!response.ok) {
    throw new Error('Error al actualizar el producto')
  }

  const result = await response.json()
  return result.data
}

export async function deleteProduct(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  })

  if (!response.ok) {
    throw new Error('Error al eliminar el producto')
  }
}

// ====================
// CATEGORÍAS
// ====================

export async function getCategories(): Promise<Category[]> {
  const response = await fetch(`${API_URL}/categories`, {
    headers: authHeaders(),
  })

  if (!response.ok) {
    throw new Error('Error al obtener las categorías')
  }

  const result: CategoriesResponse = await response.json()
  return result.data
}

export async function createCategory(
  category: Omit<Category, 'id'>
): Promise<Category> {
  const response = await fetch(`${API_URL}/categories`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(category),
  })

  if (!response.ok) {
    throw new Error('Error al crear la categoría')
  }

  const result = await response.json()
  return result.data
}

export async function updateCategory(
  id: number,
  category: Partial<Omit<Category, 'id'>>
): Promise<Category> {
  const response = await fetch(`${API_URL}/categories/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(category),
  })

  if (!response.ok) {
    throw new Error('Error al actualizar la categoría')
  }

  const result = await response.json()
  return result.data
}

export async function deleteCategory(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/categories/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  })

  if (!response.ok) {
    throw new Error('Error al eliminar la categoría')
  }
}

// ====================
// MESAS
// ====================

export async function getTables(): Promise<Table[]> {
  const response = await fetch(`${API_URL}/tables`, {
    headers: authHeaders(),
  })

  if (!response.ok) {
    throw new Error('Error al obtener las mesas')
  }

  const result: TablesResponse = await response.json()
  return result.data
}

export async function createTable(
  table: Pick<Table, 'name'> & Partial<Pick<Table, 'is_active'>>
): Promise<Table> {
  const response = await fetch(`${API_URL}/tables`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(table),
  })

  if (!response.ok) {
    throw new Error('Error al crear la mesa')
  }

  const result = await response.json()
  return result.data
}

export async function updateTable(
  id: number,
  table: Partial<Pick<Table, 'name' | 'is_active'>>
): Promise<Table> {
  const response = await fetch(`${API_URL}/tables/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(table),
  })

  if (!response.ok) {
    throw new Error('Error al actualizar la mesa')
  }

  const result = await response.json()
  return result.data
}

// ====================
// USUARIOS
// ====================

export async function getUsers(): Promise<User[]> {
  const response = await fetch(`${API_URL}/users`, {
    headers: authHeaders(),
  })

  if (!response.ok) {
    throw new Error('Error al obtener los usuarios')
  }

  const result: UsersResponse = await response.json()
  return result.data
}

export async function createUser(
  user: {
    name: string
    email: string
    password: string
    role: User['role']
    is_active?: boolean
  }
): Promise<User> {
  const response = await fetch(`${API_URL}/users`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(user),
  })

  if (!response.ok) {
    await handleApiError(response, 'Error al crear el usuario')
  }

  const result = await response.json()
  return result.data
}

export async function updateUser(
  id: number,
  user: {
    name?: string
    email?: string
    password?: string
    role?: User['role']
    is_active?: boolean
  }
): Promise<User> {
  const response = await fetch(`${API_URL}/users/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(user),
  })

  if (!response.ok) {
    await handleApiError(response, 'Error al actualizar el usuario')
  }

  const result = await response.json()
  return result.data
}

// ====================
// PEDIDOS
// ====================

export async function getOrders(): Promise<Order[]> {
  const orders: Order[] = []
  let page = 1
  let lastPage = 1

  do {
    const response = await fetch(
      `${API_URL}/orders?page=${page}`,
      {
        headers: authHeaders(),
      }
    )

    if (!response.ok) {
      await handleApiError(response, 'Error al obtener los pedidos')
    }

    const result: OrdersResponse = await response.json()

    orders.push(...result.data)

    lastPage = result.meta.last_page
    page++
  } while (page <= lastPage)

  return orders
}

export async function getDashboard(): Promise<DashboardData> {
  const response = await fetch(`${API_URL}/dashboard`, {
    headers: authHeaders(),
  })

  if (!response.ok) {
    throw new Error('Error al obtener los datos del dashboard')
  }

  const result: DashboardResponse = await response.json()

  return result.data
}

export async function createOrder(order: {
  type: 'mesa' | 'para_llevar'
  table_id?: number | null
  customer_name?: string | null
  items: {
    product_id: number
    quantity: number
  }[]
}): Promise<Order> {
  const response = await fetch(`${API_URL}/orders`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(order),
  })

  if (!response.ok) {
    await handleApiError(response, 'Error al crear el pedido')
  }

  const result = await response.json()
  return result.data
}

export async function updateOrderItemPreparation(
  itemId: number,
  preparation_status: 'pending' | 'preparing' | 'completed'
): Promise<Order> {
  const response = await fetch(
    `${API_URL}/order-items/${itemId}/preparation`,
    {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ preparation_status }),
    }
  )

  if (!response.ok) {
    await handleApiError(response, 'No se pudo actualizar la preparación del producto')
  }

  const result = await response.json()
  return result.data
}

export async function cancelOrder(orderId: number): Promise<Order> {
  const response = await fetch(
    `${API_URL}/orders/${orderId}/cancel`,
    {
      method: 'PATCH',
      headers: authHeaders(),
    }
  )

  if (!response.ok) {
    await handleApiError(response, 'No se pudo cancelar el pedido')
  }

  const result = await response.json()
  return result.data
}

export async function updateOrderItems(
  id: number,
  items: {
    product_id: number
    quantity: number
  }[]
): Promise<Order> {
  const response = await fetch(`${API_URL}/orders/${id}/items`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify({ items }),
  })

  if (!response.ok) {
    await handleApiError(response, 'Error al actualizar los productos del pedido')
  }

  const result = await response.json()
  return result.data
}

export async function deleteOrder(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/orders/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  })

  if (!response.ok) {
    await handleApiError(response, 'Error al eliminar el pedido')
  }
}

export async function registerPayment(
  orderId: number,
  payment: {
    method: 'cash' | 'qr' | 'card'
    received_amount?: number
  }
): Promise<void> {
  const response = await fetch(
    `${API_URL}/orders/${orderId}/payments`,
    {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payment),
    }
  )

  if (!response.ok) {
    await handleApiError(response, 'No se pudo registrar el pago')
  }
}


interface CashRegisterResponse {
  data: CashRegister
}

interface CurrentCashRegisterResponse {
  data: CashRegister | null
}

interface CashRegistersResponse {
  data: CashRegister[]
}

interface CashMovementResponse {
  data: CashMovement
}

export async function getCurrentCashRegister(): Promise<CashRegister | null> {
  const response = await fetch(`${API_URL}/cash-registers/current`, {
    headers: authHeaders(),
  })

  if (!response.ok) {
    await handleApiError(response, 'Error al consultar la caja actual')
  }

  const result: CurrentCashRegisterResponse = await response.json()
  return result.data
}

export async function getCashRegisters(): Promise<CashRegister[]> {
  const response = await fetch(`${API_URL}/cash-registers`, {
    headers: authHeaders(),
  })

  if (!response.ok) {
    await handleApiError(response, 'Error al obtener el historial de cajas')
  }

  const result: CashRegistersResponse = await response.json()
  return result.data
}

export async function getCashRegister(id: number): Promise<CashRegister> {
  const response = await fetch(`${API_URL}/cash-registers/${id}`, {
    headers: authHeaders(),
  })

  if (!response.ok) {
    await handleApiError(response, 'Error al consultar el detalle de la caja')
  }

  const result: CashRegisterResponse = await response.json()
  return result.data
}

export async function openCashRegister(
  opening_amount: number
): Promise<CashRegister> {
  const response = await fetch(`${API_URL}/cash-registers`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ opening_amount }),
  })

  if (!response.ok) {
    await handleApiError(response, 'Error al abrir la caja')
  }

  const result: CashRegisterResponse = await response.json()
  return result.data
}

export async function createCashMovement(
  cashRegisterId: number,
  movement: {
    type: CashMovementType
    amount: number
    concept: string
  }
): Promise<CashMovement> {
  const response = await fetch(
    `${API_URL}/cash-registers/${cashRegisterId}/movements`,
    {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(movement),
    }
  )

  if (!response.ok) {
    await handleApiError(response, 'Error al registrar el movimiento')
  }

  const result: CashMovementResponse = await response.json()
  return result.data
}

export async function closeCashRegister(
  cashRegisterId: number,
  counted_cash: number
): Promise<CashRegister> {
  const response = await fetch(
    `${API_URL}/cash-registers/${cashRegisterId}/close`,
    {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ counted_cash }),
    }
  )

  if (!response.ok) {
    await handleApiError(response, 'Error al cerrar la caja')
  }

  const result: CashRegisterResponse = await response.json()
  return result.data
}

// ====================
// REPORTE DE VENTAS
// ====================

export async function getSalesReport(
  params: SalesReportParams = {}
): Promise<SalesReportData> {
  const query = new URLSearchParams()

  if (params.period) query.set('period', params.period)
  if (params.date_from) query.set('date_from', params.date_from)
  if (params.date_to) query.set('date_to', params.date_to)
  if (params.method) query.set('method', params.method)

  if (params.cashier_id !== undefined) {
    query.set('cashier_id', String(params.cashier_id))
  }

  if (params.per_page !== undefined) {
    query.set('per_page', String(params.per_page))
  }

  if (params.page !== undefined) {
    query.set('page', String(params.page))
  }

  const response = await fetch(
    `${API_URL}/reports/sales?${query.toString()}`,
    {
      headers: authHeaders(),
    }
  )

  if (!response.ok) {
    await handleApiError(response, 'Error al obtener el reporte de ventas')
  }

  const result: { data: SalesReportData } = await response.json()
  return result.data
}