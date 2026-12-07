import { cn } from '@/lib/cn';

export interface BrandMarkProps {
  name: string;
  subtitle?: string;
  showSymbol?: boolean;
  className?: string;
}

export function BrandMark({
  name,
  subtitle,
  showSymbol = true,
  className,
}: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      {showSymbol ? (
        <svg
          width="24"
          height="24"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="size-6 shrink-0"
        >
          <rect
            x="1"
            y="1"
            width="30"
            height="30"
            rx="3"
            stroke="var(--border-strong)"
            strokeWidth="1.25"
            fill="var(--bg-surface)"
          />
          <path
            d="M9.5 23.5V15.5C9.5 11.91 12.41 9 16 9C19.59 9 22.5 11.91 22.5 15.5V23.5"
            stroke="var(--text-primary)"
            strokeWidth="1.6"
          />
          <path d="M16 12V23.5" stroke="var(--accent-primary)" strokeWidth="1.6" />
          <circle cx="16" cy="14.5" r="1.4" fill="var(--accent-primary)" />
        </svg>
      ) : null}
      <span className="flex items-baseline gap-2.5">
        <span className="font-[family-name:var(--font-display)] text-2xl leading-none tracking-tight whitespace-nowrap text-[var(--text-primary)]">
          {name}
        </span>
        {subtitle ? (
          <span className="hidden text-[11px] font-medium tracking-[var(--tracking-wider)] whitespace-nowrap text-[var(--text-muted)] uppercase lg:inline">
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );
}
