import React from 'react';
import type { Metadata } from 'next';
import { getPlatformState } from '@/lib/platform-store';
import { CoursesClient } from '@/components/CoursesClient';

export const metadata: Metadata = {
  title: 'Каталог интерактивных курсов — LuminaEdu',
  description:
    'Фильтрация IT-курсов по направлению, интерактивное прохождение уроков с получением XP и монет, сдача практики ментору.',
};

export const dynamic = 'force-dynamic';

export default async function CoursesPage() {
  const state = await getPlatformState();
  return <CoursesClient courses={state.courses} />;
}
