import Link from "next/link";
import { getTagsOverview } from "@/lib/services/tags.service";
import { formatRelativeTime } from "@/lib/utils/format";

export const metadata = { title: "Knowledge Hub" };

export default async function TagsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const tags = await getTagsOverview(projectId);

  return (
    <div className="space-y-5">
      <header className="flex items-center gap-2.5">
        <h1 className="text-lg font-semibold tracking-tight text-foreground">Knowledge Base</h1>
        <span className="rounded-md bg-surface-muted px-1.5 py-0.5 text-xs font-medium text-secondary">
          {tags.length} topics
        </span>
      </header>

      {tags.length === 0 ? (
        <p className="surface-card p-8 text-center text-sm text-secondary">
          No tags yet
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tags.map((tag) => (
            <li key={tag.id}>
              <Link
                href={`/projects/${projectId}/questions?tag=${encodeURIComponent(tag.name)}`}
                className="surface-card group flex h-full flex-col justify-between gap-3 p-4 transition-shadow hover:shadow-card-hover"
              >
                <div>
                  <span className="inline-flex rounded-md border border-border bg-surface-muted px-2 py-0.5 font-mono text-[13px] font-medium text-body group-hover:border-accent/40 group-hover:text-accent">
                    {tag.name}
                  </span>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-secondary">
                    {tag.description}
                  </p>
                </div>
                <p className="text-xs text-muted">
                  <span className="font-semibold text-foreground">{tag.questionCount}</span> records ·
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
