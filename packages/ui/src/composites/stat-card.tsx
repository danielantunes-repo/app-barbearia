import type { LucideIcon } from 'lucide-react';

import { cn } from '../lib/cn';

export interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon?: LucideIcon;
  accent?: 'accent' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

const accentBorder = {
  accent: 'border-l-4 border-l-[var(--color-admin-accent)]',
  success: 'border-l-4 border-l-[var(--color-admin-success)]',
  warning: 'border-l-4 border-l-[var(--color-admin-warning)]',
  danger: 'border-l-4 border-l-[var(--color-admin-danger)]',
  info: 'border-l-4 border-l-[var(--color-admin-info)]',
};

const trendColor = {
  up: 'text-[var(--color-admin-success)]',
  down: 'text-[var(--color-admin-danger)]',
  neutral: 'text-[var(--color-admin-text-muted)]',
};

export function StatCard({ label, value, hint, trend, trendValue, icon: Icon, accent, className }: StatCardProps) {
  return (
    <div
      className={cn(
        'rounded-[var(--radius-lg)] border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] p-[var(--spacing-sm)] shadow-[var(--shadow-sm)]',
        accent && accentBorder[accent],
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--color-admin-text-muted)]">
            {label}
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[var(--color-admin-text)]">
            {value}
          </p>
          {hint ? (
            <p className="mt-1 text-xs text-[var(--color-admin-text-secondary)]">{hint}</p>
          ) : null}
        </div>
        {Icon ? (
          <div className="rounded-[var(--radius-md)] bg-[var(--color-admin-surface-muted)] p-2 text-[var(--color-admin-text-secondary)]">
            <Icon size={18} />
          </div>
        ) : null}
      </div>
      {trend && trendValue ? (
        <div
          className={cn(
            'mt-3 inline-flex items-center gap-1 font-mono text-xs font-medium',
            trendColor[trend],
          )}
        >
          <span>{trend === 'up' ? '+' : trend === 'down' ? '-' : ''}{trendValue}</span>
        </div>
      ) : null}
    </div>
  );
}
