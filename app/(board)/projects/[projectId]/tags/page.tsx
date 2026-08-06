import Link from "next/link";
import { getTagsOverview } from "@/lib/services/tags.service";
import { formatRelativeTime } from "@/lib/utils/format";

export const metadata = { title: "태그" };

export default async function TagsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const tags = await getTagsOverview(projectId);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-[28px] font-semibold tracking-tight text-foreground">태그</h1>
        <p className="mt-1 text-sm text-secondary">
          팀이 자주 겪는 문제 주제를 기준으로 기록을 탐색합니다.
        </p>
      </header>

      {tags.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-strong bg-surface p-8 text-center text-sm text-secondary">
          아직 태그가 없습니다.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tags.map((tag) => (
            <li key={tag.id}>
              <Link
                href={`/projects/${projectId}/questions?tag=${encodeURIComponent(tag.name)}`}
                className="focus-ring flex h-full flex-col justify-between gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent/40 hover:bg-surface-soft"
              >
                <div>
                  <span className="inline-flex rounded-md border border-border bg-surface-muted px-2 py-0.5 font-mono text-[13px] font-medium text-body">
                    {tag.name}
                  </span>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-secondary">
                    {tag.description}
                  </p>
                </div>
                <p className="text-xs text-muted">
                  {tag.questionCount}개의 기록 · 마지막 사용{" "}
                  {formatRelativeTime(tag.lastUsedAt)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
