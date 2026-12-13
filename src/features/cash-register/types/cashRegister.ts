export type CashMovementType = 'income' | 'withdrawal' | 'expense'

export type PaymentMethod = 'cash' | 'qr' | 'card'

export interface CashRegisterUser {
  id: number
  name: string
  role: 'admin' | 'cajero'
}

export interface CashMovement {
  id: number
  type: CashMovementType
  amount: string
  concept: string
  occurred_at: string
  user?: {
    id: number
    name: string
  } | null
}

export interface CashRegisterPayment {
  id: number
  order_id: number
  amount: string
  method: PaymentMethod
  received_amount: string | null
  change_amount: string | null
  paid_at: string
  user: {
    id: number
    name: string
  } | null
}

export interface CashRegister {
  id: number
  user?: CashRegisterUser | null
  opening_amount: string
  opened_at: string
  expected_cash: string | null
  counted_cash: string | null
  difference: string | null
  closed_at: string | null
  is_open: boolean
  movements?: CashMovement[]
  payments?: CashRegisterPayment[]
  created_at: string
  updated_at: string
}
