import AnswerItem from "@/components/answers/AnswerItem";
import EmptyState from "@/components/common/EmptyState";
import type { AnswerRow } from "@/lib/services/answers.service";

export default function AnswerList({
  answers,
  questionAuthorId,
  viewerId,
}: {
  answers: AnswerRow[];
  questionAuthorId: string;
  viewerId: string | null;
}) {
  return (
    <section aria-label="답변 목록" className="space-y-4">
      <h2 className="text-lg font-semibold text-foreground">
        {answers.length}개의 답변
      </h2>
      {answers.length === 0 ? (
        <EmptyState kind="answer" />
      ) : (
        <ul className="space-y-4">
          {answers.map((answer) => (
            <AnswerItem
              key={answer.id}
              answer={answer}
              questionAuthorId={questionAuthorId}
              viewerId={viewerId}
            />
          ))}
        </ul>
      )}
    </section>
  );
}