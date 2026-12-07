export interface Course {
  id: number;
  slug: string;
  category: string;
  categoryBadge: string;
  categorySlug: 'dev' | 'design' | 'ai' | 'security';
  rating: number;
  bannerCode: string;
  homeBannerCode?: string;
  gradient: string;
  lightColor: string;
  title: string;
  shortDesc: string;
  catalogDesc: string;
  duration: string;
  level: string;
  xp: number;
  price: number;
  popular: boolean;
  tags: string[];
  syllabus: string[];
}

export interface Mentor {
  id: number;
  initial: string;
  name: string;
  role: string;
  roleColor: string;
  gradient: string;
  experience: string;
  skills: string;
  bio: string;
  slots: string[];
}

export interface TrajectoryModule {
  id: number;
  stepNumber: string;
  title: string;
  xp: number;
  status: 'completed' | 'in_progress' | 'next' | 'locked';
  progress: number;
  statusLabel: string;
  row: 'top' | 'bottom';
  description: string;
  lessons: string[];
  practiceTask: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: { key: string; text: string }[];
  correctKey: string;
  explanation: string;
  xpReward: number;
}

export interface LeaderboardEntry {
  id: number;
  rank: number;
  name: string;
  xp: number;
  streakDays: number;
  isCurrentUser: boolean;
}

export interface Testimonial {
  id: number;
  quote: string;
  author: string;
  role: string;
  avatarGradient: string;
  initial: string;
}

