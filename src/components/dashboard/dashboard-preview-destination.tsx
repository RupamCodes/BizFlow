import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { DashboardPageHeader } from '@/components/dashboard/dashboard-shell';
import { Alert } from '@/components/ui/alert';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MetricDisplay } from '@/components/ui/metric';
import { Surface } from '@/components/ui/surface';
import type { DashboardPreviewPageData } from '@/modules/dashboard/types';

export interface DashboardPreviewDestinationProps {
  preview: DashboardPreviewPageData;
}

export function DashboardPreviewDestination({
  preview,
}: DashboardPreviewDestinationProps) {
  return (
    <div
      className={`dashboard-preview dashboard-preview-${preview.sectionKey} space-y-7`}
    >
      <DashboardPageHeader
        as="h1"
        title={preview.title}
        description={preview.description}
        actions={
          <>
            <StatusBadge variant="neutral">{preview.plannedPhase} Preview</StatusBadge>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard">
                <ArrowLeft aria-hidden="true" />
                <span>Back to Overview</span>
              </Link>
            </Button>
            {preview.publicAction ? (
              <Button asChild variant="primary" size="sm">
                <Link
                  href={preview.publicAction.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink aria-hidden="true" />
                  <span>{preview.publicAction.label}</span>
                </Link>
              </Button>
            ) : null}
          </>
        }
      />

      <Alert variant="info" title={`Upcoming Module — ${preview.plannedPhase}`}>
        {preview.statusNote} No live mutations or persistent edits are enabled here in
        Phase 04A.
      </Alert>

      <section aria-label="Current baseline metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {preview.currentStats.map((stat) => (
            <MetricDisplay
              key={stat.label}
              label={stat.label}
              value={stat.value}
              caption={stat.note}
            />
          ))}
        </div>
      </section>

      <Surface padding="lg" className="space-y-4">
        <div className="space-y-1">
          <p className="font-[family-name:var(--font-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
            Planned Capabilities · {preview.plannedPhase}
          </p>
          <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
            Workspace Scope for {preview.workspace.businessName}
          </h2>
        </div>

        <ul className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
          {preview.plannedCapabilities.map((item) => (
            <li
              key={item}
              className="py-3 text-sm leading-relaxed text-[var(--text-secondary)]"
            >
              {item}
            </li>
          ))}
        </ul>
      </Surface>
    </div>
  );
}
