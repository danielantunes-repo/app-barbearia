'use client';

import { Button } from '@dap-barber/ui';
import { LogOut, Menu, Moon, Sun, Sunset } from 'lucide-react';
import type { ThemePreference, UserResponse } from '@dap-barber/shared-types';

import { apiClient } from '@/lib/api-client';
import { useLogout } from '@/hooks/use-auth';
import { useUIStore } from '@/stores/ui.store';

interface Props {
  user: UserResponse | null;
  theme: ThemePreference;
}

const THEMES: { key: ThemePreference; icon: typeof Sun; label: string }[] = [
  { key: 'DAY', icon: Sun, label: 'Dia' },
  { key: 'SUNSET', icon: Sunset, label: 'Por do sol' },
  { key: 'NIGHT', icon: Moon, label: 'Noite' },
];

export function AdminHeader({ user, theme }: Props) {
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const setTheme = useUIStore((s) => s.setTheme);
  const logout = useLogout();

  const updateTheme = async (next: ThemePreference) => {
    setTheme(next);
    try {
      await apiClient.patch('/users/me/theme', { theme: next });
    } catch {
      /* ignore */
    }
  };

  return (
    <header className="sticky top-0 z-20 h-14 flex items-center justify-between border-b border-[var(--color-admin-border)] bg-[var(--color-admin-surface)]/80 backdrop-blur px-[var(--spacing-md)]">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Alternar sidebar"
          className="p-1.5 rounded-[var(--radius-sm)] text-[var(--color-admin-text-secondary)] hover:bg-[var(--color-admin-surface-hover)]"
        >
          <Menu size={18} />
        </button>
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-admin-text-muted)]">
          {new Date().toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: '2-digit',
            month: 'long',
          })}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="inline-flex rounded-[var(--radius-pill)] border border-[var(--color-admin-border)] p-0.5 bg-[var(--color-admin-surface)]">
          {THEMES.map((t) => {
            const Icon = t.icon;
            const active = theme === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => updateTheme(t.key)}
                aria-label={t.label}
                title={t.label}
                className={
                  'px-2.5 py-1 rounded-[var(--radius-pill)] text-xs transition-colors ' +
                  (active
                    ? 'bg-[var(--color-admin-primary)] text-[var(--color-admin-primary-text)]'
                    : 'text-[var(--color-admin-text-muted)] hover:text-[var(--color-admin-text)]')
                }
              >
                <Icon size={14} />
              </button>
            );
          })}
        </div>
        <div className="text-right">
          <div className="font-mono text-sm font-medium leading-tight">{user?.name ?? '-'}</div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-admin-text-muted)] leading-tight">
            {user?.role ?? '-'}
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={() => logout.mutate()} aria-label="Sair">
          <LogOut size={16} />
        </Button>
      </div>
    </header>
  );
}