export const INITIAL_COURSES: Course[] = [
  {
    id: 1,
    slug: 'frontend-web-animation',
    category: 'Разработка',
    categoryBadge: 'Разработка',
    categorySlug: 'dev',
    rating: 4.9,
    bannerCode: '</> Frontend',
    homeBannerCode: '</> JS + CSS',
    gradient: 'linear-gradient(135deg, #4F46E5 0%, #2563EB 45%, #06B6D4 100%)',
    lightColor: '#5B5FEF',
    title: 'Frontend & Web-анимация',
    shortDesc:
      'HTML5, CSS Grid, Flexbox, JavaScript ES6+, интерактивные интерфейсы и публикация.',
    catalogDesc:
      'Адаптивная вёрстка, CSS-анимации, ES6+ и сборка интерактивных веб-приложений.',
    duration: '4 мес',
    level: 'С нуля',
    xp: 2400,
    price: 49000,
    popular: true,
    tags: ['HTML5', 'CSS Grid', 'Flexbox', 'JavaScript ES6+', 'CSS Animation', 'Next.js'],
    syllabus: [
      'Модуль 1: Семантический HTML5 и архитектура дизайн-систем',
      'Модуль 2: Адаптивные сетки CSS Grid и Flexbox (1440 / 768 / 375 px)',
      'Модуль 3: Продвинутые CSS-анимации, 3D-трансформации и 60 FPS GPU-композитинг',
      'Модуль 4: JavaScript ES6+, DOM API, IntersectionObserver и публикация на Vercel',
    ],
  },
  {
    id: 2,
    slug: 'ui-ux-figma',
    category: 'Дизайн',
    categoryBadge: 'Дизайн',
    categorySlug: 'design',
    rating: 4.9,
    bannerCode: '✦ UI / UX',
    homeBannerCode: '✦ Figma UI',
    gradient: 'linear-gradient(135deg, #7C3AED 0%, #DB2777 55%, #F43F5E 100%)',
    lightColor: '#8B5CF6',
    title: 'UI/UX Дизайн в Figma',
    shortDesc:
      'Проектирование дизайн-систем, Auto Layout, прототипирование и адаптив под 3 экрана.',
    catalogDesc:
      'Компоненты, Auto Layout, дизайн-системы, UX-исследования и интерактивные прототипы.',
    duration: '3 мес',
    level: 'Junior',
    xp: 1900,
    price: 42000,
    popular: true,
    tags: ['Figma', 'Auto Layout', 'UI Kit', 'UX Research', 'Prototyping', 'WCAG AA'],
    syllabus: [
      'Модуль 1: UX-исследования, CJM и информационная архитектура продукта',
      'Модуль 2: Сетки 12/8/4 колонки, типографика Inter и цветовые токены Dark/Light',
      'Модуль 3: Компоненты Figma, Variants и сложный Auto Layout',
      'Модуль 4: Интерактивный кликабельный прототип и передача макета в разработку',
    ],
  },
  {
    id: 3,
    slug: 'python-ai-dev',
    category: 'Data & AI',
    categoryBadge: 'Data & AI',
    categorySlug: 'ai',
    rating: 5.0,
    bannerCode: '⚡ Python AI',
    homeBannerCode: '⚡ AI Lab',
    gradient: 'linear-gradient(135deg, #0891B2 0%, #0D9488 55%, #10B981 100%)',
    lightColor: '#06B6D4',
    title: 'Python & ИИ-разработка',
    shortDesc:
      'Анализ данных, машинное обучение, работа с LLM-API и создание умных сервисов.',
    catalogDesc:
      'Python, нейросети, работа с LLM и создание интеллектуальных веб-сервисов.',
    duration: '5 мес',
    level: 'Средний',
    xp: 3100,
    price: 56000,
    popular: true,
    tags: ['Python', 'LLM API', 'RAG', 'PyTorch', 'FastAPI', 'PostgreSQL'],
    syllabus: [
      'Модуль 1: Python для анализа данных, NumPy, Pandas и асинхронный backend',
      'Модуль 2: Классическое машинное обучение и нейронные сети на PyTorch',
      'Модуль 3: Интеграция LLM-API, промпт-инжиниринг и векторные базы данных (RAG)',
      'Модуль 4: Деплой ИИ-ассистента с микросервисной архитектурой',
    ],
  },
  {
    id: 4,
    slug: 'react-typescript-pro',
    category: 'Разработка',
    categoryBadge: 'Разработка',
    categorySlug: 'dev',
    rating: 4.8,
    bannerCode: '⚛ React TS',
    gradient: 'linear-gradient(135deg, #4338CA 0%, #6366F1 55%, #60A5FA 100%)',
    lightColor: '#6366F1',
    title: 'React & TypeScript Pro',
    shortDesc:
      'Архитектура SPA, управление состоянием, производительность и тестирование.',
    catalogDesc:
      'Архитектура SPA, управление состоянием, производительность и тестирование.',
    duration: '4 мес',
    level: 'Middle',
    xp: 2800,
    price: 54000,
    popular: false,
    tags: ['React 19', 'TypeScript', 'Next.js', 'Neon DB', 'Server Actions', 'Testing'],
    syllabus: [
      'Модуль 1: Строгая типизация TypeScript, Generics и паттерны проектирования',
      'Модуль 2: React Server Components, Next.js App Router и работа с Neon PostgreSQL',
      'Модуль 3: Оптимизация рендеринга, мемоизация и Web Vitals',
      'Модуль 4: E2E/Unit-тестирование и CI/CD пайплайн на Vercel',
    ],
  },
  {
    id: 5,
    slug: 'motion-design-web',
    category: 'Дизайн',
    categoryBadge: 'Дизайн',
    categorySlug: 'design',
    rating: 4.9,
    bannerCode: '◎ Motion',
    gradient: 'linear-gradient(135deg, #F59E0B 0%, #F97316 50%, #F43F5E 100%)',
    lightColor: '#F59E0B',
    title: 'Motion-дизайн для Web',
    shortDesc:
      'Микровзаимодействия, SVG-анимации, Lottie и плавные переходы интерфейсов.',
    catalogDesc:
      'Микровзаимодействия, SVG-анимации, Lottie и плавные переходы интерфейсов.',
    duration: '2.5 мес',
    level: 'Junior',
    xp: 1600,
    price: 39000,
    popular: false,
    tags: ['Motion', 'SVG', 'Lottie', 'CSS Keyframes', '3D Tilt', 'Microinteractions'],
    syllabus: [
      'Модуль 1: Тайминг, кривые Безье (cubic-bezier) и физика движения в UI',
      'Модуль 2: Векторная SVG-анимация, морфинг и интерактивные иконки',
      'Модуль 3: Lottie-анимации и связка After Effects / Rive с веб-интерфейсом',
      'Модуль 4: Скролл-сторителлинг и параллакс без потери производительности',
    ],
  },
  {
    id: 6,
    slug: 'cybersecurity-fundamentals',
    category: 'Кибербезопасность',
    categoryBadge: 'Security',
    categorySlug: 'security',
    rating: 4.8,
    bannerCode: '🛡 SecOps',
    gradient: 'linear-gradient(135deg, #059669 0%, #0D9488 55%, #134E4A 100%)',
    lightColor: '#10B981',
    title: 'Основы кибербезопасности',
    shortDesc:
      'Защита веб-приложений, OWASP Top-10, сетевой анализ и безопасная архитектура.',
    catalogDesc:
      'Защита веб-приложений, OWASP Top-10, сетевой анализ и безопасная архитектура.',
    duration: '4 мес',
    level: 'Средний',
    xp: 2600,
    price: 52000,
    popular: false,
    tags: ['SecOps', 'OWASP Top-10', 'SQLi / XSS', 'JWT & Auth', 'Network Analysis'],
    syllabus: [
      'Модуль 1: Архитектура сетей, HTTPS/TLS и криптографические примитивы',
      'Модуль 2: Практический разбор уязвимостей OWASP Top-10 (XSS, CSRF, SQL Injection)',
      'Модуль 3: Безопасная аутентификация, OAuth 2.0 и защита API',
      'Модуль 4: Аудит безопасности приложения и DevSecOps-практики',
    ],
  },
];

