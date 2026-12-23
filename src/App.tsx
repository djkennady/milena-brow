import { useEffect, useState } from 'react'
import Book from './Book'
import Cabinet from './Cabinet'
import Home from './Home'
import { loadBookings } from './store'
import type { Booking } from './types'

type Route = 'home' | 'book' | 'cabinet'

function parseHash() {
  const raw = window.location.hash.replace('#', '')
  const [path, query = ''] = raw.split('?')
  const route: Route = path === 'book' ? 'book' : path === 'cabinet' ? 'cabinet' : 'home'
  const service = new URLSearchParams(query).get('service') ?? 'shape'
  return { route, service }
}

export default function App() {
  const [{ route, service }, setNav] = useState(parseHash)
  const [bookings, setBookings] = useState<Booking[]>(() => loadBookings())

  useEffect(() => {
    const onHash = () => {
      setNav(parseHash())
      setBookings(loadBookings())
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'milena-brow-bookings') setBookings(loadBookings())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route, service])

  if (route === 'book') {
    return <Book key={service} bookings={bookings} presetService={service} onChange={setBookings} />
  }

  if (route === 'cabinet') {
    return <Cabinet bookings={bookings} onChange={setBookings} />
  }

  return <Home />
}
