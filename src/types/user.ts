export interface User {
  id: number
  name: string
  email: string
  role: 'admin' | 'mesero' | 'cocina' | 'cajero'
  is_active: boolean
}
