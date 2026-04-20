import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type ButtonHTMLAttributes } from 'react';

import { cn } from '../lib/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-admin-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-admin-bg)] disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap',
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--color-admin-primary)] text-[var(--color-admin-primary-text)] hover:bg-[var(--color-admin-primary-hover)]',
        secondary:
          'bg-[var(--color-admin-surface)] text-[var(--color-admin-text)] border border-[var(--color-admin-border)] hover:bg-[var(--color-admin-surface-hover)]',
        ghost:
          'text-[var(--color-admin-text)] hover:bg-[var(--color-admin-surface-hover)]',
        outline:
          'border border-[var(--color-admin-border-strong)] text-[var(--color-admin-text)] hover:bg-[var(--color-admin-surface-hover)]',
        danger:
          'bg-[var(--color-admin-danger)] text-white hover:opacity-90',
        accent:
          'bg-[var(--color-admin-accent)] text-white hover:opacity-90',
      },
      size: {
        xs: 'h-7 px-2 text-xs rounded-[var(--radius-sm)]',
        sm: 'h-8 px-3 text-sm rounded-[var(--radius-sm)]',
        md: 'h-9 px-4 text-sm rounded-[var(--radius-md)]',
        lg: 'h-11 px-5 text-base rounded-[var(--radius-md)]',
        icon: 'h-9 w-9 rounded-[var(--radius-md)]',
      },
      fullWidth: {
        true: 'w-full',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, fullWidth, loading, disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : null}
      {children}
    </button>
  ),
);
Button.displayName = 'Button';
