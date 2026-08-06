import Link from "next/link";
import { Eye, MessageSquare, Sparkles } from "lucide-react";
import type { QuestionListRow } from "@/lib/services/questions.service";
import StatusBadge from "@/components/common/StatusBadge";
import { TagLabel } from "@/components/questions/TagLabel";
import ScoreBadge from "@/components/questions/ScoreBadge";
import { formatRelativeTime, formatCount } from "@/lib/utils/format";

export default function QuestionListItem({
  row,
  projectId,
}: {
  row: QuestionListRow;
  projectId: string;
}) {
  return (
    <li className="group border-b border-border bg-card px-5 py-4 transition-colors hover:bg-surface-soft">
      <div className="flex gap-4">
        <div className="flex w-24 shrink-0 flex-col items-end gap-1.5 pt-0.5 sm:w-28">
          <StatusBadge status={row.status} compact />
          <ScoreBadge score={row.valueScore} important={row.important} />
          <span className="inline-flex items-center gap-1.5 rounded-md bg-surface-muted px-2 py-1 text-xs font-semibold text-foreground">
            <MessageSquare className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
            {row.answerCount}
            <span className="font-normal text-muted">답변</span>
          </span>
          <span className="flex items-center gap-1 text-xs text-muted">
            <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
            {formatCount(row.viewCount)}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-[16px] font-semibold leading-snug text-foreground">
            <Link
              href={`/projects/${projectId}/questions/${row.id}`}
              className="focus-ring rounded transition-colors group-hover:text-accent"
            >
              {row.title}
            </Link>
          </h3>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-secondary">
            {row.summary}
          </p>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <ul className="flex flex-wrap gap-1.5">
              {row.tags.slice(0, 4).map((t) => (
                <li key={t}>
                  <TagLabel name={t} projectId={projectId} />
                </li>
              ))}
            </ul>
            <span className="ml-auto flex shrink-0 items-center gap-1.5 text-xs text-muted">
              {row.createdByAi && (
                <span
                  className="inline-flex items-center gap-0.5 rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-secondary"
                  title="AI가 정리한 기록"
                >
                  <Sparkles className="h-3 w-3" strokeWidth={1.5} />
                  AI
                </span>
              )}
              <span className="font-medium text-secondary">{row.authorName}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={row.createdAt}>{formatRelativeTime(row.createdAt)}</time>
            </span>
          </div>
        </div>
      </div>
    </li>
  );
}