import { forwardRef, type TextareaHTMLAttributes } from 'react';

import { cn } from '../lib/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'flex min-h-[80px] w-full rounded-[var(--radius-md)] border bg-[var(--color-admin-surface)] px-3 py-2 text-sm text-[var(--color-admin-text)] placeholder:text-[var(--color-admin-text-muted)] transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-[var(--color-admin-primary)]',
        'disabled:cursor-not-allowed disabled:opacity-50 resize-y',
        error
          ? 'border-[var(--color-admin-danger)] focus:ring-[var(--color-admin-danger)]'
          : 'border-[var(--color-admin-border)]',
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = 'Textarea';
