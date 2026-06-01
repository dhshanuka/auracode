import React from 'react';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Header from '@/components/Header';
import Card from '@/components/ui/Card';
import { Trophy, Award, Sparkles, Shield, User } from 'lucide-react';

export default async function LeaderboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login');
  }

  // Fetch top 10 users by XP
  const topUsers = await prisma.user.findMany({
    orderBy: { xp: 'desc' },
    take: 10,
  });

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-400" />;
    if (rank === 2) return <Trophy className="w-5 h-5 text-slate-300" />;
    if (rank === 3) return <Trophy className="w-5 h-5 text-amber-600" />;
    return <span className="font-mono text-slate-400 font-bold">{rank}</span>;
  };

  const getRankBg = (rank: number) => {
    if (rank === 1) return 'bg-yellow-500/10 border-yellow-500/20';
    if (rank === 2) return 'bg-slate-400/10 border-slate-400/20';
    if (rank === 3) return 'bg-amber-600/10 border-amber-600/20';
    return 'bg-white/5 border-white/5';
  };

  return (
    <div className="flex flex-col min-h-screen bg-brand-dark grid-bg">
      <Header />

      <main className="flex-grow px-4 md:px-8 py-8 max-w-3xl mx-auto w-full flex flex-col gap-6 z-10">
        {/* Header summary */}
        <section className="text-center flex flex-col items-center gap-2 mb-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-brand-purple to-brand-cyan flex items-center justify-center glow-purple">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white">Global Student Leaderboard</h2>
          <p className="text-xs text-slate-400 max-w-md leading-relaxed">
            Compete with students globally. Earn XP points by completing modules and solving interactive quizzes perfectly!
          </p>
        </section>

        {/* Leaderboard Table list */}
        <section className="flex flex-col gap-4">
          <Card className="p-4 bg-brand-dark/90 border border-white/5 flex flex-col gap-3" interactive={false}>
            {/* Table headers */}
            <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-wider px-4 border-b border-white/5 pb-2">
              <div className="flex items-center gap-6 w-1/2">
                <span>Rank</span>
                <span>Student</span>
              </div>
              <div className="flex items-center justify-between w-1/2 text-right">
                <span className="w-1/2 text-center">Level</span>
                <span className="w-1/2">Total XP</span>
              </div>
            </div>

            {/* User rows */}
            <div className="flex flex-col gap-2">
              {topUsers.map((user, idx) => {
                const rank = idx + 1;
                const isCurrentUser = user.email === session.user?.email;

                return (
                  <div
                    key={user.id}
                    className={`flex justify-between items-center px-4 py-3 rounded-lg border text-xs transition-colors duration-300 ${
                      isCurrentUser
                        ? 'border-brand-purple bg-brand-purple/10 text-white shadow-[0_0_15px_rgba(139,92,246,0.1)]'
                        : getRankBg(rank)
                    }`}
                  >
                    {/* Rank & Profile Info */}
                    <div className="flex items-center gap-6 w-1/2">
                      <div className="w-8 flex justify-center items-center">
                        {getRankBadge(rank)}
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                          isCurrentUser ? 'bg-brand-purple/20 text-brand-purple' : 'bg-white/10 text-slate-400'
                        }`}>
                          <User className="w-3.5 h-3.5" />
                        </div>
                        <span className={`font-semibold ${isCurrentUser ? 'text-white' : 'text-slate-200'}`}>
                          {user.name || 'Anonymous Student'}
                          {isCurrentUser && (
                            <span className="ml-1.5 text-[8px] bg-brand-purple/30 border border-brand-purple/40 text-brand-purple px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                              You
                            </span>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Level & XP */}
                    <div className="flex items-center justify-between w-1/2 text-right">
                      <div className="w-1/2 text-center">
                        <span className="font-mono text-slate-300 font-semibold">Lvl {user.level}</span>
                      </div>
                      <div className="w-1/2 font-mono font-bold text-brand-cyan text-glow-cyan text-sm">
                        {user.xp.toLocaleString()} XP
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </section>
      </main>

      <footer className="mt-auto border-t border-white/5 py-4 text-center text-[10px] text-slate-600">
        © 2026 AuraCode. Global Stats.
      </footer>
    </div>
  );
}
