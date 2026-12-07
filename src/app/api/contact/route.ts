import { NextResponse } from 'next/server';
import { ensureDbSchema, getSql } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim();
    const direction = String(body.direction ?? 'Frontend & Web-анимация').trim();
    const message = String(body.message ?? '').trim();

    if (name.length < 2) {
      return NextResponse.json(
        { ok: false, error: 'Введите корректное имя (минимум 2 символа).' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { ok: false, error: 'Введите корректный адрес электронной почты.' },
        { status: 400 }
      );
    }

    if (message.length < 10) {
      return NextResponse.json(
        { ok: false, error: 'Сообщение должно содержать не менее 10 символов.' },
        { status: 400 }
      );
    }

    const dbReady = await ensureDbSchema();
    const sql = getSql();
    let savedToNeon = false;
    let submissionId: number | null = null;

    if (dbReady && sql) {
      const inserted = await sql`
        INSERT INTO contact_submissions (name, email, direction, message)
        VALUES (${name}, ${email}, ${direction}, ${message})
        RETURNING id
      `;
      savedToNeon = true;
      submissionId = Number(inserted[0]?.id ?? 0);
    }

    return NextResponse.json({
      ok: true,
      savedToNeon,
      submissionId,
      submission: {
        id: submissionId ?? Date.now(),
        name,
        email,
        direction,
        message,
        createdAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('[API /api/contact] Error:', error);
    return NextResponse.json(
      { ok: false, error: 'Не удалось обработать заявку. Попробуйте позже.' },
      { status: 500 }
    );
  }
}

export async function GET() {
  const dbReady = await ensureDbSchema();
  const sql = getSql();
  if (!dbReady || !sql) {
    return NextResponse.json({ ok: true, dbConnected: false, items: [] });
  }
  try {
    const rows = await sql`
      SELECT id, name, email, direction, message, created_at
      FROM contact_submissions
      ORDER BY created_at DESC
      LIMIT 20
    `;
    return NextResponse.json({ ok: true, dbConnected: true, items: rows });
  } catch {
    return NextResponse.json({ ok: true, dbConnected: false, items: [] });
  }
}
