import React from 'react';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect, notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import Header from '@/components/Header';
import Card from '@/components/ui/Card';
import { ArrowLeft, CheckCircle2, Circle, Clock, PlayCircle, BookOpen, Layers } from 'lucide-react';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function PathDetailPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.email) {
    redirect('/login');
  }

  const { slug } = await params;

  // Fetch path data
  const path = await prisma.path.findUnique({
    where: { slug },
    include: {
      lessons: {
        orderBy: { order: 'asc' },
      },
    },
  });

  if (!path) {
    notFound();
  }

  // Fetch user details & progress
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { progress: true },
  });

  if (!user) {
    redirect('/login');
  }

  // Map progress completed lesson IDs
  const completedLessonIds = user.progress
    .filter((p) => p.completed)
    .map((p) => p.lessonId);

  // Setup theme attributes
  const colorSchemes: { [key: string]: { border: string; bg: string; text: string; glow: 'purple' | 'cyan' | 'pink' } } = {
    beginner: {
      border: 'border-brand-purple/20',
      bg: 'bg-brand-purple/5',
      text: 'text-brand-purple',
      glow: 'purple',
    },
    intermediate: {
      border: 'border-brand-cyan/20',
      bg: 'bg-brand-cyan/5',
      text: 'text-brand-cyan',
      glow: 'cyan',
    },
    advanced: {
      border: 'border-brand-pink/20',
      bg: 'bg-brand-pink/5',
      text: 'text-brand-pink',
      glow: 'pink',
    },
  };

  const scheme = colorSchemes[slug] || colorSchemes.beginner;

  return (
    <div className="flex flex-col min-h-screen bg-brand-dark grid-bg">
      <Header />

      <main className="flex-grow px-4 md:px-8 py-8 max-w-4xl mx-auto w-full flex flex-col gap-6 z-10">
        {/* Back Link */}
        <Link href="/dashboard" className="text-xs text-slate-400 hover:text-white flex items-center gap-1 self-start transition cursor-pointer">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
        </Link>

        {/* Path Summary Header */}
        <section className={`flex flex-col gap-3 p-6 rounded-2xl border ${scheme.border} ${scheme.bg} relative overflow-hidden`}>
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5 blur-[50px]"></div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white">{path.title}</h2>
          <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">{path.description}</p>
        </section>

        {/* Lessons List Checklist */}
        <section className="flex flex-col gap-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-white/5 pb-2 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-brand-purple" /> Modules In Path
          </h3>

          <div className="flex flex-col gap-4">
            {path.lessons.map((lesson, index) => {
              const isCompleted = completedLessonIds.includes(lesson.id);

              return (
                <Card
                  key={lesson.id}
                  className="p-5 border border-white/5 flex flex-col sm:flex-row gap-4 items-center justify-between"
                  glowColor={scheme.glow}
                >
                  <div className="flex items-center gap-4 flex-grow w-full sm:w-auto">
                    {/* Progression Indicators */}
                    <div className="flex-shrink-0">
                      {isCompleted ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                      ) : (
                        <Circle className="w-6 h-6 text-slate-500" />
                      )}
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-500 text-[10px] uppercase font-bold">Module {index + 1}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-500"></span>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3" /> {lesson.difficulty}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-white leading-tight">{lesson.title}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-1">{lesson.description}</p>
                    </div>
                  </div>

                  {/* Actions & Rewards */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 border-white/5 pt-3 sm:pt-0">
                    <span className="text-xs text-brand-cyan font-bold font-mono">+{lesson.xpReward} XP</span>
                    <Link
                      href={`/lessons/${lesson.slug}`}
                      className="px-4 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-xs font-semibold text-white transition flex items-center gap-1 cursor-pointer"
                    >
                      <PlayCircle className="w-4 h-4" /> Start
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="mt-auto border-t border-white/5 py-4 text-center text-[10px] text-slate-600">
        © 2026 AuraCode. Path Core.
      </footer>
    </div>
  );
}
