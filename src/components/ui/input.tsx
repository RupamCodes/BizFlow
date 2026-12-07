import * as React from 'react';
import { cn } from '@/lib/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', hasError = false, ...props }, ref) => {
    const invalid = hasError || props['aria-invalid'] === true;

    return (
      <input
        ref={ref}
        type={type}
        aria-invalid={invalid || undefined}
        className={cn(
          'flex h-[var(--control-md)] w-full rounded-[var(--radius-md)] border bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]',
          'placeholder:text-[var(--text-muted)]',
          'transition-[border-color,box-shadow,background-color] duration-[var(--duration-fast)] ease-[var(--ease-standard)]',
          'hover:border-[var(--border-strong)]',
          'focus-visible:border-[var(--accent-primary)] focus-visible:outline-[var(--focus-ring-width)] focus-visible:outline-[var(--focus-ring-color)]',
          'disabled:cursor-not-allowed disabled:bg-[var(--bg-muted)] disabled:text-[var(--text-disabled)]',
          invalid
            ? 'border-[var(--status-destructive-fg)] focus-visible:border-[var(--status-destructive-fg)]'
            : 'border-[var(--border-subtle)]',
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';
