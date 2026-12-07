import * as React from 'react';
import { cn } from '@/lib/cn';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError = false, rows = 4, ...props }, ref) => {
    const invalid = hasError || props['aria-invalid'] === true;

    return (
      <textarea
        ref={ref}
        rows={rows}
        aria-invalid={invalid || undefined}
        className={cn(
          'flex min-h-[5.5rem] w-full rounded-[var(--radius-md)] border bg-[var(--bg-surface)] px-3 py-2.5 text-sm leading-relaxed text-[var(--text-primary)]',
          'placeholder:text-[var(--text-muted)]',
          'transition-[border-color,box-shadow,background-color] duration-[var(--duration-fast)] ease-[var(--ease-standard)]',
          'hover:border-[var(--border-strong)]',
          'focus-visible:border-[var(--accent-primary)]',
          'disabled:cursor-not-allowed disabled:bg-[var(--bg-muted)] disabled:text-[var(--text-disabled)]',
          invalid
            ? 'border-[var(--status-destructive-fg)]'
            : 'border-[var(--border-subtle)]',
          className
        )}
        {...props}
      />
    );
  }
);

Textarea.displayName = 'Textarea';
