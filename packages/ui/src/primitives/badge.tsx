import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';

import { cn } from '../lib/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-[var(--radius-pill)] px-2 py-0.5 text-[11px] font-mono font-medium tracking-wide uppercase',
  {
    variants: {
      variant: {
        neutral:
          'bg-[var(--color-admin-surface-muted)] text-[var(--color-admin-text-secondary)] border border-[var(--color-admin-border)]',
        success:
          'bg-[var(--color-admin-success-soft)] text-[var(--color-admin-success)] border border-[var(--color-admin-success)]/30',
        warning:
          'bg-[var(--color-admin-warning-soft)] text-[var(--color-admin-warning)] border border-[var(--color-admin-warning)]/30',
        danger:
          'bg-[var(--color-admin-danger-soft)] text-[var(--color-admin-danger)] border border-[var(--color-admin-danger)]/30',
        info:
          'bg-[var(--color-admin-info-soft)] text-[var(--color-admin-info)] border border-[var(--color-admin-info)]/30',
        accent:
          'bg-[var(--color-admin-accent-soft)] text-[var(--color-admin-accent-text)] border border-[var(--color-admin-accent)]/30',
      },
    },
    defaultVariants: { variant: 'neutral' },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
