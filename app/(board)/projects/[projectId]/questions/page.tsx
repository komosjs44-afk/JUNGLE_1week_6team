import { Suspense } from "react";
import QuestionsHeader from "@/components/questions/QuestionsHeader";
import FiltersBar from "@/components/questions/FiltersBar";
import QuestionList from "@/components/questions/QuestionList";
import Pagination from "@/components/questions/Pagination";
import { getQuestionList } from "@/lib/services/questions.service";
import type { SortOption, StatusFilter } from "@/lib/types";

const PAGE_SIZE = 10;

const SORTS: SortOption[] = ["newest", "answers", "views"];
const STATUSES: StatusFilter[] = ["all", "open", "solved", "review"];

interface SearchParams {
  q?: string;
  sort?: string;
  status?: string;
  tag?: string;
  page?: string;
}

export default async function QuestionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { projectId } = await params;
  const sp = await searchParams;

  const q = (sp.q ?? "").trim();
  const sort: SortOption = SORTS.includes(sp.sort as SortOption)
    ? (sp.sort as SortOption)
    : "newest";
  const status: StatusFilter = STATUSES.includes(sp.status as StatusFilter)
    ? (sp.status as StatusFilter)
    : "all";
  const tag = (sp.tag ?? "").trim() || undefined;
  const page = Math.max(1, Number(sp.page ?? 1) || 1);

  const { items, total } = await getQuestionList({
    search: q,
    sort,
    status,
    tag,
    page,
    projectId,
  });

  function buildHref(p: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (sort !== "newest") params.set("sort", sort);
    if (status !== "all") params.set("status", status);
    if (tag) params.set("tag", tag);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    const base = `/projects/${projectId}/questions`;
    return qs ? `${base}?${qs}` : base;
  }

  return (
    <div className="space-y-5">
      <QuestionsHeader total={total} projectId={projectId} />

      <div className="rounded-xl border border-border bg-surface">
        <FiltersBar filters={{ q, sort, status, tag, page }} />
        <Suspense fallback={null}>
          <QuestionList rows={items} isEmpty={items.length === 0} projectId={projectId} />
        </Suspense>
      </div>

      <Pagination page={page} total={total} pageSize={PAGE_SIZE} buildHref={buildHref} />
    </div>
  );
}
