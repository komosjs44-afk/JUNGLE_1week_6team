import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Eye, Sparkles } from "lucide-react";
import {
  getQuestionSummaryById,
  getQuestionDetailData,
} from "@/lib/services/questions.service";
import { getServerUser } from "@/lib/services/session";
import StatusBadge from "@/components/common/StatusBadge";
import { TagLabel } from "@/components/questions/TagLabel";
import QuestionActions from "@/components/questions/QuestionActions";
import AnswerList from "@/components/answers/AnswerList";
import AnswerForm from "@/components/answers/AnswerForm";
import { formatRelativeTime, formatCount } from "@/lib/utils/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const q = await getQuestionSummaryById(id);
  return { title: q?.title ?? "질문을 찾을 수 없음" };
}

function Section({
  title,
  children,
  highlighted = false,
}: {
  title: string;
  children: React.ReactNode;
  highlighted?: boolean;
}) {
  return (
    <section
      className={
        highlighted
          ? "rounded-lg border-l-4 border-solved bg-solved-soft/50 p-5"
          : "rounded-lg border border-border p-5"
      }
    >
      <h2
        className={`mb-2 text-[15px] font-semibold ${
          highlighted ? "text-solved" : "text-foreground"
        }`}
      >
        {title}
        {highlighted && (
          <span className="ml-2 rounded bg-solved px-1.5 py-0.5 text-[11px] font-medium text-white">
            해결 방법
          </span>
        )}
      </h2>
      <div className="whitespace-pre-line text-[15px] leading-relaxed text-body">{children}</div>
    </section>
  );
}

function CodeBlock({ text }: { text: string }) {
  return (
    <pre className="code-scroll overflow-x-auto rounded-md border border-border bg-surface-muted p-4 font-mono text-[13px] leading-relaxed text-body">
      <code>{text}</code>
    </pre>
  );
}

export default async function QuestionDetailPage({
  params,
}: {
  params: Promise<{ projectId: string; id: string }>;
}) {
  const { projectId, id } = await params;
  const viewer = await getServerUser();
  const data = await getQuestionDetailData(id);

  if (!data || data.question.projectId !== projectId) notFound();

  const { question, author, answers } = data;
  const isAuthor = viewer?.id === question.authorId;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="space-y-3">
        <h1 className="text-[24px] font-semibold leading-snug tracking-tight text-foreground">
          {question.title}
        </h1>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
          <StatusBadge status={question.status} />
          {question.createdByAi && (
            <span
              className="inline-flex items-center gap-1 text-xs text-secondary"
              title="AI가 정리한 기록"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
              AI 정리
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-soft text-[11px] font-bold text-accent-strong">
              {author?.name.slice(0, 1) ?? "?"}
            </span>
            <span className="font-medium text-secondary">{author?.name ?? "알 수 없음"}</span>
          </span>
          <time dateTime={question.createdAt}>
            작성 {formatRelativeTime(question.createdAt)}
          </time>
          {question.updatedAt !== question.createdAt && (
            <time dateTime={question.updatedAt}>
              수정 {formatRelativeTime(question.updatedAt)}
            </time>
          )}
          <span className="flex items-center gap-1">
            <Eye className="h-4 w-4" strokeWidth={1.75} />
            {formatCount(question.viewCount)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {question.tags.map((t) => (
            <TagLabel key={t} name={t} projectId={projectId} />
          ))}
        </div>

        {isAuthor && (
          <div className="border-b border-border pb-4">
            <QuestionActions questionId={question.id} projectId={projectId} />
          </div>
        )}
      </header>

      <div className="space-y-4">
        {question.problem && <Section title="문제 상황">{question.problem}</Section>}
        {question.environment && <Section title="발생 환경">{question.environment}</Section>}
        {question.errorMessage && (
          <Section title="오류 메시지">
            <CodeBlock text={question.errorMessage} />
          </Section>
        )}
        {question.cause && <Section title="원인 분석">{question.cause}</Section>}
        {question.attempts && <Section title="시도한 방법">{question.attempts}</Section>}
        {question.solution && (
          <Section title="최종 해결 방법" highlighted>
            {question.solution}
          </Section>
        )}
        {question.warning && <Section title="주의사항">{question.warning}</Section>}
        {question.content && <Section title="추가 설명">{question.content}</Section>}
      </div>

      <div className="border-t border-border pt-6">
        <AnswerList
          answers={answers}
          questionAuthorId={question.authorId}
          viewerId={viewer?.id ?? null}
        />
      </div>

      <div className="border-t border-border pt-6">
        <AnswerForm questionId={question.id} loggedIn={Boolean(viewer)} />
      </div>
    </div>
  );
}
