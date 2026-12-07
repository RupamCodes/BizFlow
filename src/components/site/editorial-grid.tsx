import * as React from 'react';
import { cn } from '@/lib/cn';

export interface EditorialGridProps extends React.HTMLAttributes<HTMLDivElement> {
  columns?: 'asymmetric' | 'two' | 'three';
}

const GRID_CLASSES: Record<NonNullable<EditorialGridProps['columns']>, string> = {
  asymmetric: 'grid-cols-1 lg:grid-cols-12',
  two: 'grid-cols-1 md:grid-cols-2',
  three: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
};

export function EditorialGrid({
  columns = 'asymmetric',
  className,
  children,
  ...props
}: EditorialGridProps) {
  return (
    <div
      className={cn('grid gap-8 lg:gap-12', GRID_CLASSES[columns], className)}
      {...props}
    >
      {children}
    </div>
  );
}

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  withRule?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  withRule = true,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'space-y-3',
        align === 'center' && 'mx-auto max-w-2xl text-center',
        withRule && 'border-b border-[var(--border-hairline)] pb-6',
        className
      )}
    >
      {eyebrow ? (
        <p className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--accent-primary)] uppercase">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="font-[family-name:var(--font-display)] text-3xl leading-[1.1] tracking-[var(--tracking-tight)] text-[var(--text-primary)] sm:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}
