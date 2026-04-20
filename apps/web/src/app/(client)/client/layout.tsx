'use client';

import { Button } from '@dap-barber/ui';
import { LogOut } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { useLogout } from '@/hooks/use-auth';
import { useAuthStore } from '@/stores/auth.store';

export default function ClientLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.accessToken);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const logout = useLogout();

  useEffect(() => {
    if (!isHydrated) return;
    if (!token) router.replace('/login');
    if (user && user.role !== 'CLIENT') router.replace('/admin');
  }, [isHydrated, token, user, router]);

  if (!isHydrated || !token) return null;

  return (
    <div className="min-h-screen bg-[var(--color-admin-bg)]">
      <header className="border-b border-[var(--color-admin-border)] bg-[var(--color-admin-surface)]">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/client/dashboard" className="font-mono text-sm font-semibold tracking-wider uppercase">
            DAP.BARBER
          </Link>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="font-mono text-sm font-medium leading-tight">{user?.name}</div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-admin-text-muted)] leading-tight">
                Cliente
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => logout.mutate()} aria-label="Sair">
              <LogOut size={16} />
            </Button>
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto p-[var(--spacing-md)]">{children}</main>
    </div>
  );
}
