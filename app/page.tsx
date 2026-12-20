// Temporary page to check fonts and colour tokens. The real landing page is Chapter 8.
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-content flex-col justify-center gap-6 px-4 sm:px-6">
      <div aria-hidden className="bg-brand-gradient h-2 w-24 rounded-full" />
      <h1 className="text-[40px] leading-[44px] font-bold tracking-[-0.02em] md:text-[56px] md:leading-[60px]">
        RoleCraft
      </h1>
      <p className="max-w-xl text-ink-muted">
        Setup check: Manrope font, canvas background and design tokens are working.
      </p>
      <div className="flex flex-wrap gap-3 text-sm font-medium">
        <span className="rounded-full border-[1.5px] border-emerald bg-surface px-3 py-1 text-success">
          success
        </span>
        <span className="rounded-full bg-surface px-3 py-1 text-link">link</span>
        <span className="rounded-full bg-surface px-3 py-1 text-danger">danger</span>
        <span className="rounded-full bg-surface px-3 py-1 text-warning">warning</span>
      </div>
    </main>
  );
}
