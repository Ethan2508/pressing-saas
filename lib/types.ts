export type OrderStatus = 'en_cours' | 'pret' | 'recupere'

export interface Client {
  id: string
  phone: string
  name: string | null
  created_at: string
}

export interface Order {
  id: string
  client_id: string
  items: string[]
  note: string | null
  status: OrderStatus
  expected_date: string | null
  created_at: string
  ready_at: string | null
  picked_up_at: string | null
  sms_sent_manually: boolean
  clients?: Client
}

export interface CreateOrderPayload {
  phone: string
  name?: string
  items: string[]
  note?: string
  expected_date?: string
}

export interface UpdateOrderPayload {
  status: OrderStatus
}