export const INITIAL_MENTORS: Mentor[] = [
  {
    id: 1,
    initial: 'Т',
    name: 'Тимур Ахметов',
    role: 'Staff Frontend Engineer',
    roleColor: '#818CF8',
    gradient: 'linear-gradient(135deg, #6366F1 0%, #312E81 100%)',
    experience: '9 лет опыта',
    skills: 'React, CSS Motion',
    bio: 'Проектирует высоконагруженные дизайн-системы и интерактивные интерфейсы с 60 FPS анимацией. Проведёт глубокое код-ревью архитектуры и стилей.',
    slots: ['Вт, 19:00 (Астана)', 'Чт, 20:00 (Астана)', 'Сб, 14:00 (Астана)'],
  },
  {
    id: 2,
    initial: 'М',
    name: 'Мария Ким',
    role: 'Lead Product Designer',
    roleColor: '#A78BFA',
    gradient: 'linear-gradient(135deg, #8B5CF6 0%, #4C1D95 100%)',
    experience: '7 лет опыта',
    skills: 'Figma Systems, UX',
    bio: 'Руководит продуктовым дизайном в финтех-экосистеме. Поможет выстроить UI Kit, адаптивные сетки и упаковать кейсы в портфолио для найма.',
    slots: ['Пн, 18:30 (Астана)', 'Ср, 19:30 (Астана)', 'Сб, 12:00 (Астана)'],
  },
  {
    id: 3,
    initial: 'Р',
    name: 'Руслан Омаров',
    role: 'AI / ML Architect',
    roleColor: '#22D3EE',
    gradient: 'linear-gradient(135deg, #06B6D4 0%, #164E63 100%)',
    experience: '8 лет опыта',
    skills: 'Python, PyTorch, LLM',
    bio: 'Специалист по внедрению LLM-агентов и RAG-систем в продакшн. Научит связывать современные веб-приложения с интеллектуальными моделями.',
    slots: ['Ср, 20:00 (Астана)', 'Пт, 19:00 (Астана)', 'Вс, 15:00 (Астана)'],
  },
  {
    id: 4,
    initial: 'Д',
    name: 'Диана Нургалиева',
    role: 'Design Technologist',
    roleColor: '#34D399',
    gradient: 'linear-gradient(135deg, #10B981 0%, #064E3B 100%)',
    experience: '6 лет опыта',
    skills: 'WebGL, Creative Coding',
    bio: 'Объединяет дизайн и инженерное дело: создаёт шейдеры, 3D-сцены, микровзаимодействия и живые промо-сайты уровня Awwwards.',
    slots: ['Вт, 18:00 (Астана)', 'Пт, 20:00 (Астана)', 'Сб, 16:00 (Астана)'],
  },
];

