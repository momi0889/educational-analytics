'use client';
import { useNotifications } from '@/context/NotificationContext';
import { X, Bell, Calendar, AlertTriangle, TrendingUp, MessageSquare, Info } from 'lucide-react';
import clsx from 'clsx';

const icons: Record<string, React.ElementType> = {
  lesson_scheduled: Calendar,
  risk_detected: AlertTriangle,
  performance_update: TrendingUp,
  message_sent: MessageSquare,
  info: Info,
  default: Bell,
};

const colors: Record<string, string> = {
  lesson_scheduled: 'border-l-indigo-500 bg-white dark:bg-slate-800',
  risk_detected: 'border-l-rose-500 bg-white dark:bg-slate-800',
  performance_update: 'border-l-emerald-500 bg-white dark:bg-slate-800',
  message_sent: 'border-l-purple-500 bg-white dark:bg-slate-800',
  default: 'border-l-gray-400 bg-white dark:bg-slate-800',
};

const iconColors: Record<string, string> = {
  lesson_scheduled: 'text-indigo-500',
  risk_detected: 'text-rose-500',
  performance_update: 'text-emerald-500',
  message_sent: 'text-purple-500',
  default: 'text-gray-500',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useNotifications();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm">
      {toasts.map(toast => {
        const Icon = icons[toast.type] || icons.default;
        const colorClass = colors[toast.type] || colors.default;
        const iconColor = iconColors[toast.type] || iconColors.default;

        return (
          <div
            key={toast.id}
            className={clsx(
              'flex items-start gap-3 px-4 py-3 rounded-xl border border-gray-100 dark:border-slate-700 shadow-2xl border-l-4 transition-all duration-300',
              colorClass
            )}
          >
            <div className={clsx('mt-0.5 flex-shrink-0', iconColor)}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 leading-tight">{toast.title}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5 line-clamp-2">{toast.body}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-gray-300 dark:text-slate-600 hover:text-gray-500 dark:hover:text-slate-400 flex-shrink-0 mt-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
