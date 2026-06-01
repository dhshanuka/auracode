import React from 'react';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect, notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import LessonClient from '../LessonClient';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function LessonDetailPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.email) {
    redirect('/login');
  }

  const { slug } = await params;

  // Fetch lesson data
  const lesson = await prisma.lesson.findUnique({
    where: { slug },
    include: {
      quizzes: true,
      path: true,
    },
  });

  if (!lesson) {
    notFound();
  }

  // Fetch user information
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    redirect('/login');
  }

  // Check if lesson already completed
  const progress = await prisma.progress.findUnique({
    where: {
      userId_lessonId: {
        userId: user.id,
        lessonId: lesson.id,
      },
    },
  });

  const isCompleted = !!(progress && progress.completed);

  return (
    <LessonClient
      lesson={lesson}
      isInitiallyCompleted={isCompleted}
    />
  );
}
