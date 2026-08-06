import type { QuestionListRow } from "@/lib/services/questions.service";
import QuestionListItem from "@/components/questions/QuestionListItem";
import { QuestionListSkeleton } from "@/components/common/Skeletons";
import EmptyState from "@/components/common/EmptyState";

export default function QuestionList({
  rows,
  isEmpty,
  loading = false,
  projectId,
}: {
  rows: QuestionListRow[];
  isEmpty: boolean;
  loading?: boolean;
  projectId: string;
}) {
  if (loading) return <QuestionListSkeleton />;

  if (isEmpty) {
    return (
      <div className="rounded-xl bg-surface p-6">
        <EmptyState
          kind="search"
          actionLabel="새 질문 작성"
          actionHref={`/projects/${projectId}/questions/ask`}
        />
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border border-b border-border bg-surface">
      {rows.map((row) => (
        <QuestionListItem key={row.id} row={row} projectId={projectId} />
      ))}
    </ul>
  );
}