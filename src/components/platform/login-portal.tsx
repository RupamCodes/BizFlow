'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, LockKeyhole, ShieldAlert } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { BizFlowBrand } from '@/components/dashboard/bizflow-brand';
import { getDefaultTenantSlug } from '@/core/tenant/resolve-tenant';

export function LoginPortal() {
  const reduced = useReducedMotion();
  const defaultSlug = getDefaultTenantSlug();
  const [emailPreview, setEmailPreview] = React.useState('');
  const [noticeOpen, setNoticeOpen] = React.useState(false);

  const handlePreviewSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNoticeOpen(true);
  };

  return (
    <main className="grid min-h-dvh lg:grid-cols-12">
      {/* Left Architectural Dark Stage */}
      <section className="relative flex flex-col justify-between overflow-hidden bg-[#141916] px-6 py-8 text-[#F4F1EA] sm:px-10 sm:py-12 lg:col-span-6">
        {/* Precision Geometric Orbit Artwork */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -bottom-24 size-[360px] opacity-30 sm:bottom-6 sm:size-[500px] sm:opacity-35"
        >
          <div
            className={
              reduced
                ? 'relative size-full rounded-full border border-[#EC7E5A]/45'
                : 'animate-orbit-slow relative size-full rounded-full border border-[#EC7E5A]/45'
            }
          >
            <div className="absolute inset-12 rounded-full border border-[#72C496]/35" />
            <div className="absolute inset-24 rounded-full border border-[#F4F1EA]/25" />
            <div className="absolute top-0 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EC7E5A]" />
            <div className="absolute bottom-12 left-12 size-2 rounded-full bg-[#72C496]" />
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link href="/" aria-label="BizFlow home">
            <BizFlowBrand inverted subtitle="Atelier OS" />
          </Link>
          <span className="rounded-[var(--radius-sm)] border border-white/15 bg-white/6 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[#8ED5AD] uppercase">
            Preview Build
          </span>
        </div>

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 my-12 space-y-6 lg:my-0"
        >
          <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.14em] text-[#EC7E5A] uppercase">
            01 · Workspace Access
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-5xl leading-[0.94] font-bold tracking-[-0.04em] sm:text-6xl">
            Your place.
            <br />
            <span className="font-[family-name:var(--font-serif-accent)] font-normal italic text-[#8ED5AD]">
              Your pace.
            </span>
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-[#F4F1EA]/75 sm:text-base">
            A calm command centre for Saffron &amp; Salt’s digital menu, category service
            lanes, table QR signage, and hospitality workflows.
          </p>
        </motion.div>

        <dl className="relative z-10 grid grid-cols-3 gap-4 border-t border-white/12 pt-6 font-[family-name:var(--font-mono)] text-[11px]">
          <div>
            <dt className="text-[#F4F1EA]/50 uppercase">Catalog</dt>
            <dd className="mt-1 text-[#F4F1EA]">28 Dishes</dd>
          </div>
          <div>
            <dt className="text-[#F4F1EA]/50 uppercase">Auth State</dt>
            <dd className="mt-1 text-[#EC7E5A]">Phase 05</dd>
          </div>
          <div>
            <dt className="text-[#F4F1EA]/50 uppercase">Mode</dt>
            <dd className="mt-1 text-[#8ED5AD]">Demo Scope</dd>
          </div>
        </dl>
      </section>

      {/* Right Warm Ivory Access Panel */}
      <section className="flex flex-col justify-between bg-[var(--bg-canvas)] px-6 py-8 sm:px-12 sm:py-12 lg:col-span-6 lg:px-16">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to BizFlow</span>
          </Link>
          <Link
            href={`/s/${defaultSlug}`}
            className="text-xs font-medium text-[var(--accent-primary)] underline underline-offset-4 hover:text-[var(--accent-secondary)]"
          >
            View Restaurant Site
          </Link>
        </div>

        <div className="mx-auto my-12 w-full max-w-md space-y-6">
          <div className="space-y-2">
            <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
              Demonstration Access Portal
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-[var(--text-primary)]">
              Welcome inside.
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Live authentication with Supabase SSR &amp; RBAC is scheduled for Phase 05.
              Credentials are not verified or collected in this demonstration build.
            </p>
          </div>

          <form
            onSubmit={handlePreviewSubmit}
            noValidate
            className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-xs)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[11px] font-medium text-[var(--text-muted)] uppercase">
                <LockKeyhole
                  className="size-3.5 text-[var(--accent-secondary)]"
                  aria-hidden="true"
                />
                <span>Sign-in Preview (Inactive)</span>
              </span>
              <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                NO AUTH ACTIVE
              </span>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="access-email"
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                Workspace Email
              </label>
              <input
                id="access-email"
                type="email"
                value={emailPreview}
                onChange={(e) => {
                  setEmailPreview(e.target.value);
                  if (noticeOpen) setNoticeOpen(false);
                }}
                placeholder="owner@saffron-and-salt.example"
                className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="access-password"
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                Passphrase
              </label>
              <input
                id="access-password"
                type="password"
                disabled
                placeholder="Authentication unavailable in preview"
                className="h-10 w-full cursor-not-allowed rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 text-sm text-[var(--text-disabled)]"
              />
            </div>

            {noticeOpen ? (
              <div
                role="status"
                aria-live="polite"
                className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] p-3 text-xs leading-relaxed text-[var(--status-warning-fg)]"
              >
                <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  Account sign-in is intentionally inactive until Phase 05 backend wiring.
                  Use the direct demonstration button below to enter `/dashboard`.
                </span>
              </div>
            ) : null}

            <button
              type="submit"
              className="h-10 w-full cursor-pointer rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-muted)] text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            >
              Sign in unavailable in preview
            </button>
          </form>

          <div className="space-y-3">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[48px] w-full items-center justify-between rounded-[var(--radius-md)] bg-[var(--accent-primary)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-primary-hover)]"
            >
              <span>Enter Saffron &amp; Salt Workspace</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <p className="text-center font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
              Unauthenticated demonstration · session edits clear on reload
            </p>
          </div>
        </div>

        <p className="text-xs text-[var(--text-muted)]">
          BizFlow · Modular hospitality operations &amp; website architecture.
        </p>
      </section>
    </main>
  );
}
