import { useMemo, useState, type FormEvent } from 'react'
import { formatDuration, formatPrice, master, serviceById, services } from './data'
import {
  createBooking,
  formatDay,
  normalizePhone,
  slotsForDate,
  upcomingDates,
} from './store'
import type { Booking } from './types'

type Props = {
  bookings: Booking[]
  presetService: string
  onChange: (bookings: Booking[]) => void
}

export default function Book({ bookings, presetService, onChange }: Props) {
  const dates = useMemo(() => upcomingDates(14), [])
  const [serviceId, setServiceId] = useState(
    services.some((service) => service.id === presetService) ? presetService : 'shape',
  )
  const [date, setDate] = useState(() => {
    const duration = serviceById(
      services.some((service) => service.id === presetService) ? presetService : 'shape',
    ).duration
    return dates.find((item) => slotsForDate(item, duration, bookings).length > 0) ?? dates[0]
  })
  const [time, setTime] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [comment, setComment] = useState('')
  const [done, setDone] = useState<Booking | null>(null)
  const [error, setError] = useState('')

  const service = serviceById(serviceId)
  const slots = slotsForDate(date, service.duration, bookings)

  function submit(event: FormEvent) {
    event.preventDefault()
    const cleanPhone = normalizePhone(phone)
    if (!time) {
      setError('Выберите свободное время.')
      return
    }
    if (name.trim().length < 2) {
      setError('Напишите, как к вам обращаться.')
      return
    }
    if (cleanPhone.replace(/\D/g, '').length < 11) {
      setError('Укажите телефон, чтобы я могла подтвердить запись.')
      return
    }

    const result = createBooking({
      serviceId,
      date,
      time,
      name: name.trim(),
      phone: cleanPhone,
      comment: comment.trim(),
    })
    onChange(result.bookings)
    if (!result.ok) {
      setTime('')
      setError('Это время уже занято. Выберите другое окно.')
      return
    }
    setDone(result.booking)
    setError('')
  }

  if (done) {
    const booked = serviceById(done.serviceId)

    return (
      <div className="page narrow">
        <header className="topbar">
          <a className="brand" href="#top">
            <span>{master.brand}</span>
            <small>оформление бровей</small>
          </a>
        </header>
        <section className="confirm">
          <p className="eyebrow">Запись создана</p>
          <h1>Жду вас {formatDay(done.date)}</h1>
          <p>
            {booked.name}, {done.time}. {master.brand}, мастер {master.name}.
          </p>
          <div className="hero-actions">
            <button
              className="btn"
              type="button"
              onClick={() => {
                setDone(null)
                setTime('')
                setName('')
                setPhone('')
                setComment('')
              }}
            >
              Записаться ещё
            </button>
            <a className="text-link" href="#top">
              На главную
            </a>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="page narrow">
      <header className="topbar">
        <a className="brand" href="#top">
          <span>{master.brand}</span>
          <small>оформление бровей</small>
        </a>
        <a className="text-link" href="#top">
          На главную
        </a>
      </header>

      <form className="book" onSubmit={submit}>
        <p className="eyebrow">Онлайн-запись</p>
        <h1>Выберите удобное время</h1>
        <p className="lead">Запись только ко мне. Других мастеров на сайте нет.</p>

        <fieldset>
          <legend>Услуга</legend>
          <div className="choice-list">
            {services.map((item) => (
              <label key={item.id} className={item.id === serviceId ? 'choice active' : 'choice'}>
                <input
                  type="radio"
                  name="service"
                  checked={item.id === serviceId}
                  onChange={() => {
                    setServiceId(item.id)
                    setTime('')
                  }}
                />
                <span>
                  <strong>{item.name}</strong>
                  <small>
                    {formatPrice(item.price)} · {formatDuration(item.duration)}
                  </small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>День</legend>
          <div className="date-row">
            {dates.map((item) => (
              <button
                type="button"
                key={item}
                className={item === date ? 'chip active' : 'chip'}
                onClick={() => {
                  setDate(item)
                  setTime('')
                }}
              >
                {parseChip(item)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Время</legend>
          {slots.length ? (
            <div className="slot-row">
              {slots.map((slot) => (
                <button
                  type="button"
                  key={slot}
                  className={slot === time ? 'chip active' : 'chip'}
                  onClick={() => setTime(slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
          ) : (
            <p className="muted">На этот день свободных окон уже нет. Выберите другую дату.</p>
          )}
        </fieldset>

        <fieldset>
          <legend>Контакты</legend>
          <div className="fields">
            <label>
              Имя
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Анна" />
            </label>
            <label>
              Телефон
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+7 900 000-00-00"
                inputMode="tel"
              />
            </label>
            <label className="full">
              Комментарий
              <textarea
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Например: хочу более мягкую форму"
                rows={3}
              />
            </label>
          </div>
        </fieldset>

        {error ? <p className="error">{error}</p> : null}

        <button className="btn" type="submit">
          Записаться · {formatPrice(service.price)}
        </button>
      </form>
    </div>
  )
}

function parseChip(value: string) {
  const date = new Date(`${value}T00:00:00`)
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', weekday: 'short' })
}
