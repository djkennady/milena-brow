export type Service = {
  id: string
  name: string
  description: string
  price: number
  duration: number
}

export type BookingStatus = 'new' | 'done' | 'cancelled'

export type Booking = {
  id: string
  serviceId: string
  date: string
  time: string
  name: string
  phone: string
  comment: string
  status: BookingStatus
  createdAt: string
}

export type Client = {
  phone: string
  name: string
  visits: number
  lastVisit: string | null
  spent: number
}
