import React from 'react';
import type { Metadata } from 'next';
import { TrajectoryClient } from '@/components/TrajectoryClient';

export const metadata: Metadata = {
  title: 'Траектория обучения Frontend & UI — LuminaEdu',
  description:
    'Интерактивная карта навыков с прогрессом прохождения, наградами XP, мини-тестом знаний и рейтингом студентов.',
};

export default function TrajectoryPage() {
  return <TrajectoryClient />;
}