export const INITIAL_TRAJECTORY_MODULES: TrajectoryModule[] = [
  {
    id: 1,
    stepNumber: '01',
    title: 'HTML5 & Семантика',
    xp: 400,
    status: 'completed',
    progress: 100,
    statusLabel: 'Пройдено ✓',
    row: 'top',
    description:
      'Доступная семантическая разметка, структура документа, SEO-метаданные и стандарты WCAG AA.',
    lessons: [
      'Семантические теги header, nav, main, section, article, footer',
      'Формы, атрибуты валидации и доступность с клавиатуры (ARIA)',
      'Адаптивные изображения, SVG-графика и оптимизация загрузки',
    ],
    practiceTask: 'Сверстать семантический каркас главной страницы LuminaEdu',
  },
  {
    id: 2,
    stepNumber: '02',
    title: 'CSS Grid & Flexbox',
    xp: 500,
    status: 'completed',
    progress: 100,
    statusLabel: 'Пройдено ✓',
    row: 'bottom',
    description:
      'Построение модульных 12-колоночных сеток и гибких адаптивных компонентов под Desktop, Tablet и Mobile.',
    lessons: [
      'Одномерная раскладка Flexbox для навигации и карточек',
      'Двумерная 12-колоночная сетка CSS Grid и auto-fit / minmax()',
      'Медиа-запросы под 1440px, 768px и 375px и CSS Custom Properties',
    ],
    practiceTask: 'Собрать адаптивный каталог курсов с перестройкой 3 → 2 → 1 колонка',
  },
  {
    id: 3,
    stepNumber: '03',
    title: 'Web-анимации & UI',
    xp: 600,
    status: 'in_progress',
    progress: 68,
    statusLabel: 'В процессе • 68%',
    row: 'top',
    description:
      'Плавные 60 FPS переходы, ключевые кадры @keyframes, 3D-наклон карточек и анимация появления при прокрутке.',
    lessons: [
      'Свойства transform и opacity: работа с GPU-композитингом без reflow',
      'Ключевые кадры @keyframes, плавающие орбиты и пульсация кнопок CTA',
      '3D-перспектива карточек при наведении и светлая/тёмная тема',
    ],
    practiceTask: 'Реализовать 5 анимационных эффектов и интерактивное свечение карточек',
  },
  {
    id: 4,
    stepNumber: '04',
    title: 'JavaScript & DOM',
    xp: 700,
    status: 'next',
    progress: 0,
    statusLabel: 'Следующий этап',
    row: 'bottom',
    description:
      'Живая интерактивность: фильтрация каталога, калькулятор обучения, модальные окна, тестирование и валидация форм.',
    lessons: [
      'События DOM, делегирование и IntersectionObserver API',
      'Хранение пользовательских настроек в localStorage и работа с Fetch API',
      'Реактивная валидация форм обратной связи и подключение к БД',
    ],
    practiceTask: 'Создать интерактивный мини-тест знаний с начислением XP',
  },
  {
    id: 5,
    stepNumber: '05',
    title: 'Дипломный проект',
    xp: 1000,
    status: 'locked',
    progress: 0,
    statusLabel: 'Заблокировано 🔒',
    row: 'top',
    description:
      'Финальная сборка многостраничной платформы на Next.js с облачной базой Neon PostgreSQL и публикацией на Vercel.',
    lessons: [
      'Интеграция серверных маршрутов API и базы данных Neon DB',
      'Кроссбраузерное тестирование на 3 разрешениях и аудит Lighthouse',
      'Публикация в облаке Vercel и защита дипломного проекта',
    ],
    practiceTask: 'Опубликовать готовый проект на Vercel и получить финальный сертификат',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question:
      'Какая технология CSS лучше всего подходит для создания двумерной 12-колоночной сетки макета (строки и столбцы одновременно)?',
    options: [
      { key: 'A', text: 'float: left с отрицательными margin' },
      { key: 'B', text: 'CSS Grid Layout (display: grid)' },
      { key: 'C', text: 'position: fixed для каждого блока' },
      { key: 'D', text: 'Табличная вёрстка через <table>' },
    ],
    correctKey: 'B',
    explanation:
      'Верно! CSS Grid создан специально для двумерных сеток (12 колонок Desktop, 8 Tablet, 4 Mobile).',
    xpReward: 150,
  },
  {
    id: 2,
    question:
      'Какое CSS-свойство лучше всего использовать для плавного перемещения элемента без перерисовки Layout?',
    options: [
      { key: 'A', text: 'top / left с position: absolute' },
      { key: 'B', text: 'transform: translate3d() с transition / keyframes' },
      { key: 'C', text: 'margin-left с анимацией через setInterval' },
      { key: 'D', text: 'width и height в процентах' },
    ],
    correctKey: 'B',
    explanation:
      'Верно! transform работает на GPU-композитинге и обеспечивает 60 FPS.',
    xpReward: 150,
  },
  {
    id: 3,
    question:
      'Какой браузерный API позволяет эффективно отслеживать появление секций во вьюпорте для плавной анимации при скролле?',
    options: [
      { key: 'A', text: 'IntersectionObserver API' },
      { key: 'B', text: 'document.write() внутри цикла while' },
      { key: 'C', text: 'window.alert() на событие mousemove' },
      { key: 'D', text: 'localStorage.clear()' },
    ],
    correctKey: 'A',
    explanation:
      'Верно! IntersectionObserver асинхронно отслеживает видимость элементов без блокировки главного потока.',
    xpReward: 150,
  },
  {
    id: 4,
    question:
      'Где рекомендуется сохранять выбранную пользователем тему оформления (Dark / Light), чтобы она не сбрасывалась после перезагрузки страницы?',
    options: [
      { key: 'A', text: 'Во временной переменной внутри CSS :hover' },
      { key: 'B', text: 'В localStorage (или cookies) браузера' },
      { key: 'C', text: 'В атрибуте alt у логотипа' },
      { key: 'D', text: 'Тема всегда должна сбрасываться при обновлении' },
    ],
    correctKey: 'B',
    explanation:
      'Верно! localStorage сохраняет выбор пользователя между сессиями и позволяет мгновенно применить тему.',
    xpReward: 150,
  },
  {
    id: 5,
    question:
      'Какой минимальный набор контрольных точек (брейкпоинтов) обеспечивает качественную адаптивность по стандарту дизайн-системы LuminaEdu?',
    options: [
      { key: 'A', text: 'Только 1920 px без медиа-запросов' },
      { key: 'B', text: 'Desktop (1440 px), Tablet (768 px) и Mobile (375 px)' },
      { key: 'C', text: 'Только портретный режим 320 px' },
      { key: 'D', text: 'Фиксированная ширина body: 1440px на всех экранах' },
    ],
    correctKey: 'B',
    explanation:
      'Верно! Поддержка 1440 px, 768 px и 375 px с гибкими сетками гарантирует удобство на любом устройстве.',
    xpReward: 150,
  },
];

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: 1,
    rank: 1,
    name: 'Амир С.',
    xp: 3840,
    streakDays: 21,
    isCurrentUser: false,
  },
  {
    id: 2,
    rank: 2,
    name: 'Екатерина Л.',
    xp: 3510,
    streakDays: 18,
    isCurrentUser: false,
  },
  {
    id: 3,
    rank: 3,
    name: 'Вы (Александр)',
    xp: 1420,
    streakDays: 14,
    isCurrentUser: true,
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    quote:
      '«Благодаря карте навыков и разбору макетов в Figma собрала сильное портфолио за 3 месяца и прошла стажировку.»',
    author: 'Алина К.',
    role: 'UI/UX дизайнер в Kaspi',
    avatarGradient: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
    initial: 'А',
  },
  {
    id: 2,
    quote:
      '«Очень понравился блок анимаций и квизы с XP — не хотелось бросать обучение даже после учёбы в университете.»',
    author: 'Данияр М.',
    role: 'Frontend-разработчик',
    avatarGradient: 'linear-gradient(135deg, #06B6D4, #10B981)',
    initial: 'Д',
  },
  {
    id: 3,
    quote:
      '«Светлая и тёмная тема, живой ИИ-помощник и понятные проекты — лучший формат онлайн-обучения, который я пробовала.»',
    author: 'София В.',
    role: 'Product Designer',
    avatarGradient: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
    initial: 'С',
  },
  {
    id: 4,
    quote:
      '«Калькулятор обучения помог совмещать занятия по 8 часов в неделю с парами в вузе, а ментор помог задеплоить первый Next.js проект!»',
    author: 'Нурсултан Б.',
    role: 'Junior Fullstack Developer',
    avatarGradient: 'linear-gradient(135deg, #F59E0B, #EF4444)',
    initial: 'Н',
  },
  {
    id: 5,
    quote:
      '«Система достижений и серия дней без пропусков реально мотивируют открывать уроки каждый вечер. За 4 месяца выросла с нуля до оффера.»',
    author: 'Мадина Т.',
    role: 'Frontend Engineer в Kolesa Group',
    avatarGradient: 'linear-gradient(135deg, #10B981, #06B6D4)',
    initial: 'М',
  },
];

