import { NextResponse } from 'next/server';
import { ensureDbSchema, getSql } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const type = String(body.type ?? 'course');

    const dbReady = await ensureDbSchema();
    const sql = getSql();
    let savedToNeon = false;

    if (type === 'mentor') {
      const mentorName = String(body.mentorName ?? '').trim();
      const studentName = String(body.studentName ?? '').trim();
      const studentEmail = String(body.studentEmail ?? '').trim();
      const preferredSlot = String(body.preferredSlot ?? '').trim();
      const topic = String(body.topic ?? 'Разбор портфолио и учебного плана').trim();

      if (!mentorName || studentName.length < 2 || !studentEmail.includes('@')) {
        return NextResponse.json(
          { ok: false, error: 'Проверьте корректность имени и email.' },
          { status: 400 }
        );
      }

      if (dbReady && sql) {
        await sql`
          INSERT INTO mentor_bookings (mentor_name, student_name, student_email, preferred_slot, topic)
          VALUES (${mentorName}, ${studentName}, ${studentEmail}, ${preferredSlot}, ${topic})
        `;
        savedToNeon = true;
      }

      return NextResponse.json({
        ok: true,
        savedToNeon,
        booking: {
          id: Date.now(),
          type: 'mentor',
          mentorName,
          studentName,
          studentEmail,
          preferredSlot,
          topic,
          createdAt: new Date().toISOString(),
        },
      });
    }

    // Course / calculator booking
    const studentName = String(body.studentName ?? 'Александр Самойлов').trim();
    const studentEmail = String(body.studentEmail ?? 'student@tou.edu.kz').trim();
    const courseTitle = String(body.courseTitle ?? 'Frontend & Web-анимация').trim();
    const hoursPerWeek = Number(body.hoursPerWeek ?? 8);
    const format = String(body.format ?? 'mentor');
    const promoCode = String(body.promoCode ?? '');
    const monthlyPrice = Number(body.monthlyPrice ?? 41650);
    const monthsDuration = Number(body.monthsDuration ?? 3.5);

    if (studentName.length < 2 || !studentEmail.includes('@')) {
      return NextResponse.json(
        { ok: false, error: 'Укажите корректные имя и email для бронирования.' },
        { status: 400 }
      );
    }

    if (dbReady && sql) {
      await sql`
        INSERT INTO course_bookings (
          student_name, student_email, course_title, hours_per_week,
          format, promo_code, monthly_price, months_duration
        ) VALUES (
          ${studentName}, ${studentEmail}, ${courseTitle}, ${hoursPerWeek},
          ${format}, ${promoCode}, ${monthlyPrice}, ${monthsDuration}
        )
      `;
      savedToNeon = true;
    }

    return NextResponse.json({
      ok: true,
      savedToNeon,
      booking: {
        id: Date.now(),
        type: 'course',
        studentName,
        studentEmail,
        courseTitle,
        hoursPerWeek,
        format,
        promoCode,
        monthlyPrice,
        monthsDuration,
        createdAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('[API /api/bookings] Error:', error);
    return NextResponse.json(
      { ok: false, error: 'Ошибка сохранения бронирования.' },
      { status: 500 }
    );
  }
}

export async function GET() {
  const dbReady = await ensureDbSchema();
  const sql = getSql();
  if (!dbReady || !sql) {
    return NextResponse.json({
      ok: true,
      dbConnected: false,
      courseBookings: [],
      mentorBookings: [],
    });
  }

  try {
    const courseBookings = await sql`
      SELECT * FROM course_bookings ORDER BY created_at DESC LIMIT 20
    `;
    const mentorBookings = await sql`
      SELECT * FROM mentor_bookings ORDER BY created_at DESC LIMIT 20
    `;
    return NextResponse.json({
      ok: true,
      dbConnected: true,
      courseBookings,
      mentorBookings,
    });
  } catch {
    return NextResponse.json({
      ok: true,
      dbConnected: false,
      courseBookings: [],
      mentorBookings: [],
    });
  }
}
