import React from 'react';
import type { Metadata } from 'next';
import { fetchCoursesFromDb } from '@/lib/db';
import { CoursesClient } from '@/components/CoursesClient';

export const metadata: Metadata = {
  title: 'Каталог интерактивных курсов — LuminaEdu',
  description:
    'Фильтрация IT-курсов по направлению, поиск по технологиям и интерактивный калькулятор интенсивности обучения.',
};

export const dynamic = 'force-dynamic';

export default async function CoursesPage() {
  const courses = await fetchCoursesFromDb();
  return <CoursesClient courses={courses} />;
}
