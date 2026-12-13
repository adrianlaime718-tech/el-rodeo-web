import type { OrderStatus } from './order'

export interface ActiveOrder {
  id: number
  status: OrderStatus
  total: string
}

export interface Table {
  id: number
  name: string
  is_active: boolean
  is_occupied: boolean
  active_order: ActiveOrder | null
}