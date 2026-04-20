import { forwardRef, type LabelHTMLAttributes } from 'react';

import { cn } from '../lib/cn';

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, required, children, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        'text-xs font-medium text-[var(--color-admin-text-secondary)] uppercase tracking-wider',
        className,
      )}
      {...props}
    >
      {children}
      {required ? <span className="text-[var(--color-admin-danger)] ml-0.5">*</span> : null}
    </label>
  ),
);
Label.displayName = 'Label';
