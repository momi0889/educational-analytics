'use client';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';
import { LogOut, Moon, Sun, ChevronDown, Shield, Globe } from 'lucide-react';
import { useState } from 'react';
import NotificationDropdown from '@/components/ui/NotificationDropdown';
import clsx from 'clsx';
import Link from 'next/link';

interface HeaderProps { title: string; subtitle?: string; }

const LANGS = [
  { code: 'en', label: 'EN', flag: '🇬🇧' },
  { code: 'uz', label: 'UZ', flag: '🇺🇿' },
  { code: 'ru', label: 'RU', flag: '🇷🇺' },
];

export default function Header({ title, subtitle }: HeaderProps) {
  const { user, logout } = useAuth();
  const { isDark, toggle } = useTheme();
  const { language, setLanguage } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  return (
    <header className="fixed top-0 left-64 right-0 h-16 bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between px-6 z-30 transition-colors">
      <div>
        <h1 className="text-lg font-bold text-gray-900 dark:text-slate-100 leading-tight">{title}</h1>
        {subtitle && <p className="text-xs text-gray-500 dark:text-slate-400">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-1.5">
        {/* Language switcher */}
        <div className="relative">
          <button
            onClick={() => setLangOpen(!langOpen)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors text-sm"
          >
            <Globe className="w-4 h-4" />
            <span className="font-medium uppercase text-xs">{language}</span>
          </button>
          {langOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setLangOpen(false)} />
              <div className="absolute right-0 top-full mt-1 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-lg z-20 overflow-hidden py-1">
                {LANGS.map(l => (
                  <button
                    key={l.code}
                    onClick={() => { setLanguage(l.code as 'en' | 'uz' | 'ru'); setLangOpen(false); }}
                    className={clsx('w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors',
                      language === l.code ? 'font-semibold text-indigo-600 dark:text-indigo-400' : 'text-gray-700 dark:text-slate-300'
                    )}
                  >
                    <span>{l.flag}</span>
                    <span>{l.label}</span>
                    {language === l.code && <span className="ml-auto text-indigo-600 dark:text-indigo-400">✓</span>}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Dark mode */}
        <button
          onClick={toggle}
          className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notification bell */}
        <NotificationDropdown />

        {/* User menu */}
        <div className="relative ml-1">
          <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
            <div className={clsx('w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold', user?.role === 'admin' ? 'bg-rose-500' : 'bg-indigo-600')}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-medium text-gray-900 dark:text-slate-100 leading-tight">{user?.name || 'User'}</p>
              <p className="text-[10px] text-gray-400 dark:text-slate-500 flex items-center gap-1">
                {user?.role === 'admin' && <Shield className="w-2.5 h-2.5" />}
                {user?.role || 'teacher'}
              </p>
            </div>
            <ChevronDown className={clsx('w-3.5 h-3.5 text-gray-400 transition-transform', menuOpen && 'rotate-180')} />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-1 w-52 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-lg z-20 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-50 dark:border-slate-700">
                  <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">{user?.name}</p>
                  <p className="text-xs text-gray-400 dark:text-slate-500">{user?.email}</p>
                </div>
                <div className="p-1">
                  <Link href="/dashboard/settings" onClick={() => setMenuOpen(false)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg transition-colors">
                    Settings
                  </Link>
                  <button onClick={() => { setMenuOpen(false); logout(); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors">
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
