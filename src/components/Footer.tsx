import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand-logo" style={{ marginBottom: '14px' }}>
              <span className="brand-mark">L</span>
              <span>LuminaEdu</span>
            </Link>
            <p
              style={{
                fontSize: '14px',
                color: 'var(--text-secondary)',
                maxWidth: '300px',
                lineHeight: 1.6,
              }}
            >
              Интерактивная образовательная онлайн-платформа с геймификацией и
              ИИ-наставником.
            </p>
          </div>

          <div>
            <div className="footer-col-title">Разделы</div>
            <ul className="footer-links">
              <li>
                <Link href="/">Главная</Link>
              </li>
              <li>
                <Link href="/courses">Каталог курсов</Link>
              </li>
              <li>
                <Link href="/trajectory">Траектории обучения</Link>
              </li>
              <li>
                <Link href="/shop">Магазин кастомизации 🪙</Link>
              </li>
              <li>
                <Link href="/chat">Общие и групповые чаты</Link>
              </li>
              <li>
                <Link href="/mentors">Менторы и контакты</Link>
              </li>
              <li>
                <Link href="/ui-kit">Design System • UI Kit</Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="footer-col-title">Контакты</div>
            <ul className="footer-links">
              <li>
                <a href="mailto:hello@luminaedu.kz">hello@luminaedu.kz</a>
              </li>
              <li>
                <a href="tel:+77182554210">+7 (7182) 55-42-10</a>
              </li>
              <li>Павлодар / Онлайн</li>
            </ul>
          </div>

          <div>
            <div className="footer-col-title">Экзаменационный проект</div>
            <ul className="footer-links">
              <li>Toraighyrov University</li>
              <li>6B06104 Computer Science</li>
              <li>Дизайн и анимация сайтов</li>
            </ul>
          </div>
        </div>

        <div
          style={{
            paddingTop: '24px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            fontSize: '13px',
            color: 'var(--text-muted)',
          }}
        >
          <span>© 2026 LuminaEdu. Все права защищены.</span>
          <span>Next.js • Neon PostgreSQL • Vercel</span>
        </div>
      </div>
    </footer>
  );
}
