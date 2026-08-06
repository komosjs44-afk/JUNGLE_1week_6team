import Link from "next/link";

export function TagLabel({
  name,
  count,
  muted = false,
  projectId,
}: {
  name: string;
  count?: number;
  muted?: boolean;
  projectId: string;
}) {
  return (
    <Link
      href={`/projects/${projectId}/questions?tag=${encodeURIComponent(name)}`}
      className={`focus-ring inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors ${
        muted
          ? "border-transparent bg-surface-muted text-secondary hover:bg-border"
          : "border-border bg-surface-soft text-body hover:border-accent/40 hover:text-accent"
      }`}
    >
      {name}
      {typeof count === "number" && (
        <span className="text-[11px] text-faint">×{count}</span>
      )}
    </Link>
  );
}