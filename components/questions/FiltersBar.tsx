"use client";

import { useRouter, usePathname } from "next/navigation";
import { Search, X } from "lucide-react";
import type { SortOption, StatusFilter } from "@/lib/types";

const SORTS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "최신순" },
  { value: "answers", label: "답변 많은 순" },
  { value: "views", label: "조회 많은 순" },
];

const STATUSES: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "open", label: "미해결" },
  { value: "solved", label: "해결됨" },
  { value: "review", label: "검토 필요" },
];

interface Filters {
  q: string;
  sort: SortOption;
  status: StatusFilter;
  tag?: string;
  page: number;
}

export default function FiltersBar({ filters }: { filters: Filters }) {
  const router = useRouter();
  const pathname = usePathname();

  function update(patch: Partial<Filters>) {
    const next: Filters = { ...filters, ...patch, page: 1 };
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.sort !== "newest") params.set("sort", next.sort);
    if (next.status !== "all") params.set("status", next.status);
    if (next.tag) params.set("tag", next.tag);
    if (next.page > 1) params.set("page", String(next.page));
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <div className="space-y-3 border-y border-border bg-surface px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            strokeWidth={1.75}
          />
          <input
            type="search"
            defaultValue={filters.q}
            onKeyDown={(e) => {
              if (e.key === "Enter") update({ q: (e.target as HTMLInputElement).value });
            }}
            onBlur={(e) => {
              const value = e.target.value.trim();
              if (value !== filters.q) update({ q: value });
            }}
            placeholder="제목, 오류 메시지, 해결 방법 검색"
            aria-label="질문 검색"
            className="focus-ring h-9 w-full rounded-md border border-border bg-background pl-8 pr-3 text-sm text-foreground placeholder:text-faint"
          />
        </div>

        <div
          className="flex items-center rounded-md border border-border bg-background p-0.5"
          role="tablist"
          aria-label="정렬 기준"
        >
          {SORTS.map((s) => (
            <button
              key={s.value}
              type="button"
              role="tab"
              aria-selected={filters.sort === s.value}
              onClick={() => update({ sort: s.value })}
              className={`focus-ring rounded px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                filters.sort === s.value
                  ? "bg-surface-muted text-foreground"
                  : "text-secondary hover:text-foreground"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {STATUSES.map((s) => {
          const active = filters.status === s.value;
          return (
            <button
              key={s.value}
              type="button"
              onClick={() => update({ status: s.value })}
              aria-pressed={active}
              className={`focus-ring inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                active
                  ? "bg-accent-softer text-accent-strong"
                  : "text-secondary hover:bg-surface-muted hover:text-foreground"
              }`}
            >
              {s.label}
            </button>
          );
        })}

        {filters.tag && (
          <span className="inline-flex items-center gap-1 rounded-md bg-info-soft px-2.5 py-1.5 text-[13px] font-medium text-info">
            태그: {filters.tag}
            <button
              type="button"
              onClick={() => update({ tag: undefined })}
              className="focus-ring rounded p-0.5 hover:text-accent"
              aria-label="태그 필터 해제"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </span>
        )}
      </div>
    </div>
  );
}