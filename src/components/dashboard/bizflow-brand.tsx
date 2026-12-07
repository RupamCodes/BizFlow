import { cn } from '@/lib/cn';

export interface BizFlowBrandProps {
  subtitle?: string;
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}

/**
 * Custom geometric BizFlow architectural portal mark and Bricolage Grotesque wordmark.
 */
export function BizFlowBrand({
  subtitle,
  compact = false,
  inverted = false,
  className,
}: BizFlowBrandProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="size-7 shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="4"
          className={
            inverted
              ? 'fill-[#F7F4EE]/10 stroke-[#F7F4EE]/25'
              : 'fill-[var(--text-primary)] stroke-[var(--text-primary)]'
          }
          strokeWidth="1.2"
        />
        {/* Architectural L-frame + live copper anchor */}
        <path
          d="M8.5 23.5V8.5H17.5"
          stroke={inverted ? '#F7F4EE' : '#F4F1EA'}
          strokeWidth="2.2"
          strokeLinecap="square"
        />
        <path
          d="M14.5 14.5H23.5V23.5H14.5V14.5Z"
          className={inverted ? 'stroke-[#72C496]' : 'stroke-[#72C496]'}
          strokeWidth="2"
        />
        <rect x="19.5" y="7" width="5" height="5" rx="1" className="fill-[#C84B28]" />
      </svg>
      {!compact ? (
        <span className="flex items-baseline gap-2">
          <span
            className={cn(
              'font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.04em]',
              inverted ? 'text-[#F7F4EE]' : 'text-[var(--text-primary)]'
            )}
          >
            bizflow
          </span>
          {subtitle ? (
            <span
              className={cn(
                'hidden whitespace-nowrap font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] uppercase sm:inline',
                inverted ? 'text-[#F7F4EE]/70' : 'text-[var(--text-muted)]'
              )}
            >
              {subtitle}
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