export const ACHIEVEMENTS = [
  {
    id: 'first-anim',
    icon: '⚡',
    title: 'Первая анимация',
    desc: 'Реализуй 5 CSS-эффектов',
    xp: 150,
    color: 'cyan',
    unlocked: true,
  },
  {
    id: 'responsive-master',
    icon: '🏆',
    title: 'Мастер адаптива',
    desc: 'Сверстай 1440 / 768 / 375',
    xp: 300,
    color: 'amber',
    unlocked: true,
  },
  {
    id: 'streak-14',
    icon: '🎯',
    title: 'Серия 14 дней',
    desc: 'Занимайся без пропусков',
    xp: 500,
    color: 'emerald',
    unlocked: true,
  },
  {
    id: 'first-release',
    icon: '🚀',
    title: 'Первый релиз',
    desc: 'Опубликуй сайт в сети',
    xp: 400,
    color: 'violet',
    unlocked: false,
  },
];

export const FAQ_ITEMS = [
  {
    id: 1,
    question: 'Нужен ли опыт программирования для старта?',
    answer:
      'Нет, базовые треки рассчитаны на полный ноль. ИИ-помощник и ментор ведут шаг за шагом от базовой HTML/CSS-вёрстки до полноценных интерактивных приложений.',
  },
  {
    id: 2,
    question: 'Выдаётся ли сертификат после курса?',
    answer:
      'Да! После защиты дипломного проекта на демо-дне вы получаете именной верифицируемый сертификат LuminaEdu и готовое портфолио опубликованных веб-проектов.',
  },
  {
    id: 3,
    question: 'Как работают баллы XP и достижения?',
    answer:
      'За каждый пройденный урок, интерактивный мини-тест, ежедневное задание и код-ревью начисляются баллы XP. Они повышают ваш уровень в профиле, открывают редкие бейджи и продвигают вас в еженедельном рейтинге студентов.',
  },
  {
    id: 4,
    question: 'Можно ли совмещать с учёбой в вузе?',
    answer:
      'Конечно! Гибкий график от 6 до 12 часов в неделю позволяет комфортно учиться параллельно с университетом, а студентам предоставляется скидка 15% по промокоду TOU2026.',
  },
];
