export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'cancelled'

export type PreparationStatus =
  | 'pending'
  | 'preparing'
  | 'completed'

export type PaymentStatus = 'pending' | 'paid'

export interface OrderUser {
  id: number
  name: string
  role: 'admin' | 'mesero' | 'cocina' | 'cajero'
}

export interface OrderTable {
  id: number
  name: string
  is_active: boolean
}

export interface OrderProduct {
  id: number
  name: string
  price: string
}

export interface OrderItem {
  id: number
  product: OrderProduct | null
  quantity: number
  unit_price: string
  subtotal: string
  preparation_status: PreparationStatus
}

export interface OrderPayment {
  id: number
  method: 'cash' | 'qr' | 'card'
  amount: string
  received_amount: string | null
  change_amount: string | null
  paid_at: string
}

export interface Order {
  id: number
  user: OrderUser | null
  type: 'mesa' | 'para_llevar'
  table: OrderTable | null
  customer_name: string | null
  items: OrderItem[]
  total: string
  status: OrderStatus
  payment_status: PaymentStatus
  payment: OrderPayment | null
  created_at: string
  updated_at: string
}