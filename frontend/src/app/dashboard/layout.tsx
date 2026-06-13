'use client';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Sidebar from '@/components/layout/Sidebar';

// Pages only admin can access
const ADMIN_ONLY_PATHS = ['/dashboard/analytics', '/dashboard/forecasting'];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push('/');
      return;
    }
    // Redirect teacher away from admin-only pages
    if (user.role === 'teacher' && ADMIN_ONLY_PATHS.some(p => pathname.startsWith(p))) {
      router.push('/dashboard');
    }
  }, [user, loading, pathname, router]);

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-900">
      <Sidebar />
      <div className="flex-1 ml-64">
        {children}
      </div>
    </div>
  );
}
