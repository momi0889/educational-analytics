'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { BookOpen, Lock, Mail, Eye, EyeOff, AlertCircle, Shield, User, ChevronDown, ChevronUp } from 'lucide-react';
import clsx from 'clsx';

const TEACHER_ACCOUNTS = [
  { name: 'Dr. Kamoliddin Nazarov', email: 'teacher@edu.uz',  subject: 'Mathematics' },
  { name: 'Prof. Malika Umarova',   email: 'malika@edu.uz',   subject: 'Physics' },
  { name: 'Dr. Zafar Toshmatov',    email: 'zafar@edu.uz',    subject: 'Programming' },
  { name: 'Dr. Ulugbek Rahimov',    email: 'ulugbek@edu.uz',  subject: 'Algorithms' },
  { name: 'Prof. Shahnoza Yusupova',email: 'shahnoza@edu.uz', subject: 'English' },
];

export default function LoginPage() {
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError]             = useState('');
  const [isLoading, setIsLoading]     = useState(false);
  const [showTeachers, setShowTeachers] = useState(false);
  const { login, isAuthenticated, loading } = useAuth();
  const router = useRouter();

  // If already logged in, go to dashboard
  useEffect(() => {
    if (!loading && isAuthenticated) router.push('/dashboard');
  }, [isAuthenticated, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const quickLogin = async (e: string, p: string) => {
    setError('');
    setIsLoading(true);
    try {
      await login(e, p);
      router.push('/dashboard');
    } catch {
      setError('Login failed. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-15 pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-15 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-5 pointer-events-none" />

      <div className="relative z-10 w-full max-w-md px-4 py-8">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl shadow-2xl shadow-indigo-900/50 mb-4 ring-1 ring-indigo-400/30">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">EduAnalytics</h1>
          <p className="text-indigo-300 mt-2 text-sm leading-relaxed">
            AI-Powered Educational Analytics System<br />
            <span className="text-indigo-400 text-xs">BTEC Level 6 · Diploma Project 2025</span>
          </p>
        </div>

        {/* Main card */}
        <div className="bg-white/8 backdrop-blur-xl border border-white/15 rounded-2xl p-7 shadow-2xl">
          <h2 className="text-lg font-semibold text-white mb-5">Sign in to your account</h2>

          {error && (
            <div className="flex items-center gap-2 bg-red-500/15 border border-red-400/30 text-red-200 rounded-xl px-3 py-2.5 mb-4 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-indigo-200 mb-1.5 uppercase tracking-wide">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@edu.uz"
                  required
                  className="w-full bg-white/8 border border-white/15 text-white placeholder-indigo-400 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400/60 focus:border-indigo-400/40 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-indigo-200 mb-1.5 uppercase tracking-wide">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-white/8 border border-white/15 text-white placeholder-indigo-400 rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400/60 focus:border-indigo-400/40 transition-all"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-400 hover:text-indigo-200 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl transition-all duration-150 shadow-lg shadow-indigo-900/40 mt-1"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          {/* Quick access */}
          <div className="mt-6 pt-5 border-t border-white/10 space-y-3">
            <p className="text-[11px] text-indigo-400 text-center uppercase tracking-widest font-medium">Quick Demo Access</p>

            {/* Admin */}
            <button
              onClick={() => quickLogin('admin@edu.uz', 'admin123')}
              disabled={isLoading}
              className="w-full flex items-center gap-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/20 hover:border-rose-400/40 rounded-xl px-4 py-3 transition-all group disabled:opacity-50"
            >
              <div className="w-9 h-9 bg-rose-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-rose-900/30">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <div className="text-left flex-1">
                <p className="text-sm font-semibold text-white">Administrator</p>
                <p className="text-xs text-rose-300">admin@edu.uz · Full access</p>
              </div>
              <span className="text-xs text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity">Click to enter →</span>
            </button>

            {/* Teacher toggle */}
            <div>
              <button
                onClick={() => setShowTeachers(!showTeachers)}
                disabled={isLoading}
                className="w-full flex items-center gap-3 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-400/20 hover:border-indigo-400/40 rounded-xl px-4 py-3 transition-all group disabled:opacity-50"
              >
                <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-900/30">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="text-left flex-1">
                  <p className="text-sm font-semibold text-white">Teacher</p>
                  <p className="text-xs text-indigo-300">5 teacher accounts available</p>
                </div>
                {showTeachers
                  ? <ChevronUp className="w-4 h-4 text-indigo-400" />
                  : <ChevronDown className="w-4 h-4 text-indigo-400" />
                }
              </button>

              {showTeachers && (
                <div className="mt-2 space-y-1.5 pl-1">
                  {TEACHER_ACCOUNTS.map(t => (
                    <button
                      key={t.email}
                      onClick={() => quickLogin(t.email, 'teacher123')}
                      disabled={isLoading}
                      className={clsx(
                        'w-full flex items-center gap-3 bg-white/5 hover:bg-indigo-500/15 border border-white/10 hover:border-indigo-400/30 rounded-xl px-4 py-2.5 transition-all text-left group disabled:opacity-50'
                      )}
                    >
                      <div className="w-8 h-8 bg-indigo-700 rounded-lg flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">
                        {t.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{t.name}</p>
                        <p className="text-[10px] text-indigo-400">{t.subject} · {t.email}</p>
                      </div>
                      <span className="text-[10px] text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">Login →</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="text-center text-indigo-500 text-xs mt-5">
          Diploma Project · BTEC Level 6 · Educational Analytics · 2025
        </p>
      </div>
    </div>
  );
}
