import * as React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Alert } from '@/components/ui/alert';

export interface FormValidationErrorItem {
  fieldId: string;
  label: string;
  message: string;
}

export const FormErrorSummary = React.forwardRef<
  HTMLDivElement,
  {
    items: readonly FormValidationErrorItem[];
    heading?: string;
  }
>(({ items, heading = 'Please review the highlighted fields' }, ref) => {
  if (items.length === 0) {
    return null;
  }

  return (
    <div ref={ref} tabIndex={-1} className="focus:outline-none">
      <Alert variant="destructive" title={heading}>
        <ul className="mt-1 list-disc space-y-1 pl-4">
          {items.map((item) => (
            <li key={`${item.fieldId}-${item.message}`}>
              <a
                href={`#${item.fieldId}`}
                onClick={(event) => {
                  const target = document.getElementById(item.fieldId);
                  if (target) {
                    event.preventDefault();
                    target.focus();
                  }
                }}
                className="font-medium underline underline-offset-4 hover:opacity-85"
              >
                {item.label}:
              </a>{' '}
              <span>{item.message}</span>
            </li>
          ))}
        </ul>
      </Alert>
    </div>
  );
});
FormErrorSummary.displayName = 'FormErrorSummary';

export function DemoSubmissionDisclosure({ kind }: { kind: 'reservation' | 'enquiry' }) {
  return (
    <div className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
      <ShieldCheck
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-[var(--accent-secondary)]"
      />
      <p>
        <strong className="font-medium text-[var(--text-primary)]">
          Interactive Demonstration Only:
        </strong>{' '}
        {kind === 'reservation'
          ? 'This workflow validates booking rules locally without holding a real table, calling restaurant staff, or sending SMS/emails.'
          : 'This enquiry form validates fields locally without sending emails, messages, or writing to a database.'}{' '}
        Please use fictional details (for example{' '}
        <span className="font-medium text-[var(--text-primary)] tabular-nums">
          +91 80 0000 0000
        </span>{' '}
        or{' '}
        <span className="font-medium text-[var(--text-primary)]">guest@example.com</span>
        ); nothing entered here is stored.
      </p>
    </div>
  );
}

export function DemoSummaryRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className="shrink-0 text-xs font-medium tracking-wide text-[var(--text-muted)] uppercase sm:whitespace-nowrap">
        {label}
      </dt>
      <dd
        className={`min-w-0 break-words text-sm font-medium text-[var(--text-primary)] sm:text-right ${mono ? 'font-mono tabular-nums' : 'tabular-nums'}`}
      >
        {value}
      </dd>
    </div>
  );
}
