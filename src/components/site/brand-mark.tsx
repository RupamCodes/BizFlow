import { cn } from '@/lib/cn';

export interface BrandMarkProps {
  name: string;
  subtitle?: string;
  showSymbol?: boolean;
  inverted?: boolean;
  className?: string;
}

export function BrandMark({
  name,
  subtitle,
  showSymbol = true,
  inverted = false,
  className,
}: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-3 select-none', className)}>
      {showSymbol ? (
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
            rx="2"
            stroke={inverted ? 'rgba(247,243,235,0.28)' : 'var(--border-strong)'}
            strokeWidth="1.2"
            fill={inverted ? 'rgba(255,255,255,0.04)' : 'var(--bg-elevated)'}
          />
          <path
            d="M9 23.5V15C9 11.134 12.134 8 16 8C19.866 8 23 11.134 23 15V23.5"
            stroke={inverted ? '#F7F3EB' : 'var(--text-primary)'}
            strokeWidth="1.5"
          />
          <path
            d="M16 11.5V23.5"
            stroke={inverted ? '#E87A54' : 'var(--accent-primary)'}
            strokeWidth="1.5"
          />
          <circle
            cx="16"
            cy="14.5"
            r="1.6"
            fill={inverted ? '#E87A54' : 'var(--accent-primary)'}
          />
        </svg>
      ) : null}
      <span className="flex items-baseline gap-2.5">
        <span
          className={cn(
            'font-[family-name:var(--font-display)] text-[1.65rem] leading-none font-medium tracking-[-0.015em] whitespace-nowrap',
            inverted ? 'text-[#F7F3EB]' : 'text-[var(--text-primary)]'
          )}
        >
          {name}
        </span>
        {subtitle ? (
          <span
            className={cn(
              'hidden font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] whitespace-nowrap uppercase lg:inline',
              inverted ? 'text-[#BFC7BD]' : 'text-[var(--text-muted)]'
            )}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );
}
