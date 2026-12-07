import * as React from 'react';
import { cn } from '@/lib/cn';

export interface MediaFrameProps {
  aspect?: '4/3' | '3/2' | '3/4' | '4/5' | '16/9';
  caption?: string;
  label?: string;
  children?: React.ReactNode;
  className?: string;
}

const ASPECT_CLASSES: Record<NonNullable<MediaFrameProps['aspect']>, string> = {
  '4/3': 'aspect-[4/3]',
  '3/2': 'aspect-[3/2]',
  '3/4': 'aspect-[3/4]',
  '4/5': 'aspect-[4/5]',
  '16/9': 'aspect-[16/9]',
};

export function MediaFrame({
  aspect = '4/3',
  caption,
  label,
  children,
  className,
}: MediaFrameProps) {
  return (
    <figure className={cn('space-y-2.5', className)}>
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]',
          ASPECT_CLASSES[aspect]
        )}
      >
        {children ?? (
          <div className="flex size-full flex-col items-center justify-center gap-1.5 bg-[linear-gradient(135deg,var(--bg-surface)_0%,var(--bg-muted)_100%)] px-6 text-center">
            <span className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--text-muted)] uppercase">
              Aspect {aspect}
            </span>
            {label ? (
              <span className="font-[family-name:var(--font-display)] text-xl text-[var(--text-secondary)]">
                {label}
              </span>
            ) : null}
          </div>
        )}
      </div>
      {caption ? (
        <figcaption className="text-xs leading-relaxed text-[var(--text-muted)]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
