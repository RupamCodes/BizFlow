import { cn } from '@/lib/cn';

export interface BrandMarkProps {
  name: string;
  subtitle?: string;
  showSymbol?: boolean;
  inverted?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Restrained architectural Saffron & Salt wordmark paired with a minimal circular vessel motif.
 */
export function BrandMark({
  name,
  subtitle,
  showSymbol = true,
  inverted = false,
  size = 'md',
  className,
}: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      {showSymbol ? (
        <svg
          width={size === 'sm' ? '22' : '26'}
          height={size === 'sm' ? '22' : '26'}
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className={cn('shrink-0', size === 'sm' ? 'size-5.5' : 'size-6.5')}
        >
          <circle
            cx="14"
            cy="14"
            r="12"
            stroke={inverted ? 'rgba(217, 149, 50, 0.72)' : '#641F2B'}
            strokeWidth="1.15"
          />
          <path
            d="M10.4 11.6C10.4 9.9 12 9 14 9C16 9 17.6 9.9 17.6 11.3C17.6 13.3 10.4 13.5 10.4 15.6C10.4 17.4 12 18.4 14 18.4C16 18.4 17.6 17.5 17.6 15.7"
            stroke={inverted ? '#F8F6F0' : '#141210'}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <circle cx="14" cy="13.75" r="1.25" fill="#D99532" />
        </svg>
      ) : null}

      <span className="flex items-baseline gap-2.5">
        <span
          className={cn(
            'font-[family-name:var(--font-display)] leading-none font-normal tracking-[-0.025em] whitespace-nowrap transition-colors',
            size === 'sm' ? 'text-[1.3rem]' : 'text-[1.45rem] sm:text-[1.6rem]',
            inverted ? 'text-[#F8F6F0]' : 'text-[#141210]'
          )}
        >
          {name}
        </span>
        {subtitle ? (
          <span
            className={cn(
              'hidden border-l pl-2.5 text-xs tracking-wide whitespace-nowrap xl:inline',
              inverted
                ? 'border-[#D8D2C7]/35 text-[#CBC4B8]'
                : 'border-[var(--border-strong)] text-[var(--text-muted)]'
            )}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );
}
