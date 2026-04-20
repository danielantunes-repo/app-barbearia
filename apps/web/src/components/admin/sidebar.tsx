'use client';

import {
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  Scissors,
  Settings,
  Store,
  Users,
  UserSquare2,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@dap-barber/ui';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  roles?: string[];
}

const NAV: NavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/agenda', label: 'Agenda', icon: CalendarDays },
  { href: '/admin/clientes', label: 'Clientes', icon: Users },
  { href: '/admin/barbeiros', label: 'Barbeiros', icon: UserSquare2, roles: ['OWNER', 'ADMIN'] },
  { href: '/admin/servicos', label: 'Servicos', icon: Scissors, roles: ['OWNER', 'ADMIN'] },
  { href: '/admin/caixa', label: 'Caixa', icon: CreditCard },
  { href: '/admin/relatorios', label: 'Relatorios', icon: Store, roles: ['OWNER', 'ADMIN'] },
  { href: '/admin/configuracoes', label: 'Configuracoes', icon: Settings, roles: ['OWNER', 'ADMIN'] },
];

interface Props {
  open: boolean;
  userRole: string;
}

export function AdminSidebar({ open, userRole }: Props) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        'flex-shrink-0 border-r border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] transition-all duration-200',
        open ? 'w-64' : 'w-0 overflow-hidden',
      )}
    >
      <div className="h-full flex flex-col">
        <div className="h-14 flex items-center px-5 border-b border-[var(--color-admin-border)]">
          <Link href="/admin" className="font-mono text-sm font-semibold tracking-wider uppercase">
            DAP.BARBER
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV.filter((item) => !item.roles || item.roles.includes(userRole)).map((item) => {
            const Icon = item.icon;
            const isActive = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-[var(--radius-md)] text-sm transition-colors',
                  isActive
                    ? 'bg-[var(--color-admin-primary)] text-[var(--color-admin-primary-text)]'
                    : 'text-[var(--color-admin-text-secondary)] hover:bg-[var(--color-admin-surface-hover)] hover:text-[var(--color-admin-text)]',
                )}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--color-admin-border)]">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">
            v1.0 &middot; DAP
          </p>
        </div>
      </div>
    </aside>
  );
}
