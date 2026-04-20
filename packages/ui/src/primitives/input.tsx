import { forwardRef, type InputHTMLAttributes } from 'react';

import { cn } from '../lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, type = 'text', ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex h-10 w-full rounded-[var(--radius-md)] border bg-[var(--color-admin-surface)] px-3 py-2 text-sm text-[var(--color-admin-text)] placeholder:text-[var(--color-admin-text-muted)] transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-[var(--color-admin-primary)] focus:ring-offset-0',
        'disabled:cursor-not-allowed disabled:opacity-50',
        error
          ? 'border-[var(--color-admin-danger)] focus:ring-[var(--color-admin-danger)]'
          : 'border-[var(--color-admin-border)]',
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = 'Input';
