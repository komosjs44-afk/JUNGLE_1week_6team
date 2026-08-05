import Link from "next/link";

export default function Pagination({
  page,
  total,
  pageSize,
  buildHref,
}: {
  page: number;
  total: number;
  pageSize: number;
  buildHref: (page: number) => string;
}) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (pageCount <= 1) return null;

  const pages: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(pageCount, page + 2);
  for (let i = start; i <= end; i += 1) pages.push(i);

  return (
    <nav
      aria-label="페이지 네비게이션"
      className="flex items-center justify-center gap-1.5 pt-6"
    >
      <Link
        href={buildHref(Math.max(1, page - 1))}
        aria-disabled={page === 1}
        className={`focus-ring rounded-md border border-border px-3 py-1.5 text-sm transition-colors ${
          page === 1
            ? "pointer-events-none text-faint"
            : "text-body hover:bg-surface-muted"
        }`}
      >
        이전
      </Link>
      {pages.map((p) => (
        <Link
          key={p}
          href={buildHref(p)}
          aria-current={p === page ? "page" : undefined}
          className={`focus-ring rounded-md px-3 py-1.5 text-sm transition-colors ${
            p === page
              ? "bg-accent text-white"
              : "border border-border text-body hover:bg-surface-muted"
          }`}
        >
          {p}
        </Link>
      ))}
      <Link
        href={buildHref(Math.min(pageCount, page + 1))}
        aria-disabled={page === pageCount}
        className={`focus-ring rounded-md border border-border px-3 py-1.5 text-sm transition-colors ${
          page === pageCount
            ? "pointer-events-none text-faint"
            : "text-body hover:bg-surface-muted"
        }`}
      >
        다음
      </Link>
    </nav>
  );
}