import * as React from 'react';
import { cn } from '@/lib/cn';

export interface EditorialContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: 'default' | 'reading' | 'wide';
}

const WIDTH_CLASSES: Record<NonNullable<EditorialContainerProps['width']>, string> = {
  default: 'max-w-[var(--container-editorial)]',
  reading: 'max-w-[var(--container-reading)]',
  wide: 'max-w-[85rem]',
};

export function EditorialContainer({
  width = 'default',
  className,
  children,
  ...props
}: EditorialContainerProps) {
  return (
    <div
      className={cn('mx-auto w-full px-5 sm:px-8', WIDTH_CLASSES[width], className)}
      {...props}
    >
      {children}
    </div>
  );
}

export interface EditorialSectionProps extends React.HTMLAttributes<HTMLElement> {
  spacing?: 'sm' | 'md' | 'lg';
  surface?: 'canvas' | 'stone';
}

const SPACING_CLASSES: Record<NonNullable<EditorialSectionProps['spacing']>, string> = {
  sm: 'py-10 sm:py-12',
  md: 'py-14 sm:py-18',
  lg: 'py-18 sm:py-24',
};

export function EditorialSection({
  spacing = 'md',
  surface = 'canvas',
  className,
  children,
  ...props
}: EditorialSectionProps) {
  return (
    <section
      className={cn(
        SPACING_CLASSES[spacing],
        surface === 'stone' ? 'bg-[var(--bg-surface)]' : 'bg-[var(--bg-canvas)]',
        className
      )}
      {...props}
    >
      {children}
    </section>
  );
}
