'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import {
  LayoutDashboard, Users, BarChart3, TrendingUp, BookMarked,
  ChevronRight, AlertTriangle, CalendarDays, MessageSquare,
  Bell, Settings, Sparkles, LogOut, Shield, User
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useNotifications } from '@/context/NotificationContext';
import { useAuth } from '@/hooks/useAuth';

export default function Sidebar() {
  const pathname  = usePathname();
  const { t }     = useLanguage();
  const { unreadCount } = useNotifications();
  const { user, logout } = useAuth();

  const isAdmin   = user?.role === 'admin';
  const isTeacher = user?.role === 'teacher';

  const allNavItems = [
    { label: t('nav.dashboard'),      href: '/dashboard',                icon: LayoutDashboard, section: 'main',          adminOnly: false },
    { label: t('nav.students'),       href: '/dashboard/students',       icon: Users,           section: 'main',          adminOnly: false },
    { label: t('nav.schedule'),       href: '/dashboard/schedule',       icon: CalendarDays,    section: 'main',          adminOnly: false },
    { label: t('nav.risk'),           href: '/dashboard/risk',           icon: AlertTriangle,   section: 'intelligence',  adminOnly: false, badge: 'alert' },
    { label: t('nav.analytics'),      href: '/dashboard/analytics',      icon: BarChart3,       section: 'intelligence',  adminOnly: true  },
    { label: t('nav.forecasting'),    href: '/dashboard/forecasting',    icon: TrendingUp,      section: 'intelligence',  adminOnly: true  },
    { label: t('nav.aiChat'),          href: '/dashboard/chat',           icon: Sparkles,        section: 'communication', adminOnly: false, badge: 'ai' },
    { label: t('nav.messages'),       href: '/dashboard/messages',       icon: MessageSquare,   section: 'communication', adminOnly: false },
    { label: t('nav.notifications'),  href: '/dashboard/notifications',  icon: Bell,            section: 'communication', adminOnly: false, badge: 'count' },
    { label: t('nav.settings'),       href: '/dashboard/settings',       icon: Settings,        section: 'communication', adminOnly: false },
  ];

  // Teachers only see items allowed for their role
  const navItems = allNavItems.filter(item => isAdmin || !item.adminOnly);

  const sections = [
    { key: 'main',          label: 'Management' },
    { key: 'intelligence',  label: 'Intelligence' },
    { key: 'communication', label: 'Communication' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-sidebar flex flex-col z-40">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/5">
        <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-900/50">
          <BookMarked className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-white font-bold text-sm">EduAnalytics</p>
          <p className="text-slate-400 text-[10px]">BTEC Level 6 · v3.0</p>
        </div>
      </div>

      {/* Role badge */}
      <div className="mx-3 mt-3 mb-1">
        <div className={clsx(
          'flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium',
          isAdmin
            ? 'bg-rose-500/10 border border-rose-400/20 text-rose-300'
            : 'bg-indigo-500/10 border border-indigo-400/20 text-indigo-300'
        )}>
          {isAdmin
            ? <Shield className="w-3.5 h-3.5 text-rose-400" />
            : <User  className="w-3.5 h-3.5 text-indigo-400" />
          }
          <div className="flex-1 min-w-0">
            <p className="font-semibold truncate text-white text-[11px]">{user?.name || 'User'}</p>
            <p className="capitalize opacity-70 text-[10px]">{user?.role || 'teacher'}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 overflow-y-auto">
        {sections.map(section => {
          const items = navItems.filter(n => n.section === section.key);
          if (items.length === 0) return null;
          return (
            <div key={section.key} className="mb-4">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest px-3 mb-1.5">{section.label}</p>
              <ul className="space-y-0.5">
                {items.map(({ label, href, icon: Icon, badge }) => {
                  const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
                  return (
                    <li key={href}>
                      <Link href={href} className={clsx(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group',
                        isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30' : 'text-slate-400 hover:text-white hover:bg-white/5'
                      )}>
                        <Icon className={clsx('w-4 h-4 flex-shrink-0',
                          isActive ? 'text-white' : 'text-slate-500 group-hover:text-white',
                          label === t('nav.risk') && !isActive && 'text-rose-400'
                        )} />
                        <span className="flex-1">{label}</span>
                        {badge === 'ai' && !isActive && <span className="text-[9px] font-bold text-indigo-400 bg-indigo-950 border border-indigo-700 px-1 rounded">AI</span>}
                        {badge === 'alert' && !isActive && <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />}
                        {badge === 'count' && unreadCount > 0 && !isActive && (
                          <span className="min-w-[18px] h-[18px] bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                            {unreadCount > 99 ? '99+' : unreadCount}
                          </span>
                        )}
                        {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-70" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Sign out */}
      <div className="px-3 pb-4 border-t border-white/5 pt-3">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all duration-150 group"
        >
          <LogOut className="w-4 h-4 text-slate-500 group-hover:text-rose-400 transition-colors" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
