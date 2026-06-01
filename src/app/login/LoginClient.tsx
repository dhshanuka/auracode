'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import { ShieldCheck, Mail, Lock, User, AlertCircle, ArrowRight } from 'lucide-react';

export default function LoginClient({ initialTab = 'login' }: { initialTab: string }) {
  const [tab, setTab] = useState<'login' | 'register'>(initialTab === 'register' ? 'register' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError(res.error || 'Invalid credentials. Please try again.');
        setLoading(false);
      } else {
        router.push('/dashboard');
        router.refresh();
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Registration failed.');
        setLoading(false);
      } else {
        // Automatically sign in user after successful registration
        const loginRes = await signIn('credentials', {
          email,
          password,
          redirect: false,
        });

        if (loginRes?.error) {
          setError('Account created, but automatic sign in failed. Please login manually.');
          setTab('login');
          setLoading(false);
        } else {
          router.push('/dashboard');
          router.refresh();
        }
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-dark px-4 py-12 grid-bg relative">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-brand-purple/10 blur-[100px] -z-10"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-brand-cyan/5 blur-[100px] -z-10"></div>

      <div className="w-full max-w-md">
        {/* Branding header */}
        <Link href="/" className="flex items-center gap-2 justify-center mb-8 group cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-purple to-brand-cyan flex items-center justify-center glow-purple">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <span className="font-extrabold text-2xl bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent group-hover:text-white transition">
            AuraCode
          </span>
        </Link>

        <Card className="p-8 border border-white/5 bg-brand-dark/95 glow-purple" interactive={false}>
          {/* Tab Selector */}
          <div className="flex border-b border-white/5 mb-6 text-sm">
            <button
              onClick={() => {
                setTab('login');
                setError('');
              }}
              className={`flex-1 pb-3 font-semibold transition border-b-2 text-center cursor-pointer ${
                tab === 'login' ? 'border-brand-purple text-white' : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setTab('register');
                setError('');
              }}
              className={`flex-1 pb-3 font-semibold transition border-b-2 text-center cursor-pointer ${
                tab === 'register' ? 'border-brand-purple text-white' : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Errors notifications */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/25 rounded-lg p-3 text-xs text-red-400 flex items-start gap-2 mb-4">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Custom Forms */}
          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-medium">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="student@edu.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/5 focus:border-brand-purple rounded-lg pl-10 pr-4 py-2 text-xs font-medium text-white transition outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-medium">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/5 focus:border-brand-purple rounded-lg pl-10 pr-4 py-2 text-xs font-medium text-white transition outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-2.5 rounded-lg bg-gradient-to-r from-brand-purple to-brand-indigo text-white font-bold text-xs glow-purple hover:opacity-90 disabled:opacity-50 disabled:pointer-events-none transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {loading ? 'Signing in...' : 'Sign In'} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-medium">Your Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="Jane Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white/5 border border-white/5 focus:border-brand-purple rounded-lg pl-10 pr-4 py-2 text-xs font-medium text-white transition outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-medium">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="jane@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/5 focus:border-brand-purple rounded-lg pl-10 pr-4 py-2 text-xs font-medium text-white transition outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-medium">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/5 focus:border-brand-purple rounded-lg pl-10 pr-4 py-2 text-xs font-medium text-white transition outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-2.5 rounded-lg bg-gradient-to-r from-brand-purple to-brand-indigo text-white font-bold text-xs glow-purple hover:opacity-90 disabled:opacity-50 disabled:pointer-events-none transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {loading ? 'Creating account...' : 'Create Account'} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          {/* Quick Demo Accounts Tag */}
          <div className="mt-6 pt-5 border-t border-white/5 text-[10px] text-slate-500 flex flex-col gap-1">
            <span className="font-bold uppercase tracking-wider text-[8px] text-slate-400">Sandbox Seed Accounts:</span>
            <div className="flex justify-between font-mono">
              <span>Student: student@edu.com</span>
              <span>PW: student123</span>
            </div>
            <div className="flex justify-between font-mono">
              <span>Admin: admin@edu.com</span>
              <span>PW: admin123</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
