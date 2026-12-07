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
 * Custom Saffron & Salt octagonal/diamond typographic seal + Bodoni Moda wordmark.
 * Zero generic cutlery icons; designed strictly with geometric typography lines.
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
    <span className={cn('inline-flex items-center gap-3 select-none', className)}>
      {showSymbol ? (
        <svg
          width={size === 'sm' ? '28' : '34'}
          height={size === 'sm' ? '28' : '34'}
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className={cn('shrink-0', size === 'sm' ? 'size-7' : 'size-8.5')}
        >
          <rect
            x="1"
            y="1"
            width="34"
            height="34"
            rx="1"
            fill={inverted ? '#481923' : '#190F12'}
            stroke={inverted ? 'rgba(195,162,114,0.55)' : '#C3A272'}
            strokeWidth="1"
          />
          <path
            d="M18 6.5L28.5 18L18 29.5L7.5 18L18 6.5Z"
            stroke="#C3A272"
            strokeWidth="1.15"
            strokeOpacity="0.88"
          />
          {/* Interlocked architectural S-curve + saffron filament dot */}
          <path
            d="M13.5 14.75C13.5 12.6 15.6 11.75 18 11.75C20.4 11.75 22.5 12.6 22.5 14.5C22.5 16.9 13.5 17.1 13.5 19.6C13.5 21.6 15.6 22.75 18 22.75C20.4 22.75 22.5 21.8 22.5 19.7"
            stroke="#F3E9D8"
            strokeWidth="1.45"
            strokeLinecap="square"
          />
          <circle cx="18" cy="17.25" r="1.5" fill="#A34537" />
        </svg>
      ) : null}

      <span className="flex items-baseline gap-2.5">
        <span
          className={cn(
            'font-[family-name:var(--font-display)] leading-none font-medium tracking-[-0.02em] whitespace-nowrap',
            size === 'sm' ? 'text-[1.25rem]' : 'text-[1.45rem] sm:text-[1.6rem]',
            inverted ? 'text-[#F3E9D8]' : 'text-[#190F12]'
          )}
        >
          {name}
        </span>
        {subtitle ? (
          <span
            className={cn(
              'hidden border-l pl-2.5 font-[family-name:var(--font-mono)] text-[9.5px] tracking-[0.16em] whitespace-nowrap uppercase xl:inline',
              inverted
                ? 'border-[#C3A272]/40 text-[#D5C4B1]'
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
