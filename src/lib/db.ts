import { neon } from '@neondatabase/serverless';
import {
  INITIAL_COURSES,
  INITIAL_LEADERBOARD,
  INITIAL_MENTORS,
  INITIAL_TRAJECTORY_MODULES,
  Course,
  Mentor,
  LeaderboardEntry,
} from './data';

export function getDatabaseUrl(): string | null {
  const url =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL ||
    '';
  if (!url || url.includes('ep-example-pooler')) {
    return null;
  }
  return url;
}

export function getSql() {
  const url = getDatabaseUrl();
  if (!url) return null;
  return neon(url);
}

let schemaInitialized = false;

export async function ensureDbSchema(): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  if (schemaInitialized) return true;

  try {
    await sql`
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
    `;

    await sql`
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
    `;

    await sql`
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
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS contact_submissions (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        direction TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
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
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS mentor_bookings (
        id SERIAL PRIMARY KEY,
        mentor_name TEXT NOT NULL,
        student_name TEXT NOT NULL,
        student_email TEXT NOT NULL,
        preferred_slot TEXT NOT NULL,
        topic TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;

    // Seed courses if empty
    const existingCourses = await sql`SELECT COUNT(*)::int AS cnt FROM courses`;
    if ((existingCourses[0]?.cnt ?? 0) === 0) {
      for (const c of INITIAL_COURSES) {
        await sql`
          INSERT INTO courses (
            slug, category, category_badge, category_slug, rating, banner_code, home_banner_code,
            gradient, light_color, title, short_desc, catalog_desc, duration, level, xp, price,
            popular, tags, syllabus
          ) VALUES (
            ${c.slug}, ${c.category}, ${c.categoryBadge}, ${c.categorySlug}, ${c.rating},
            ${c.bannerCode}, ${c.homeBannerCode ?? c.bannerCode}, ${c.gradient}, ${c.lightColor},
            ${c.title}, ${c.shortDesc}, ${c.catalogDesc}, ${c.duration}, ${c.level},
            ${c.xp}, ${c.price}, ${c.popular}, ${JSON.stringify(c.tags)}::jsonb,
            ${JSON.stringify(c.syllabus)}::jsonb
          )
          ON CONFLICT (slug) DO NOTHING
        `;
      }
    }

    // Seed mentors if empty
    const existingMentors = await sql`SELECT COUNT(*)::int AS cnt FROM mentors`;
    if ((existingMentors[0]?.cnt ?? 0) === 0) {
      for (const m of INITIAL_MENTORS) {
        await sql`
          INSERT INTO mentors (
            initial, name, role, role_color, gradient, experience, skills, bio, slots
          ) VALUES (
            ${m.initial}, ${m.name}, ${m.role}, ${m.roleColor}, ${m.gradient},
            ${m.experience}, ${m.skills}, ${m.bio}, ${JSON.stringify(m.slots)}::jsonb
          )
          ON CONFLICT (name) DO NOTHING
        `;
      }
    }

    // Seed leaderboard / default profile
    const existingProfiles = await sql`SELECT COUNT(*)::int AS cnt FROM student_profiles`;
    if ((existingProfiles[0]?.cnt ?? 0) === 0) {
      await sql`
        INSERT INTO student_profiles (user_key, display_name, role_title, level, xp, next_level_xp, streak_days)
        VALUES
          ('amir', 'Амир С.', 'Fullstack Architect', 12, 3840, 4000, 21),
          ('ekaterina', 'Екатерина Л.', 'UI/UX Lead Explorer', 11, 3510, 4000, 18),
          ('default-student', 'Александр Самойлов', 'Frontend & UI Explorer', 7, 1420, 2000, 14)
        ON CONFLICT (user_key) DO NOTHING
      `;
    }

    schemaInitialized = true;
    return true;
  } catch (err) {
    console.error('[Neon DB] Schema initialization warning:', err);
    return false;
  }
}

export async function fetchCoursesFromDb(): Promise<Course[]> {
  const ready = await ensureDbSchema();
  const sql = getSql();
  if (!ready || !sql) return INITIAL_COURSES;

  try {
    const rows = await sql`SELECT * FROM courses ORDER BY id ASC`;
    if (!rows.length) return INITIAL_COURSES;
    return rows.map((r) => ({
      id: Number(r.id),
      slug: String(r.slug),
      category: String(r.category),
      categoryBadge: String(r.category_badge),
      categorySlug: r.category_slug as Course['categorySlug'],
      rating: Number(r.rating),
      bannerCode: String(r.banner_code),
      homeBannerCode: r.home_banner_code ? String(r.home_banner_code) : undefined,
      gradient: String(r.gradient),
      lightColor: String(r.light_color),
      title: String(r.title),
      shortDesc: String(r.short_desc),
      catalogDesc: String(r.catalog_desc),
      duration: String(r.duration),
      level: String(r.level),
      xp: Number(r.xp),
      price: Number(r.price),
      popular: Boolean(r.popular),
      tags: Array.isArray(r.tags) ? r.tags : INITIAL_COURSES[0].tags,
      syllabus: Array.isArray(r.syllabus) ? r.syllabus : INITIAL_COURSES[0].syllabus,
    }));
  } catch (err) {
    console.error('[Neon DB] Failed fetching courses, using fallback:', err);
    return INITIAL_COURSES;
  }
}

export async function fetchMentorsFromDb(): Promise<Mentor[]> {
  const ready = await ensureDbSchema();
  const sql = getSql();
  if (!ready || !sql) return INITIAL_MENTORS;

  try {
    const rows = await sql`SELECT * FROM mentors ORDER BY id ASC`;
    if (!rows.length) return INITIAL_MENTORS;
    return rows.map((r) => ({
      id: Number(r.id),
      initial: String(r.initial),
      name: String(r.name),
      role: String(r.role),
      roleColor: String(r.role_color),
      gradient: String(r.gradient),
      experience: String(r.experience),
      skills: String(r.skills),
      bio: String(r.bio),
      slots: Array.isArray(r.slots) ? r.slots : [],
    }));
  } catch (err) {
    console.error('[Neon DB] Failed fetching mentors, using fallback:', err);
    return INITIAL_MENTORS;
  }
}

export async function fetchLeaderboardFromDb(): Promise<LeaderboardEntry[]> {
  const ready = await ensureDbSchema();
  const sql = getSql();
  if (!ready || !sql) return INITIAL_LEADERBOARD;

  try {
    const rows = await sql`
      SELECT id, user_key, display_name, xp, streak_days
      FROM student_profiles
      ORDER BY xp DESC
      LIMIT 5
    `;
    if (!rows.length) return INITIAL_LEADERBOARD;
    return rows.map((r, index) => ({
      id: Number(r.id),
      rank: index + 1,
      name:
        r.user_key === 'default-student'
          ? 'Вы (Александр)'
          : String(r.display_name),
      xp: Number(r.xp),
      streakDays: Number(r.streak_days),
      isCurrentUser: r.user_key === 'default-student',
    }));
  } catch {
    return INITIAL_LEADERBOARD;
  }
}

export { INITIAL_TRAJECTORY_MODULES };
