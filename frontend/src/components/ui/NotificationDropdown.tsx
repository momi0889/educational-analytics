'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Bell, Check, Trash2, Calendar, AlertTriangle, TrendingUp, User, MessageSquare, Info, X } from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';
import { useLanguage } from '@/context/LanguageContext';
import { getToken } from '@/lib/auth';
import clsx from 'clsx';

const iconMap: Record<string, React.ElementType> = {
  calendar: Calendar, alert: AlertTriangle, trending: TrendingUp,
  user: User, message: MessageSquare, info: Info, bell: Bell
};

const typeColors: Record<string, string> = {
  lesson_scheduled: 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400',
  risk_detected: 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400',
  performance_update: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400',
  teacher_assigned: 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400',
  message_sent: 'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400',
  status_changed: 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400',
  system: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400',
};

const formatTime = (date: string, t: (k: string) => string) => {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return t('notifications.justNow');
  if (mins < 60) return `${mins} ${t('notifications.minutesAgo')}`;
  if (hours < 24) return `${hours} ${t('notifications.hoursAgo')}`;
  return `${days} ${t('notifications.daysAgo')}`;
};

export default function NotificationDropdown() {
  const { unreadCount, notifications, markRead, markAllRead, clearAll } = useNotifications();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [isAuth, setIsAuth] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { setIsAuth(!!getToken()); }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!isAuth) return null;

  const userId = typeof window !== 'undefined' ? (() => { try { return JSON.parse(localStorage.getItem('user') || '{}').id; } catch { return ''; } })() : '';

  const isRead = (n: { readBy: { userId: string }[] }) => n.readBy?.some(r => r.userId === userId);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-96 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-2xl z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-semibold text-gray-900 dark:text-slate-100 text-sm">{t('notifications.title')}</h3>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 text-xs font-bold rounded-full">{unreadCount}</span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline px-2 py-1">{t('notifications.markAllRead')}</button>
              )}
              <button onClick={() => setOpen(false)} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 rounded-lg">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Notification list */}
          <div className="max-h-80 overflow-y-auto divide-y divide-gray-50 dark:divide-slate-700/50">
            {notifications.length === 0 ? (
              <div className="py-10 text-center">
                <Bell className="w-8 h-8 text-gray-200 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-gray-400 dark:text-slate-500">{t('notifications.allCaughtUp')}</p>
              </div>
            ) : notifications.slice(0, 10).map(n => {
              const Icon = iconMap[n.icon] || Bell;
              const read = isRead(n);
              return (
                <div
                  key={n._id}
                  className={clsx('px-4 py-3 flex gap-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors', !read && 'bg-indigo-50/30 dark:bg-indigo-950/10')}
                  onClick={() => !read && markRead(n._id)}
                >
                  <div className={clsx('w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center', typeColors[n.type] || typeColors.system)}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={clsx('text-sm leading-tight', read ? 'text-gray-600 dark:text-slate-400' : 'font-semibold text-gray-900 dark:text-slate-100')}>
                      {n.title}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5 line-clamp-2">{n.body}</p>
                    <p className="text-[10px] text-gray-300 dark:text-slate-600 mt-1">{formatTime(n.createdAt, t)}</p>
                  </div>
                  {!read && <span className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0" />}
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-50 dark:border-slate-700 px-4 py-2.5 flex items-center justify-between">
            <Link href="/dashboard/notifications" onClick={() => setOpen(false)} className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
              View all notifications →
            </Link>
            {notifications.length > 0 && (
              <button onClick={clearAll} className="text-xs text-gray-400 hover:text-rose-500 dark:hover:text-rose-400 flex items-center gap-1">
                <Trash2 className="w-3 h-3" /> {t('common.clearAll')}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
