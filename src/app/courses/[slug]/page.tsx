import React from 'react';
import Link from 'next/link';
import { getPlatformState } from '@/lib/platform-store';
import { CoursePlayerClient } from '@/components/CoursePlayerClient';

export const dynamic = 'force-dynamic';

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const state = await getPlatformState();
  const course = state.courses.find((c) => c.slug === slug);

  if (!course) {
    return (
      <div className="container" style={{ padding: '72px 0', textAlign: 'center' }}>
        <h1 className="h2-section" style={{ marginBottom: '14px' }}>
          Курс не найден
        </h1>
        <p className="body-regular" style={{ marginBottom: '22px' }}>
          Возможно, он был удалён или перемещён в каталоге.
        </p>
        <Link href="/courses" className="btn btn-primary">
          ← Вернуться в каталог курсов
        </Link>
      </div>
    );
  }

  return <CoursePlayerClient initialCourse={course} />;
}
