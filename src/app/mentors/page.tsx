import React from 'react';
import type { Metadata } from 'next';
import { fetchMentorsFromDb } from '@/lib/db';
import { MentorsClient } from '@/components/MentorsClient';

export const metadata: Metadata = {
  title: 'Менторы и эксперты — LuminaEdu',
  description:
    'Учись у действующих инженеров и продуктовых дизайнеров: индивидуальные сессии 1-на-1 и ручное код-ревью.',
};

export const dynamic = 'force-dynamic';

export default async function MentorsPage() {
  const mentors = await fetchMentorsFromDb();
  return <MentorsClient mentors={mentors} />;
}
