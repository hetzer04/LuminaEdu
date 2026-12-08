-- LuminaEdu Neon PostgreSQL Schema
-- Автоматически создаётся и заполняется при первом запуске Next.js приложения,
-- либо может быть выполнена вручную в Neon SQL Editor.

CREATE TABLE IF NOT EXISTS courses (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  category_badge TEXT NOT NULL,
  category_slug TEXT NOT NULL,
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.9,
  banner_code TEXT NOT NULL,
  home_banner_code TEXT,
  gradient TEXT NOT NULL,
  light_color TEXT NOT NULL,
  title TEXT NOT NULL,
  short_desc TEXT NOT NULL,
  catalog_desc TEXT NOT NULL,
  duration TEXT NOT NULL,
  level TEXT NOT NULL,
  xp INTEGER NOT NULL,
  price INTEGER NOT NULL,
  popular BOOLEAN NOT NULL DEFAULT false,
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  syllabus JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS mentors (
  id SERIAL PRIMARY KEY,
  initial TEXT NOT NULL,
  name TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL,
  role_color TEXT NOT NULL,
  gradient TEXT NOT NULL,
  experience TEXT NOT NULL,
  skills TEXT NOT NULL,
  bio TEXT NOT NULL,
  slots JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS student_profiles (
  id SERIAL PRIMARY KEY,
  user_key TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  role_title TEXT NOT NULL DEFAULT 'Frontend & UI Explorer',
  level INTEGER NOT NULL DEFAULT 7,
  xp INTEGER NOT NULL DEFAULT 1420,
  next_level_xp INTEGER NOT NULL DEFAULT 2000,
  streak_days INTEGER NOT NULL DEFAULT 14,
  completed_modules JSONB NOT NULL DEFAULT '[1, 2]'::jsonb,
  completed_daily JSONB NOT NULL DEFAULT '["flexbox-header"]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_submissions (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  direction TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS course_bookings (
  id SERIAL PRIMARY KEY,
  student_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  course_title TEXT NOT NULL,
  hours_per_week INTEGER NOT NULL,
  format TEXT NOT NULL,
  promo_code TEXT,
  monthly_price INTEGER NOT NULL,
  months_duration NUMERIC(3,1) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mentor_bookings (
  id SERIAL PRIMARY KEY,
  mentor_name TEXT NOT NULL,
  student_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  preferred_slot TEXT NOT NULL,
  topic TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Единое состояние ролей (admin/mentor/student), курсов, траекторий,
-- геймификации (XP, уровни, монеты, магазин кастомизации), домашек и чатов групп:
CREATE TABLE IF NOT EXISTS lumina_platform_state (
  id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
