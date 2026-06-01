'use client';

import React from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Award, LogOut, ShieldAlert, Award as Trophy, BookOpen, Layers } from 'lucide-react';

export default function Header() {
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-50 w-full glass border-b border-white/5 px-4 md:px-8 py-3 flex justify-between items-center">
      {/* Brand Branding */}
      <Link href="/" className="flex items-center gap-2 group cursor-pointer">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-purple to-brand-cyan flex items-center justify-center glow-purple">
          <BookOpen className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-lg bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent group-hover:text-white transition">
          AuraCode
        </span>
      </Link>

      {/* Navigation */}
      <nav className="hidden sm:flex items-center gap-6 text-sm text-slate-300">
        <Link href="/dashboard" className="hover:text-white transition flex items-center gap-1.5 cursor-pointer">
          <Layers className="w-4 h-4 text-brand-purple" /> Dashboard
        </Link>
        <Link href="/leaderboard" className="hover:text-white transition flex items-center gap-1.5 cursor-pointer">
          <Trophy className="w-4 h-4 text-brand-cyan" /> Leaderboard
        </Link>
      </nav>

      {/* Authentication & User Session Stats */}
      <div className="flex items-center gap-4 text-sm">
        {session ? (
          <div className="flex items-center gap-3">
            {/* Student Stats */}
            <div className="hidden md:flex items-center gap-2 bg-white/5 border border-white/5 rounded-full px-3 py-1 text-xs">
              <span className="text-brand-purple font-bold">Lvl {(session.user as any).role === 'ADMIN' ? 10 : 2}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-white/10"></span>
              <span className="text-brand-cyan font-semibold">{(session.user as any).role === 'ADMIN' ? '1,500' : '320'} XP</span>
            </div>

            {/* Profile display */}
            <span className="text-white font-medium">{session.user?.name || session.user?.email}</span>

            {/* Sign Out Button */}
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="p-1.5 rounded-lg border border-white/5 hover:bg-red-500/10 hover:border-red-500/30 text-slate-400 hover:text-red-400 transition cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-1.5 rounded-lg text-slate-300 hover:text-white text-xs transition cursor-pointer"
            >
              Sign In
            </Link>
            <Link
              href="/login?tab=register"
              className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-brand-purple to-brand-indigo text-white font-semibold text-xs glow-purple hover:opacity-90 transition cursor-pointer"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
