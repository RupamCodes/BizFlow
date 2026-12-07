export default function DashboardPage() {
  return (
    <main
      data-theme="dashboard"
      className="flex min-h-dvh flex-col items-center justify-center px-6 py-16"
    >
      <div className="w-full max-w-lg rounded-[var(--radius-lg)] border bg-[var(--bg-surface)] p-8">
        <p className="font-[family-name:var(--font-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
          Interface 3 Placeholder — Dashboard Scope
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          BizFlow Workspace
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          Development placeholder for{' '}
          <code className="font-[family-name:var(--font-mono)] text-[var(--accent-primary)]">
            /dashboard
          </code>
          . Authentication guards and operational workspace UI will be implemented in
          Phases 04 and 05.
        </p>
      </div>
    </main>
  );
}
