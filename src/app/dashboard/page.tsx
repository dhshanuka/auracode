import React from 'react';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import Header from '@/components/Header';
import Card from '@/components/ui/Card';
import { Award, Layers, CheckCircle2, ChevronRight, BookOpen, Sparkles, Trophy } from 'lucide-react';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.email) {
    redirect('/login');
  }

  // Fetch full user details from DB
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { progress: true },
  });

  if (!user) {
    redirect('/login');
  }

  // Fetch all paths
  const paths = await prisma.path.findMany({
    orderBy: { order: 'asc' },
    include: {
      lessons: {
        orderBy: { order: 'asc' },
      },
    },
  });

  // Calculate user level parameters
  const currentXP = user.xp;
  const level = user.level;
  const xpNeededForNextLevel = level * 200; // e.g. Level 1 needs 200, Level 2 needs 400
  const xpInCurrentLevel = currentXP % 200;
  const xpPercentage = Math.min(100, Math.round((xpInCurrentLevel / 200) * 100));

  // Determine difficulty borders
  const glowColors: { [key: string]: 'purple' | 'cyan' | 'pink' } = {
    beginner: 'purple',
    intermediate: 'cyan',
    advanced: 'pink',
  };

  return (
    <div className="flex flex-col min-h-screen bg-brand-dark grid-bg">
      <Header />

      <main className="flex-grow px-4 md:px-8 py-8 max-w-5xl mx-auto w-full flex flex-col gap-8 z-10">
        {/* Welcome & Level Progress Banner */}
        <section className="flex flex-col md:flex-row gap-6 justify-between items-center bg-white/5 border border-white/5 p-6 rounded-2xl">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-brand-purple to-brand-pink flex items-center justify-center glow-purple flex-shrink-0">
              <Trophy className="w-7 h-7 text-white" />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-extrabold text-white">Welcome back, {user.name}!</h2>
              <p className="text-xs text-slate-400">Keep grinding and leveling up your computer engineering skills.</p>
            </div>
          </div>

          {/* Gamified Level Widget */}
          <div className="w-full md:w-72 flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-brand-purple flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Level {level}
              </span>
              <span className="text-slate-400 font-mono">
                {currentXP} Total XP
              </span>
            </div>
            <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5 p-[1px]">
              <div
                className="h-full bg-gradient-to-r from-brand-purple to-brand-cyan rounded-full transition-all duration-500"
                style={{ width: `${xpPercentage}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[9px] text-slate-500">
              <span>Level {level}</span>
              <span>Level {level + 1}</span>
            </div>
          </div>
        </section>

        {/* Learning Paths Grid */}
        <section className="flex flex-col gap-4">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-purple" />
              Your Learning Paths
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {paths.map((path) => {
              // Calculate lessons completed for this specific path
              const lessonIds = path.lessons.map((l) => l.id);
              const completedCount = user.progress.filter(
                (p) => lessonIds.includes(p.lessonId) && p.completed
              ).length;
              const totalLessons = path.lessons.length;
              const isPathComplete = completedCount === totalLessons && totalLessons > 0;

              return (
                <Card
                  key={path.id}
                  className="p-6 border border-white/5 flex flex-col md:flex-row gap-6 justify-between items-center"
                  glowColor={glowColors[path.slug]}
                >
                  <div className="flex items-start gap-4 flex-grow">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      path.slug === 'beginner' ? 'bg-brand-purple/10 border border-brand-purple/20 text-brand-purple' :
                      path.slug === 'intermediate' ? 'bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan' :
                      'bg-brand-pink/10 border border-brand-pink/20 text-brand-pink'
                    }`}>
                      <BookOpen className="w-6 h-6" />
                    </div>

                    <div className="flex flex-col gap-1.5 max-w-xl">
                      <div className="flex items-center gap-2.5">
                        <h4 className="text-lg font-bold text-white">{path.title}</h4>
                        {isPathComplete && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] text-emerald-400 font-bold uppercase tracking-wider">
                            <CheckCircle2 className="w-3 h-3" /> Completed
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{path.description}</p>
                    </div>
                  </div>

                  {/* Path Stats & CTA */}
                  <div className="flex md:flex-col items-end justify-between w-full md:w-auto gap-4 border-t md:border-t-0 border-white/5 pt-4 md:pt-0">
                    <div className="flex flex-col md:items-end gap-1">
                      <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Progression</span>
                      <span className="text-white font-mono text-sm">
                        {completedCount} / {totalLessons} Lessons
                      </span>
                    </div>

                    <Link
                      href={`/paths/${path.slug}`}
                      className={`px-4 py-2 rounded-lg text-xs font-bold text-white transition flex items-center gap-1 self-stretch md:self-auto cursor-pointer ${
                        path.slug === 'beginner' ? 'bg-brand-purple hover:bg-brand-purple/80' :
                        path.slug === 'intermediate' ? 'bg-brand-cyan hover:bg-brand-cyan/80' :
                        'bg-brand-pink hover:bg-brand-pink/80'
                      }`}
                    >
                      {completedCount === 0 ? 'Start Path' : 'Continue'} <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="mt-auto border-t border-white/5 py-4 text-center text-[10px] text-slate-600">
        © 2026 AuraCode. Dashboard Core.
      </footer>
    </div>
  );
}
