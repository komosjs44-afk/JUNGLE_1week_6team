import AcceptButton from "@/components/answers/AcceptButton";
import type { AnswerRow } from "@/lib/services/answers.service";
import { formatRelativeTime } from "@/lib/utils/format";

export default function AnswerItem({
  answer,
  questionAuthorId,
  viewerId,
}: {
  answer: AnswerRow;
  questionAuthorId: string;
  viewerId: string | null;
}) {
  const isQuestionAuthor = viewerId === questionAuthorId;

  return (
    <li
      className={
        answer.accepted
          ? "rounded-lg border border-solved/40 bg-solved-soft/40 p-5"
          : "rounded-lg border border-border p-5"
      }
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-muted text-xs font-bold text-secondary">
            {answer.authorName.slice(0, 1)}
          </span>
          <div className="text-sm">
            <span className="font-medium text-foreground">{answer.authorName}</span>
            <span className="ml-2 text-xs text-muted">
              <time dateTime={answer.createdAt}>{formatRelativeTime(answer.createdAt)}</time>
            </span>
          </div>
        </div>
        <AcceptButton
          questionId={answer.questionId}
          answerId={answer.id}
          accepted={answer.accepted}
          disabled={!isQuestionAuthor || answer.accepted}
        />
      </div>

      <p className="whitespace-pre-line text-[15px] leading-relaxed text-body">
        {answer.content}
      </p>

      {answer.code && (
        <pre className="code-scroll mt-3 overflow-x-auto rounded-md border border-border bg-surface-muted p-3 font-mono text-[13px] leading-relaxed text-body">
          <code>{answer.code}</code>
        </pre>
      )}
    </li>
  );
}