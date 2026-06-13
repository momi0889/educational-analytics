'use client';
import { useState } from 'react';
import Header from '@/components/layout/Header';
import { useNotifications } from '@/context/NotificationContext';
import { useLanguage } from '@/context/LanguageContext';
import { Bell, Calendar, AlertTriangle, TrendingUp, User, MessageSquare, Info, Check, Trash2, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

const iconMap: Record<string, React.ElementType> = {
  calendar: Calendar, alert: AlertTriangle, trending: TrendingUp,
  user: User, message: MessageSquare, info: Info, bell: Bell
};

const typeBg: Record<string, string> = {
  lesson_scheduled: 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400',
  risk_detected: 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400',
  performance_update: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400',
  teacher_assigned: 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400',
  message_sent: 'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400',
  status_changed: 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400',
  system: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400',
};

const formatTime = (date: string) => {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const h = Math.floor(diff / 3600000);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
};

export default function NotificationsPage() {
  const { notifications, unreadCount, markRead, markAllRead, clearAll, refresh, loading } = useNotifications();
  const { t } = useLanguage();
  const [tab, setTab] = useState<'all' | 'unread' | 'read'>('all');

  const userId = typeof window !== 'undefined' ? (() => { try { return JSON.parse(localStorage.getItem('user') || '{}').id; } catch { return ''; } })() : '';
  const isRead = (n: { readBy: { userId: string }[] }) => n.readBy?.some(r => r.userId === userId);

  const filtered = notifications.filter(n => {
    if (tab === 'unread') return !isRead(n);
    if (tab === 'read') return isRead(n);
    return true;
  });

  return (
    <>
      <Header title={t('notifications.title')} subtitle={t('notifications.subtitle')} />
      <main className="pt-16 px-6 pb-8">
        <div className="mt-6 max-w-3xl space-y-4">
          {/* Actions bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-indigo-500" />
              <h2 className="page-title">{t('notifications.title')}</h2>
              {unreadCount > 0 && (
                <span className="px-2.5 py-0.5 bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 text-sm font-bold rounded-full">{unreadCount}</span>
              )}
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary text-sm" onClick={refresh} disabled={loading}>
                <RefreshCw className={clsx('w-4 h-4', loading && 'animate-spin')} />
              </button>
              {unreadCount > 0 && (
                <button className="btn-secondary text-sm" onClick={markAllRead}>
                  <Check className="w-4 h-4" /> {t('notifications.markAllRead')}
                </button>
              )}
              {notifications.length > 0 && (
                <button className="btn-danger text-sm flex items-center gap-1.5" onClick={clearAll}>
                  <Trash2 className="w-3.5 h-3.5" /> {t('notifications.clearAll')}
                </button>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl w-fit">
            {[
              { key: 'all', label: `${t('notifications.all')} (${notifications.length})` },
              { key: 'unread', label: `${t('notifications.unread')} (${notifications.filter(n => !isRead(n)).length})` },
              { key: 'read', label: `${t('notifications.read')} (${notifications.filter(n => isRead(n)).length})` },
            ].map(({ key, label }) => (
              <button key={key} onClick={() => setTab(key as typeof tab)}
                className={clsx('px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
                  tab === key ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 shadow-sm' : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300'
                )}>
                {label}
              </button>
            ))}
          </div>

          {/* Notification list */}
          <div className="card overflow-hidden divide-y divide-gray-50 dark:divide-slate-700/50">
            {filtered.length === 0 ? (
              <div className="py-16 text-center">
                <Bell className="w-12 h-12 text-gray-200 dark:text-slate-700 mx-auto mb-3" />
                <p className="text-gray-400 dark:text-slate-500">{t('notifications.allCaughtUp')}</p>
              </div>
            ) : filtered.map(n => {
              const Icon = iconMap[n.icon] || Bell;
              const read = isRead(n);
              return (
                <div key={n._id}
                  className={clsx('flex items-start gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors group',
                    !read && 'bg-indigo-50/20 dark:bg-indigo-950/10'
                  )}>
                  <div className={clsx('w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center', typeBg[n.type] || typeBg.system)}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={clsx('text-sm leading-snug', !read ? 'font-semibold text-gray-900 dark:text-slate-100' : 'text-gray-600 dark:text-slate-400')}>
                        {n.title}
                      </p>
                      <span className="text-xs text-gray-300 dark:text-slate-600 whitespace-nowrap flex-shrink-0">{formatTime(n.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5 leading-relaxed">{n.body}</p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    {!read && (
                      <button onClick={() => markRead(n._id)} className="p-1.5 text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-lg" title={t('common.markRead')}>
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  {!read && <span className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0 mt-1.5" />}
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </>
  );
}
