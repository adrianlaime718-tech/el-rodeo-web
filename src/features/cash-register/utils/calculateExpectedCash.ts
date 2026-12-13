import type {
  CashMovement,
  CashRegisterPayment,
} from '../types/cashRegister'

function toCents(value: string | number | null | undefined): number {
  return Math.round(Number(value ?? 0) * 100)
}

export default function calculateExpectedCash(
  openingAmount: string,
  payments: CashRegisterPayment[] = [],
  movements: CashMovement[] = []
): number {
  const cashPayments = payments
    .filter((payment) => payment.method === 'cash')
    .reduce((total, payment) => total + toCents(payment.amount), 0)

  const movementTotal = movements.reduce((total, movement) => {
    const amount = toCents(movement.amount)

    if (movement.type === 'income') return total + amount

    return total - amount
  }, 0)

  return toCents(openingAmount) + cashPayments + movementTotal
}