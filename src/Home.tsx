import { formatDuration, formatPrice, master, services, steps, works } from './data'

export default function Home() {
  return (
    <div className="page">
      <header className="topbar">
        <a className="brand" href="#top">
          <span>{master.brand}</span>
          <small>оформление бровей</small>
        </a>
        <nav>
          <a href="#service">Услуга</a>
          <a href="#works">Работы</a>
          <a href="#about">О мастере</a>
          <a href="#contacts">Контакты</a>
        </nav>
        <a className="btn btn-small" href="#book">
          Записаться
        </a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Личный мастер · {master.city}</p>
            <h1>
              Оформление бровей,
              <em> которое держит форму</em>
            </h1>
            <p className="lead">
              Я Милена. Работаю одна: без потока салона и без чужих рук. На приёме собираю
              естественную форму бровей под ваше лицо — спокойно, точно и без спешки.
            </p>
            <div className="hero-actions">
              <a className="btn" href="#book?service=shape">
                Записаться на оформление
              </a>
              <a className="text-link" href={master.whatsapp} target="_blank" rel="noreferrer">
                Написать в WhatsApp
              </a>
            </div>
            <dl className="hero-meta">
              <div>
                <dt>Услуга</dt>
                <dd>от {formatPrice(services[0].price)}</dd>
              </div>
              <div>
                <dt>Время</dt>
                <dd>{formatDuration(services[0].duration)}</dd>
              </div>
              <div>
                <dt>Приём</dt>
                <dd>1 мастер</dd>
              </div>
            </dl>
          </div>
          <div className="hero-photo">
            <img src="images/works/2.jpg" alt="Оформление бровей в Milena Brow" />
            <div className="hero-card">
              <strong>{master.brand}</strong>
              <span>{master.role}</span>
            </div>
          </div>
        </section>

        <section className="section" id="service">
          <div className="section-head">
            <p className="eyebrow">Услуга</p>
            <h2>Оформление бровей</h2>
            <p>
              На сайте одна основная запись — оформление. Если нужен цвет, его можно добавить сразу
              при бронировании.
            </p>
          </div>
          <div className="service-grid">
            {services.map((service) => (
              <article className="service-card" key={service.id}>
                <div>
                  <h3>{service.name}</h3>
                  <p>{service.description}</p>
                </div>
                <div className="service-foot">
                  <div>
                    <strong>{formatPrice(service.price)}</strong>
                    <span>{formatDuration(service.duration)}</span>
                  </div>
                  <a className="btn btn-small" href={`#book?service=${service.id}`}>
                    Выбрать время
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section process">
          <div className="section-head">
            <p className="eyebrow">Как проходит приём</p>
            <h2>Три спокойных шага</h2>
          </div>
          <div className="steps">
            {steps.map((step, index) => (
              <article key={step.title}>
                <span>0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section" id="works">
          <div className="section-head">
            <p className="eyebrow">Работы</p>
            <h2>Форма, которая остаётся своей</h2>
          </div>
          <div className="works">
            {works.map((work) => (
              <figure key={work.src}>
                <img src={work.src} alt={work.alt} />
              </figure>
            ))}
          </div>
        </section>

        <section className="section split" id="about">
          <img src="images/works/4.jpg" alt="Результат оформления бровей" />
          <div>
            <p className="eyebrow">О мастере</p>
            <h2>Один мастер, одно кресло, ваше время</h2>
            <p>
              Milena Brow — личный кабинет Милены. Я сама встречаю, сама делаю оформление и сама веду
              запись, поэтому слот не пересекается с другим клиентом.
            </p>
            <ul className="plain-list">
              <li>Только оформление бровей</li>
              <li>{master.hours}</li>
              <li>Стерильные инструменты на каждый приём</li>
            </ul>
          </div>
        </section>

        <section className="cta-band">
          <div>
            <p className="eyebrow">Онлайн-запись</p>
            <h2>Выберите день и свободное время</h2>
            <p>Запись занимает минуту. После заявки я подтвержу визит.</p>
          </div>
          <a className="btn" href="#book?service=shape">
            Записаться на оформление
          </a>
        </section>

        <section className="section contacts" id="contacts">
          <div>
            <p className="eyebrow">Контакты</p>
            <h2>{master.brand}</h2>
            <p>{master.role}</p>
          </div>
          <div className="contact-list">
            <a href={master.phoneHref}>{master.phone}</a>
            <a href={master.whatsapp} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
            <a href="#book?service=shape">Онлайн-запись</a>
            <span>{master.city}</span>
            <span>{master.hours}</span>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>{master.brand} · оформление бровей</span>
        <a href="#cabinet">Кабинет мастера</a>
      </footer>
    </div>
  )
}
