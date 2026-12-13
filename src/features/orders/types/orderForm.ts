export interface FormItem {
  product_id: string
  quantity: string
}

export interface FormData {
  type: 'mesa' | 'para_llevar'
  table_id: string
  customer_name: string
  items: FormItem[]
}