'use client';

import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { AdminHeader } from '@/components/admin/header';
import { AdminSidebar } from '@/components/admin/sidebar';
import { useMe } from '@/hooks/use-auth';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.accessToken);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const theme = useUIStore((s) => s.theme);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);

  const { data: me } = useMe();

  useEffect(() => {
    if (!isHydrated) return;
    if (!token) router.replace('/login');
    if (user && user.role === 'CLIENT') router.replace('/client/dashboard');
  }, [isHydrated, token, user, router]);

  useEffect(() => {
    if (me && useUIStore.getState().theme !== me.theme) {
      useUIStore.getState().setTheme(me.theme);
    }
  }, [me]);

  const themeClass =
    theme === 'SUNSET' ? 'admin-theme-sunset' : theme === 'NIGHT' ? 'admin-theme-night' : '';

  if (!isHydrated || !token) {
    return null;
  }

  return (
    <div className={`min-h-screen flex bg-[var(--color-admin-bg)] ${themeClass}`}>
      <AdminSidebar open={sidebarOpen} userRole={user?.role ?? 'ADMIN'} />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader user={user} theme={theme} />
        <main className="flex-1 overflow-y-auto p-[var(--spacing-md)]">{children}</main>
      </div>
    </div>
  );
}
