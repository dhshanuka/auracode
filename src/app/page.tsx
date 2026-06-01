import React from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Card from '@/components/ui/Card';
import MemoryVisualizer from '@/components/visualizers/MemoryVisualizer';
import LanguagePlayground from '@/components/LanguagePlayground';
import { ArrowRight, BookOpen, Terminal, Code, Cpu, Award } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-brand-dark overflow-hidden grid-bg relative">
      <Header />

      {/* Futuristic Video Background */}
      <div className="absolute top-0 left-0 w-full h-[640px] overflow-hidden -z-10">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="object-cover w-full h-full opacity-20"
        >
          <source src="https://assets.mixkit.co/videos/preview/mixkit-tunnel-of-futuristic-blue-lights-42205-large.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-brand-dark/10 via-brand-dark/65 to-brand-dark"></div>
      </div>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-4 md:px-8 text-center flex flex-col items-center gap-6 max-w-5xl mx-auto z-10">
        {/* Ambient Glowing Blobs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-brand-purple/10 blur-[100px] animate-pulse-glow -z-10"></div>
        <div className="absolute top-1/3 left-1/4 w-60 h-60 rounded-full bg-brand-cyan/5 blur-[80px] -z-10"></div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-brand-purple/30 bg-brand-purple/10 text-xs text-brand-purple font-semibold text-glow-purple uppercase tracking-wider mb-2">
          <Terminal className="w-3.5 h-3.5" /> Interactive Computer Science Platform
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
          Master Core Programming <br />
          <span className="bg-gradient-to-r from-brand-purple via-brand-indigo to-brand-cyan bg-clip-text text-transparent">
            Concepts Under the Hood
          </span>
        </h1>

        <p className="text-slate-400 text-sm md:text-base max-w-2xl leading-relaxed">
          Stop memorizing syntax. Understand memory stack/heap pointers, recursive call stacks, and algorithmic complexity limits. Learn programming through rich interactive visualizations.
        </p>

        <div className="flex gap-4 mt-4">
          <Link
            href="/dashboard"
            className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-brand-purple to-brand-indigo text-white font-bold text-sm glow-purple hover:opacity-90 transition flex items-center gap-1 cursor-pointer"
          >
            Start Learning <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="px-6 py-2.5 rounded-lg border border-white/10 hover:bg-white/5 text-slate-300 hover:text-white font-semibold text-sm transition cursor-pointer"
          >
            Sign In
          </Link>
        </div>
      </section>

      {/* Interactive Demonstration Hooks */}
      <section className="px-4 md:px-8 py-10 max-w-5xl mx-auto w-full z-10 flex flex-col gap-12">
        {/* Language Memory comparison */}
        <div className="flex flex-col gap-4">
          <LanguagePlayground />
        </div>

        {/* Step-by-step memory simulation */}
        <div className="flex flex-col gap-4">
          <div className="text-center mb-4 flex flex-col items-center gap-2">
            <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
              Step-by-Step Memory Simulators
            </h2>
            <p className="text-xs text-slate-400 max-w-md">
              Click "Next Step" below to watch how memory addresses allocate dynamically inside the stack and heap in real time!
            </p>
          </div>
          <MemoryVisualizer />
        </div>
      </section>

      {/* Learning Paths overview */}
      <section className="px-4 md:px-8 py-16 max-w-5xl mx-auto w-full z-10">
        <h2 className="text-2xl md:text-3xl font-extrabold text-white text-center mb-10">
          Tailored Path Maps for All Levels
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Beginner Path Card */}
          <Card className="p-6 flex flex-col gap-4 border border-brand-purple/20 bg-brand-dark/40" glowColor="purple">
            <div className="w-10 h-10 rounded-lg bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center">
              <Code className="w-5 h-5 text-brand-purple" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Beginner Path</h3>
              <p className="text-xs text-brand-purple font-semibold uppercase tracking-wider mt-1">Variables & Scopes</p>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Understand data allocation, conditions decision branches, closures scope, and pass-by-reference logic.
            </p>
            <div className="flex-grow"></div>
            <Link
              href="/paths/beginner"
              className="text-xs font-semibold text-brand-purple hover:underline flex items-center gap-1 self-start mt-2 cursor-pointer"
            >
              Explore Path <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Card>

          {/* Intermediate Path Card */}
          <Card className="p-6 flex flex-col gap-4 border border-brand-cyan/20 bg-brand-dark/40" glowColor="cyan">
            <div className="w-10 h-10 rounded-lg bg-brand-cyan/10 border border-brand-cyan/20 flex items-center justify-center">
              <Cpu className="w-5 h-5 text-brand-cyan" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Intermediate Path</h3>
              <p className="text-xs text-brand-cyan font-semibold uppercase tracking-wider mt-1">Algorithms & OOP</p>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Master Big O complexity classes, model concepts using OOP structures, and analyze lists and tables memory.
            </p>
            <div className="flex-grow"></div>
            <Link
              href="/paths/intermediate"
              className="text-xs font-semibold text-brand-cyan hover:underline flex items-center gap-1 self-start mt-2 cursor-pointer"
            >
              Explore Path <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Card>

          {/* Advanced Path Card */}
          <Card className="p-6 flex flex-col gap-4 border border-brand-pink/20 bg-brand-dark/40" glowColor="pink">
            <div className="w-10 h-10 rounded-lg bg-brand-pink/10 border border-brand-pink/20 flex items-center justify-center">
              <Award className="w-5 h-5 text-brand-pink" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Advanced Path</h3>
              <p className="text-xs text-brand-pink font-semibold uppercase tracking-wider mt-1">Low-level & Concurrency</p>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Conquer raw pointers addresses, recursion stacks winding/unwinding, event loops concurrency, and thread deadlocks.
            </p>
            <div className="flex-grow"></div>
            <Link
              href="/paths/advanced"
              className="text-xs font-semibold text-brand-pink hover:underline flex items-center gap-1 self-start mt-2 cursor-pointer"
            >
              Explore Path <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Card>
        </div>
      </section>

      {/* Footer footer */}
      <footer className="mt-auto border-t border-white/5 py-6 text-center text-xs text-slate-500 z-10 px-4">
        © 2026 AuraCode. Created with Next.js, Prisma SQLite, Tailwind CSS, and NextAuth. All rights reserved.
      </footer>
    </div>
  );
}
