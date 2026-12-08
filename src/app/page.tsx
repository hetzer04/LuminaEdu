import React from 'react';
import { getPlatformState } from '@/lib/platform-store';
import { HomeClient } from '@/components/HomeClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const state = await getPlatformState();
  const popularCourses = state.courses.slice(0, 3);

  return (
    <HomeClient
      popularCourses={popularCourses}
      totalCoursesCount={state.courses.length}
    />
  );
}
