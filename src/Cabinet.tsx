import { useMemo, useState, type FormEvent } from 'react'
import { formatPrice, master, serviceById } from './data'
import {
  clientsFromBookings,
  formatDay,
  toISODate,
  updateBooking,
} from './store'
import type { Booking } from './types'

type Props = {
  bookings: Booking[]
  onChange: (bookings: Booking[]) => void
}

const PIN = '1111'

export default function Cabinet({ bookings, onChange }: Props) {
  const [pin, setPin] = useState('')
  const [open, setOpen] = useState(sessionStorage.getItem('milena-cabinet') === '1')
  const [tab, setTab] = useState<'today' | 'clients' | 'money'>('today')
  const [today] = useState(() => toISODate(new Date()))

  const todayItems = useMemo(
    () =>
      bookings
        .filter((booking) => booking.date === today && booking.status !== 'cancelled')
        .sort((a, b) => a.time.localeCompare(b.time)),
    [bookings, today],
  )
  const upcoming = useMemo(
    () =>
      bookings
        .filter((booking) => booking.date >= today && booking.status === 'new')
        .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)),
    [bookings, today],
  )
  const clients = useMemo(() => clientsFromBookings(bookings), [bookings])
  const done = bookings.filter((booking) => booking.status === 'done')
  const revenue = done.reduce((sum, booking) => sum + serviceById(booking.serviceId).price, 0)
  const monthRevenue = done
    .filter((booking) => booking.date.slice(0, 7) === today.slice(0, 7))
    .reduce((sum, booking) => sum + serviceById(booking.serviceId).price, 0)

  function unlock(event: FormEvent) {
    event.preventDefault()
    if (pin === PIN) {
      sessionStorage.setItem('milena-cabinet', '1')
      setOpen(true)
    }
  }

  if (!open) {
    return (
      <div className="page narrow">
        <header className="topbar">
          <a className="brand" href="#top">
            <span>{master.brand}</span>
            <small>кабинет мастера</small>
          </a>
        </header>
        <form className="confirm" onSubmit={unlock}>
          <p className="eyebrow">Только для мастера</p>
          <h1>Кабинет записи</h1>
          <label className="pin">
            Код
            <input value={pin} onChange={(event) => setPin(event.target.value)} inputMode="numeric" />
          </label>
          <button className="btn" type="submit">
            Войти
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="topbar">
        <a className="brand" href="#top">
          <span>{master.brand}</span>
          <small>кабинет мастера</small>
        </a>
        <nav>
          <button className={tab === 'today' ? 'tab active' : 'tab'} onClick={() => setTab('today')}>
            Записи
          </button>
          <button className={tab === 'clients' ? 'tab active' : 'tab'} onClick={() => setTab('clients')}>
            Клиенты
          </button>
          <button className={tab === 'money' ? 'tab active' : 'tab'} onClick={() => setTab('money')}>
            Оплаты
          </button>
        </nav>
        <a className="text-link" href="#top">
          На сайт
        </a>
      </header>

      {tab === 'today' ? (
        <section className="section">
          <div className="section-head">
            <p className="eyebrow">Сегодня</p>
            <h2>{todayItems.length ? `${todayItems.length} записи` : 'Свободный день'}</h2>
          </div>
          <div className="admin-list">
            {todayItems.map((booking) => (
              <BookingRow key={booking.id} booking={booking} bookings={bookings} onChange={onChange} />
            ))}
          </div>
          <div className="section-head compact">
            <h2>Ближайшие записи</h2>
          </div>
          <div className="admin-list">
            {upcoming.map((booking) => (
              <BookingRow key={booking.id} booking={booking} bookings={bookings} onChange={onChange} />
            ))}
          </div>
        </section>
      ) : null}

      {tab === 'clients' ? (
        <section className="section">
          <div className="section-head">
            <p className="eyebrow">Клиенты</p>
            <h2>Кто возвращается на оформление</h2>
          </div>
          <div className="admin-list">
            {clients.map((client) => (
              <article className="admin-row" key={client.phone}>
                <div>
                  <strong>{client.name}</strong>
                  <span>{client.phone}</span>
                </div>
                <div>
                  <strong>{visitLabel(client.visits)}</strong>
                  <span>
                    {client.lastVisit ? `последний ${formatDay(client.lastVisit)}` : 'ещё без визита'}
                  </span>
                </div>
                <div>
                  <strong>{formatPrice(client.spent)}</strong>
                  <span>оплачено</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {tab === 'money' ? (
        <section className="section">
          <div className="section-head">
            <p className="eyebrow">Оплаты</p>
            <h2>Личный доход мастера</h2>
          </div>
          <div className="stats">
            <article>
              <span>За месяц</span>
              <strong>{formatPrice(monthRevenue)}</strong>
            </article>
            <article>
              <span>Закрытые визиты</span>
              <strong>{done.length}</strong>
            </article>
            <article>
              <span>Всего по закрытым</span>
              <strong>{formatPrice(revenue)}</strong>
            </article>
          </div>
        </section>
      ) : null}
    </div>
  )
}

function visitLabel(count: number) {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} визит`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} визита`
  return `${count} визитов`
}

function BookingRow({
  booking,
  bookings,
  onChange,
}: {
  booking: Booking
  bookings: Booking[]
  onChange: (bookings: Booking[]) => void
}) {
  const service = serviceById(booking.serviceId)
  return (
    <article className="admin-row">
      <div>
        <strong>
          {formatDay(booking.date)} · {booking.time}
        </strong>
        <span>
          {booking.name} · {booking.phone}
        </span>
      </div>
      <div>
        <strong>{service.name}</strong>
        <span>
          {formatPrice(service.price)}
          {booking.comment ? ` · ${booking.comment}` : ''}
        </span>
      </div>
      <div className="row-actions">
        {booking.status === 'new' ? (
          <>
            <button
              className="btn btn-small"
              onClick={() => onChange(updateBooking(bookings, booking.id, { status: 'done' }))}
            >
              Визит прошёл
            </button>
            <button
              className="text-link"
              onClick={() => onChange(updateBooking(bookings, booking.id, { status: 'cancelled' }))}
            >
              Отменить
            </button>
          </>
        ) : (
          <span className="muted">{booking.status === 'done' ? 'Закрыта' : 'Отменена'}</span>
        )}
      </div>
    </article>
  )
}
