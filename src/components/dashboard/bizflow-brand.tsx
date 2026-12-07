import { cn } from '@/lib/cn';

export interface BizFlowBrandProps {
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Original BizFlow platform brand mark (clean modular grid geometry distinct from tenant hospitality sites).
 */
export function BizFlowBrand({
  subtitle,
  compact = false,
  className,
}: BizFlowBrandProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg
        width="24"
        height="24"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="size-6 shrink-0"
      >
        <rect width="32" height="32" rx="6" className="fill-[var(--text-primary)]" />
        <rect
          x="6.5"
          y="7"
          width="8.5"
          height="8.5"
          rx="2"
          className="fill-[var(--accent-primary)]"
        />
        <rect
          x="17"
          y="7"
          width="8.5"
          height="5.5"
          rx="1.5"
          className="fill-[var(--bg-canvas)] opacity-95"
        />
        <rect
          x="6.5"
          y="17.5"
          width="10"
          height="7.5"
          rx="1.5"
          className="fill-[var(--bg-canvas)] opacity-95"
        />
        <rect
          x="18.5"
          y="14.5"
          width="7"
          height="10.5"
          rx="1.5"
          className="fill-[var(--accent-primary)] opacity-80"
        />
      </svg>
      {!compact ? (
        <span className="flex items-baseline gap-1.5">
          <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            BizFlow
          </span>
          {subtitle ? (
            <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
              {subtitle}
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
