import type { Service } from './types'

export const master = {
  brand: 'Milena Brow',
  name: 'Милена',
  role: 'Мастер оформления бровей',
  city: 'Набережные Челны',
  phone: '+7 960 087-04-94',
  phoneHref: 'tel:+79600870494',
  whatsapp: 'https://wa.me/79600870494',
  hours: 'Ежедневно, 10:00–21:00',
  openHour: 10,
  closeHour: 21,
}

export const services: Service[] = [
  {
    id: 'shape',
    name: 'Оформление бровей',
    description:
      'Коррекция формы пинцетом и воском: чистая линия, естественная густота и аккуратный изгиб под черты лица.',
    price: 1000,
    duration: 20,
  },
  {
    id: 'shape-tint',
    name: 'Оформление и окрашивание',
    description:
      'Сначала собираю форму, затем подбираю оттенок. Брови выглядят ухоженно даже без макияжа.',
    price: 1800,
    duration: 60,
  },
]

export const works = [
  { src: 'images/works/2.jpg', alt: 'Естественная форма бровей после оформления' },
  { src: 'images/works/4.jpg', alt: 'Мягкая архитектура бровей' },
  { src: 'images/works/1.jpg', alt: 'Оформленные брови, спокойный повседневный образ' },
  { src: 'images/works/8.jpg', alt: 'Чёткая форма и натуральный цвет' },
  { src: 'images/works/10.jpg', alt: 'Аккуратные брови после коррекции' },
  { src: 'images/works/6.jpg', alt: 'Детали работы: линия и густота брови' },
]

export const steps = [
  {
    title: 'Смотрю форму',
    text: 'Оцениваю рост волосков, посадку и привычный макияж. Форму не рисую по шаблону.',
  },
  {
    title: 'Собираю линию',
    text: 'Убираю лишнее пинцетом и воском, оставляю живую густоту и мягкий изгиб.',
  },
  {
    title: 'Проверяю в зеркале',
    text: 'Сверяю симметрию при дневном свете и показываю, как укладывать брови дома.',
  },
]

export function formatPrice(value: number) {
  return `${value.toLocaleString('ru-RU')} ₽`
}

export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} мин`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} ч ${rest} мин` : `${hours} ч`
}

export function serviceById(id: string) {
  return services.find((service) => service.id === id) ?? services[0]
}
