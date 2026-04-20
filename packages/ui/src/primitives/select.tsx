import { ChevronDown } from 'lucide-react';
import { forwardRef, type SelectHTMLAttributes } from 'react';

import { cn } from '../lib/cn';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, children, ...props }, ref) => (
    <div className="relative">
      <select
        ref={ref}
        className={cn(
          'flex h-10 w-full appearance-none rounded-[var(--radius-md)] border bg-[var(--color-admin-surface)] pl-3 pr-9 py-2 text-sm text-[var(--color-admin-text)] transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-[var(--color-admin-primary)]',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error
            ? 'border-[var(--color-admin-danger)] focus:ring-[var(--color-admin-danger)]'
            : 'border-[var(--color-admin-border)]',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--color-admin-text-muted)]"
      />
    </div>
  ),
);
Select.displayName = 'Select';
