import React from 'react';
import { fetchCoursesFromDb } from '@/lib/db';
import { HomeClient } from '@/components/HomeClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const allCourses = await fetchCoursesFromDb();
  const popularCourses = allCourses.slice(0, 3);

  return (
    <HomeClient
      popularCourses={popularCourses}
      totalCoursesCount={allCourses.length}
    />
  );
}
