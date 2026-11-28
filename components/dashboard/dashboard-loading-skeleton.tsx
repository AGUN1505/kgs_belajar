/**
 * Skeleton pemuatan stabil untuk Dashboard Pemain (dipakai di `loading.tsx` dan simulasi loading state).
 */
export function DashboardLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Memuat dashboard pemain..."
      className="space-y-8"
    >
      <span className="sr-only">Memuat dashboard pemain...</span>

      {/* Banner Hero & Kartu Profil */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border-2 border-border-strong bg-surface p-6 lg:col-span-7">
          <div className="h-5 w-36 animate-pulse rounded-full bg-surface-elevated" />
          <div className="mt-4 h-8 w-3/4 animate-pulse rounded-lg bg-surface-elevated" />
          <div className="mt-3 h-4 w-full animate-pulse rounded bg-surface-elevated" />
          <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-surface-elevated" />
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="h-11 w-52 animate-pulse rounded-xl bg-surface-elevated" />
            <div className="h-11 w-36 animate-pulse rounded-xl bg-surface-elevated" />
          </div>
        </div>

        <div className="rounded-2xl border border-border-strong bg-surface-elevated p-6 lg:col-span-5">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 animate-pulse rounded-2xl bg-surface" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-40 animate-pulse rounded bg-surface" />
              <div className="h-4 w-28 animate-pulse rounded bg-surface" />
            </div>
          </div>
          <div className="mt-6 h-3 w-full animate-pulse rounded-full bg-surface" />
          <div className="mt-6 grid grid-cols-3 gap-2.5">
            <div className="h-16 animate-pulse rounded-xl bg-surface" />
            <div className="h-16 animate-pulse rounded-xl bg-surface" />
            <div className="h-16 animate-pulse rounded-xl bg-surface" />
          </div>
        </div>
      </div>

      {/* Progres Dunia & Quest/Achievement */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="h-6 w-48 animate-pulse rounded bg-surface-elevated" />
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4"
              >
                <div className="h-16 w-24 shrink-0 animate-pulse rounded-xl bg-surface-elevated" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-5 w-40 animate-pulse rounded bg-surface-elevated" />
                  <div className="h-3 w-full animate-pulse rounded-full bg-surface-elevated" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <div className="h-56 animate-pulse rounded-2xl border border-border bg-surface" />
          <div className="h-48 animate-pulse rounded-2xl border border-border bg-surface" />
        </div>
      </div>
    </div>
  );
}
