import { serviceById } from './data'
import type { Booking, Client } from './types'

const KEY = 'milena-brow-bookings'

function pad(value: number) {
  return String(value).padStart(2, '0')
}

export function toISODate(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function addDays(date: Date, days: number) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function parseISODate(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function formatDay(value: string) {
  return parseISODate(value).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    weekday: 'short',
  })
}

function seedBookings(): Booking[] {
  const today = new Date()
  const tomorrow = addDays(today, 1)
  const yesterday = addDays(today, -1)
  const lastWeek = addDays(today, -8)

  return [
    {
      id: 'seed-1',
      serviceId: 'shape',
      date: toISODate(today),
      time: '11:00',
      name: 'Разиля',
      phone: '+7 900 111-22-33',
      comment: '',
      status: 'new',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-2',
      serviceId: 'shape-tint',
      date: toISODate(today),
      time: '14:00',
      name: 'Татьяна',
      phone: '+7 900 222-33-44',
      comment: 'Нужна более мягкая форма',
      status: 'new',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-3',
      serviceId: 'shape',
      date: toISODate(tomorrow),
      time: '12:30',
      name: 'Алия',
      phone: '+7 900 333-44-55',
      comment: '',
      status: 'new',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-4',
      serviceId: 'shape',
      date: toISODate(yesterday),
      time: '16:00',
      name: 'Разиля',
      phone: '+7 900 111-22-33',
      comment: '',
      status: 'done',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-5',
      serviceId: 'shape-tint',
      date: toISODate(lastWeek),
      time: '13:00',
      name: 'Татьяна',
      phone: '+7 900 222-33-44',
      comment: '',
      status: 'done',
      createdAt: new Date().toISOString(),
    },
  ]
}

export function loadBookings(): Booking[] {
  const raw = localStorage.getItem(KEY)
  if (!raw) {
    const seeded = seedBookings()
    localStorage.setItem(KEY, JSON.stringify(seeded))
    return seeded
  }

  try {
    return JSON.parse(raw) as Booking[]
  } catch {
    return seedBookings()
  }
}

export function saveBookings(bookings: Booking[]) {
  localStorage.setItem(KEY, JSON.stringify(bookings))
}

export function createBooking(input: Omit<Booking, 'id' | 'status' | 'createdAt'>) {
  const latest = loadBookings()
  const duration = serviceById(input.serviceId).duration
  const freeSlots = slotsForDate(input.date, duration, latest)

  if (!freeSlots.includes(input.time)) {
    return { ok: false as const, bookings: latest }
  }

  const booking: Booking = {
    ...input,
    id: crypto.randomUUID(),
    status: 'new',
    createdAt: new Date().toISOString(),
  }
  const next = [...latest, booking]
  saveBookings(next)
  return { ok: true as const, bookings: next, booking }
}

export function updateBooking(bookings: Booking[], id: string, patch: Partial<Booking>) {
  const next = bookings.map((booking) => (booking.id === id ? { ...booking, ...patch } : booking))
  saveBookings(next)
  return next
}

function timeToMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function minutesToTime(total: number) {
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`
}

const SLOT_STEP = 30
const BUFFER_MINUTES = 10

function occupies(booking: Booking) {
  const start = timeToMinutes(booking.time)
  return {
    start,
    end: start + serviceById(booking.serviceId).duration + BUFFER_MINUTES,
  }
}

export function slotsForDate(date: string, duration: number, bookings: Booking[]) {
  const start = 10 * 60
  const end = 20 * 60
  const busy = bookings.filter((booking) => booking.date === date && booking.status !== 'cancelled')
  const slots: string[] = []
  const now = new Date()
  const isToday = date === toISODate(now)
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  for (let cursor = start; cursor + duration <= end; cursor += SLOT_STEP) {
    if (isToday && cursor <= nowMinutes + 30) continue

    const slotEnd = cursor + duration
    const overlaps = busy.some((booking) => {
      const booked = occupies(booking)
      const sameStart = booking.time === minutesToTime(cursor)
      return sameStart || (cursor < booked.end && slotEnd > booked.start)
    })

    if (!overlaps) slots.push(minutesToTime(cursor))
  }

  return slots
}

export function upcomingDates(count = 14) {
  const today = new Date()
  return Array.from({ length: count }, (_, index) => toISODate(addDays(today, index)))
}

export function clientsFromBookings(bookings: Booking[]): Client[] {
  const map = new Map<string, Client>()

  for (const booking of bookings) {
    if (booking.status === 'cancelled') continue
    const current = map.get(booking.phone) ?? {
      phone: booking.phone,
      name: booking.name,
      visits: 0,
      lastVisit: null,
      spent: 0,
    }

    current.name = booking.name
    if (booking.status === 'done') {
      current.visits += 1
      current.spent += serviceById(booking.serviceId).price
      if (!current.lastVisit || booking.date > current.lastVisit) {
        current.lastVisit = booking.date
      }
    }

    map.set(booking.phone, current)
  }

  return [...map.values()].sort((a, b) => b.visits - a.visits || a.name.localeCompare(b.name, 'ru'))
}

export function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, '')
  if (digits.length === 11 && digits.startsWith('8')) return `+7${digits.slice(1)}`
  if (digits.length === 11 && digits.startsWith('7')) return `+${digits}`
  if (digits.length === 10) return `+7${digits}`
  return value.trim()
}
