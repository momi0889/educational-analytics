'use client';
import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { notificationsAPI } from '@/lib/api';
import { getToken } from '@/lib/auth';

interface Toast { id: number; title: string; body: string; type: string; }
interface Notification { _id: string; type: string; title: string; body: string; icon: string; readBy: { userId: string }[]; createdAt: string; metadata: Record<string, unknown>; }

interface NotificationContextType {
  unreadCount: number;
  notifications: Notification[];
  toasts: Toast[];
  loading: boolean;
  refresh: () => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  clearAll: () => void;
  removeToast: (id: number) => void;
  addToast: (title: string, body: string, type?: string) => void;
}

const NotificationContext = createContext<NotificationContextType>({
  unreadCount: 0, notifications: [], toasts: [], loading: false,
  refresh: () => {}, markRead: () => {}, markAllRead: () => {},
  clearAll: () => {}, removeToast: () => {}, addToast: () => {}
});

const POLL_INTERVAL = 15000;

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [loading, setLoading] = useState(false);
  const prevCountRef = useRef(0);

  const addToast = useCallback((title: string, body: string, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, title, body, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 5000);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!getToken()) return;
    try {
      const [listRes, countRes] = await Promise.all([
        notificationsAPI.getAll({ limit: 20 }),
        notificationsAPI.getUnreadCount()
      ]);
      const newNotifications: Notification[] = listRes.data.notifications;
      const newCount: number = countRes.data.count;

      setNotifications(newNotifications);

      if (newCount > prevCountRef.current && prevCountRef.current !== -1) {
        const latest = newNotifications[0];
        if (latest) addToast(latest.title, latest.body, latest.type);
      }
      prevCountRef.current = newCount;
      setUnreadCount(newCount);
    } catch { /* noop */ }
  }, [addToast]);

  useEffect(() => {
    prevCountRef.current = -1; // don't toast on first load
    fetchNotifications().then(() => { prevCountRef.current = unreadCount; });
    const interval = setInterval(fetchNotifications, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const refresh = useCallback(() => {
    setLoading(true);
    fetchNotifications().finally(() => setLoading(false));
  }, [fetchNotifications]);

  const markRead = useCallback(async (id: string) => {
    try {
      await notificationsAPI.markRead(id);
      refresh();
    } catch { /* noop */ }
  }, [refresh]);

  const markAllRead = useCallback(async () => {
    try {
      await notificationsAPI.markAllRead();
      refresh();
    } catch { /* noop */ }
  }, [refresh]);

  const clearAll = useCallback(async () => {
    try {
      await notificationsAPI.clearAll();
      setNotifications([]);
      setUnreadCount(0);
    } catch { /* noop */ }
  }, []);

  return (
    <NotificationContext.Provider value={{ unreadCount, notifications, toasts, loading, refresh, markRead, markAllRead, clearAll, removeToast, addToast }}>
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotifications = () => useContext(NotificationContext);
