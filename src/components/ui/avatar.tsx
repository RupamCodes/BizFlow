'use client';

import * as React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { cn } from '@/lib/cn';

export interface AvatarProps {
  src?: string;
  alt: string;
  fallback: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'size-7 text-xs',
  md: 'size-9 text-xs',
  lg: 'size-11 text-sm',
};

export function Avatar({ src, alt, fallback, size = 'md', className }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      className={cn(
        'relative inline-flex shrink-0 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-muted)] select-none',
        SIZE_CLASSES[size],
        className
      )}
    >
      {src ? (
        <>
          <AvatarPrimitive.Image
            src={src}
            alt={alt}
            className="aspect-square size-full object-cover"
          />
          <AvatarPrimitive.Fallback
            delayMs={300}
            className="flex size-full items-center justify-center font-[family-name:var(--font-mono)] font-medium text-[var(--text-secondary)] uppercase"
          >
            {fallback}
          </AvatarPrimitive.Fallback>
        </>
      ) : (
        <span
          aria-label={alt}
          className="flex size-full items-center justify-center font-[family-name:var(--font-mono)] font-medium text-[var(--text-secondary)] uppercase"
        >
          {fallback}
        </span>
      )}
    </AvatarPrimitive.Root>
  );
}
