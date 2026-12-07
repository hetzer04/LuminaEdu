'use client';

import React, { useState } from 'react';
import { FAQ_ITEMS, INITIAL_COURSES } from '@/lib/data';
import { ScrollReveal } from '@/components/ScrollReveal';
import { useApp } from '@/components/AppProvider';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ContactsPage() {
  const { awardXp, addLocalBooking } = useApp();

  // FAQ Accordion state (first item open by default as in Page 6 screenshot)
  const [openFaqId, setOpenFaqId] = useState<number | null>(1);

  // Real-time validated contact form state
  const [name, setName] = useState('Александр Самойлов');
  const [email, setEmail] = useState('alex.samoilov@tou.edu.kz');
  const [direction, setDirection] = useState('Frontend & Web-анимация');
  const [message, setMessage] = useState(
    'Здравствуйте! Хочу узнать подробнее о расписании курса по Frontend и UI-анимациям...'
  );
  const [agreed, setAgreed] = useState(true);

  const [touched, setTouched] = useState({
    name: true,
    email: true,
    message: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isNameValid =
    name.trim().length >= 2 && !/\d/.test(name.trim());
  const isEmailValid = EMAIL_REGEX.test(email.trim());
  const isMessageValid = message.trim().length >= 10;

  const isFormValid = isNameValid && isEmailValid && isMessageValid && agreed;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });
    setSubmitError(null);

    if (!isFormValid) {
      setSubmitError('Пожалуйста, проверьте корректность заполнения всех полей.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          direction,
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setSubmitError(data.error ?? 'Ошибка отправки заявки.');
      } else {
        setSubmitSuccess(true);
        addLocalBooking({
          title: `Обращение: ${direction}`,
          subtitle: `${name.trim()} (${email.trim()})`,
        });
        awardXp(100, 'Заявка через форму обратной связи отправлена');
      }
    } catch {
      setSubmitError('Ошибка соединения. Проверьте подключение.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '44px 0 36px' }}>
      <div className="container">
        <ScrollReveal>
          <span
            className="pill-badge pill-primary"
            style={{ marginBottom: '14px' }}
          >
            ✉ ОБРАТНАЯ СВЯЗЬ
          </span>
          <h1 className="h1-display" style={{ marginBottom: '12px' }}>
            Остались вопросы? Напишите нам
          </h1>
          <p
            className="body-regular"
            style={{ maxWidth: '680px', marginBottom: '34px' }}
          >
            Поможем подобрать курс, рассчитать учебный план или организовать
            корпоративное обучение.
          </p>
        </ScrollReveal>

        <div
          className="contacts-layout"
          style={{
            display: 'grid',
            gridTemplateColumns: '0.9fr 1.1fr',
            gap: '28px',
            alignItems: 'start',
          }}
        >
          {/* LEFT COLUMN: CONTACT INFO & FAQ ACCORDION */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <ScrollReveal>
              <section className="surface-card">
                <h2 className="h3-card" style={{ marginBottom: '18px' }}>
                  Контактная информация
                </h2>
                <ul
                  style={{
                    listStyle: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                    fontSize: '14.5px',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <li>
                    📧 Email:{' '}
                    <a
                      href="mailto:hello@luminaedu.kz"
                      style={{ color: 'var(--text-primary)', fontWeight: 500 }}
                    >
                      hello@luminaedu.kz
                    </a>
                  </li>
                  <li>
                    📞 Телефон:{' '}
                    <a
                      href="tel:+77182554210"
                      style={{ color: 'var(--text-primary)', fontWeight: 500 }}
                    >
                      +7 (7182) 55-42-10
                    </a>
                  </li>
                  <li>
                    📍 Адрес: г. Павлодар, ул. Ломова, 64 (Кампус / Онлайн)
                  </li>
                  <li>🕒 Поддержка: Пн–Сб, 09:00 – 21:00</li>
                </ul>
              </section>
            </ScrollReveal>

            <ScrollReveal delayMs={90}>
              <section className="surface-card">
                <h2 className="h3-card" style={{ marginBottom: '18px' }}>
                  Частые вопросы (Аккордеон)
                </h2>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  {FAQ_ITEMS.map((item) => {
                    const isOpen = openFaqId === item.id;
                    return (
                      <div
                        key={item.id}
                        style={{
                          borderRadius: '14px',
                          background: 'var(--surface-card-inner)',
                          border: isOpen
                            ? '1.5px solid var(--primary)'
                            : '1px solid var(--border)',
                          overflow: 'hidden',
                          transition: 'border-color 0.2s ease',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setOpenFaqId(isOpen ? null : item.id)
                          }
                          aria-expanded={isOpen}
                          style={{
                            width: '100%',
                            padding: '16px 18px',
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-primary)',
                            fontSize: '14.5px',
                            fontWeight: 600,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '12px',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <span>{item.question}</span>
                          <span
                            style={{
                              color: 'var(--cyan)',
                              fontSize: '18px',
                              fontWeight: 700,
                              lineHeight: 1,
                            }}
                          >
                            {isOpen ? '−' : '+'}
                          </span>
                        </button>

                        {isOpen && (
                          <div
                            style={{
                              padding: '0 18px 16px',
                              fontSize: '13.5px',
                              color: 'var(--text-secondary)',
                              lineHeight: 1.6,
                            }}
                          >
                            {item.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </ScrollReveal>
          </div>

          {/* RIGHT COLUMN: REAL-TIME VALIDATED FEEDBACK FORM */}
          <ScrollReveal delayMs={110}>
            <section className="surface-card" style={{ padding: '32px' }}>
              <h2
                style={{ fontSize: '23px', fontWeight: 800, marginBottom: '6px' }}
              >
                Форма обратной связи
              </h2>
              <p
                style={{
                  fontSize: '13.5px',
                  color: 'var(--text-secondary)',
                  marginBottom: '22px',
                }}
              >
                Все поля проверяются в реальном времени (JS-валидация имени,
                email и сообщения) с сохранением в Neon PostgreSQL.
              </p>

              <form
                onSubmit={handleSubmit}
                noValidate
                style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
              >
                {/* NAME */}
                <div className="form-group">
                  <label htmlFor="contact-name" className="form-label">
                    Ваше имя *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    className={`form-control ${
                      touched.name
                        ? isNameValid
                          ? 'is-valid'
                          : 'is-invalid'
                        : ''
                    }`}
                    placeholder="Введите ваше имя..."
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSubmitSuccess(false);
                      setTouched((prev) => ({ ...prev, name: true }));
                    }}
                  />
                  {touched.name && (
                    <span
                      className={`validation-msg ${
                        isNameValid ? 'valid' : 'invalid'
                      }`}
                    >
                      {isNameValid
                        ? '✓ Имя заполнено корректно'
                        : '✕ Введите имя (минимум 2 буквы, без цифр)'}
                    </span>
                  )}
                </div>

                {/* EMAIL */}
                <div className="form-group">
                  <label htmlFor="contact-email" className="form-label">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    className={`form-control ${
                      touched.email
                        ? isEmailValid
                          ? 'is-valid'
                          : 'is-invalid'
                        : ''
                    }`}
                    placeholder="Введите ваш email..."
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setSubmitSuccess(false);
                      setTouched((prev) => ({ ...prev, email: true }));
                    }}
                  />
                  {touched.email && (
                    <span
                      className={`validation-msg ${
                        isEmailValid ? 'valid' : 'invalid'
                      }`}
                    >
                      {isEmailValid
                        ? '✓ Корректный формат email'
                        : '✕ Введите корректный адрес почты'}
                    </span>
                  )}
                </div>

                {/* DIRECTION SELECT */}
                <div className="form-group">
                  <label htmlFor="contact-direction" className="form-label">
                    Интересующее направление
                  </label>
                  <select
                    id="contact-direction"
                    className="form-control"
                    value={direction}
                    onChange={(e) => setDirection(e.target.value)}
                  >
                    {INITIAL_COURSES.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* MESSAGE */}
                <div className="form-group">
                  <label htmlFor="contact-message" className="form-label">
                    Ваше сообщение *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    className={`form-control ${
                      touched.message
                        ? isMessageValid
                          ? 'is-valid'
                          : 'is-invalid'
                        : ''
                    }`}
                    placeholder="Ваш вопрос или комментарий..."
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      setSubmitSuccess(false);
                      setTouched((prev) => ({ ...prev, message: true }));
                    }}
                  />
                  {touched.message && (
                    <span
                      className={`validation-msg ${
                        isMessageValid ? 'valid' : 'invalid'
                      }`}
                    >
                      {isMessageValid
                        ? '✓ Сообщение заполнено корректно'
                        : '✕ Сообщение должно содержать минимум 10 символов'}
                    </span>
                  )}
                </div>

                {/* CONSENT CHECKBOX */}
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '13.5px',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    style={{
                      width: '18px',
                      height: '18px',
                      accentColor: 'var(--primary)',
                      cursor: 'pointer',
                    }}
                  />
                  <span>Согласен на обработку персональных данных</span>
                </label>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                  style={{ width: '100%' }}
                >
                  {submitting ? 'Отправка заявки...' : 'Отправить заявку →'}
                </button>

                {submitError && (
                  <div
                    style={{
                      padding: '14px 16px',
                      borderRadius: '13px',
                      background: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid var(--danger)',
                      color: 'var(--danger)',
                      fontSize: '13.5px',
                      fontWeight: 600,
                    }}
                  >
                    ✕ {submitError}
                  </div>
                )}

                {submitSuccess && (
                  <div
                    style={{
                      padding: '16px 18px',
                      borderRadius: '14px',
                      background: 'rgba(16, 185, 129, 0.1)',
                      border: '1px solid var(--emerald)',
                    }}
                  >
                    <div
                      style={{
                        color: 'var(--emerald)',
                        fontWeight: 700,
                        fontSize: '14.5px',
                        marginBottom: '4px',
                      }}
                    >
                      ✓ Заявка успешно отправлена!
                    </div>
                    <div
                      style={{
                        fontSize: '13px',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      Мы свяжемся с вами в течение 15 минут и пришлём доступ к
                      вводному уроку.
                    </div>
                  </div>
                )}
              </form>
            </section>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}
