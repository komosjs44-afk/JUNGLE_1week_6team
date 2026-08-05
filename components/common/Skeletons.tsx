export function QuestionListSkeleton() {
  return (
    <div className="divide-y divide-border border-b border-border" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex gap-4 px-5 py-4">
          <div className="flex w-28 shrink-0 flex-col items-end gap-2 pt-1">
            <div className="h-4 w-16 rounded bg-surface-muted" />
            <div className="h-4 w-12 rounded bg-surface-muted" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 rounded bg-surface-muted" />
            <div className="h-3 w-full rounded bg-surface-muted" />
            <div className="h-3 w-2/3 rounded bg-surface-muted" />
            <div className="flex gap-2 pt-1">
              <div className="h-5 w-14 rounded bg-surface-muted" />
              <div className="h-5 w-16 rounded bg-surface-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="space-y-3">
        <div className="h-7 w-3/4 rounded bg-surface-muted" />
        <div className="h-3 w-1/3 rounded bg-surface-muted" />
      </div>
      <div className="space-y-2 rounded-xl bg-surface p-6">
        <div className="h-3 w-full rounded bg-surface-muted" />
        <div className="h-3 w-11/12 rounded bg-surface-muted" />
        <div className="h-3 w-4/5 rounded bg-surface-muted" />
        <div className="h-3 w-3/5 rounded bg-surface-muted" />
      </div>
      <div className="h-40 rounded-xl bg-surface-muted" />
    </div>
  );
}