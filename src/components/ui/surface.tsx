import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const surfaceVariants = cva(
  'rounded-[var(--radius-lg)] border border-[var(--border-subtle)]',
  {
    variants: {
      variant: {
        default: 'bg-[var(--bg-surface)]',
        elevated: 'bg-[var(--bg-elevated)] shadow-[var(--shadow-sm)]',
        muted: 'bg-[var(--bg-muted)]',
      },
      padding: {
        none: 'p-0',
        sm: 'p-4',
        md: 'p-6',
        lg: 'p-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      padding: 'md',
    },
  }
);

export interface SurfaceProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof surfaceVariants> {}

export function Surface({ className, variant, padding, ...props }: SurfaceProps) {
  return (
    <div className={cn(surfaceVariants({ variant, padding }), className)} {...props} />
  );
}
