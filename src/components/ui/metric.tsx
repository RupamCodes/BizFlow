import { cn } from '@/lib/cn';

export interface MetricDisplayProps {
  label: string;
  value: string | number;
  caption?: string;
  className?: string;
}

export function MetricDisplay({ label, value, caption, className }: MetricDisplayProps) {
  return (
    <div
      className={cn(
        'rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4',
        className
      )}
    >
      <p className="text-xs font-medium tracking-wide text-[var(--text-muted)] uppercase">
        {label}
      </p>
      <p className="mt-1.5 font-[family-name:var(--font-mono)] text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
        {value}
      </p>
      {caption ? (
        <p className="mt-1 text-xs text-[var(--text-secondary)]">{caption}</p>
      ) : null}
    </div>
  );
}
