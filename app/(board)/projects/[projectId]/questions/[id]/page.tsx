import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Eye,
  MessageSquare,
  Sparkles,
  CalendarDays,
  User,
  FileText,
} from "lucide-react";
import {
  getQuestionSummaryById,
  getQuestionDetailData,
} from "@/lib/services/questions.service";
import { getServerUser } from "@/lib/services/session";
import StatusBadge from "@/components/common/StatusBadge";
import { TagLabel } from "@/components/questions/TagLabel";
import ScoreBadge from "@/components/questions/ScoreBadge";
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

const TONE = {
  neutral: "border-border",
  solved: "border-solved/50 bg-solved-soft/40",
  ai: "border-accent/40 bg-accent-softer/60",
};

function Step({
  index,
  title,
  tone = "neutral",
  badge,
  children,
}: {
  index: number;
  title: string;
  tone?: keyof typeof TONE;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`relative rounded-xl border p-5 ${TONE[tone]}`}>
      <div className="mb-3 flex items-center gap-2.5">
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[12px] font-bold ${
            tone === "solved"
              ? "bg-solved text-white"
              : tone === "ai"
                ? "bg-accent text-white"
                : "bg-surface-muted text-secondary"
          }`}
        >
          {index}
        </span>
        <h2 className="text-[15px] font-semibold text-foreground">
          {title}
          {badge && (
            <span className="ml-2 rounded bg-solved px-1.5 py-0.5 text-[11px] font-medium text-white">
              {badge}
            </span>
          )}
        </h2>
      </div>
      <div className="whitespace-pre-line text-[15px] leading-relaxed text-body">
        {children}
      </div>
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

  let step = 0;
  const steps: { index: number; title: string; tone?: "neutral" | "solved" | "ai"; badge?: string; body: React.ReactNode }[] = [];

  if (question.problem) {
    steps.push({
      index: ++step,
      title: "문제",
      body: (
        <>
          {question.problem}
          {question.environment && (
            <p className="mt-3 border-t border-border pt-3 text-[13px] text-secondary">
              <span className="font-medium text-foreground">발생 환경 · </span>
              {question.environment}
            </p>
          )}
        </>
      ),
    });
  }

  if (question.cause) {
    steps.push({
      index: ++step,
      title: "원인",
      body: (
        <>
          {question.cause}
          {question.attempts && (
            <p className="mt-3 border-t border-border pt-3 text-[13px] text-secondary">
              <span className="font-medium text-foreground">시도한 방법 · </span>
              {question.attempts}
            </p>
          )}
        </>
      ),
    });
  }

  if (question.solution) {
    steps.push({
      index: ++step,
      title: "해결",
      tone: "solved",
      badge: "해결 방법",
      body: (
        <>
          {question.solution}
          {question.warning && (
            <p className="mt-3 rounded-md bg-danger-soft px-3 py-2 text-[13px] text-danger">
              ⚠ {question.warning}
            </p>
          )}
        </>
      ),
    });
  }

  if (question.errorMessage) {
    steps.push({
      index: ++step,
      title: "관련 코드",
      body: <CodeBlock text={question.errorMessage} />,
    });
  }

  if (question.summary) {
    steps.push({
      index: ++step,
      title: "AI 요약",
      tone: "ai",
      body: question.summary,
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
      <article className="min-w-0 space-y-5">
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={question.status} />
            <ScoreBadge score={question.valueScore} important={question.important} size="md" />
            {question.createdByAi && (
              <span className="inline-flex items-center gap-1 text-xs text-secondary">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                AI 정리
              </span>
            )}
          </div>

          <h1 className="text-2xl font-semibold leading-snug tracking-tight text-foreground">
            {question.title}
          </h1>

          <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
            <span className="flex items-center gap-1.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-soft text-[11px] font-bold text-accent-strong">
                {author?.name.slice(0, 1) ?? "?"}
              </span>
              <span className="font-medium text-secondary">{author?.name ?? "알 수 없음"}</span>
            </span>
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.75} />
              {formatRelativeTime(question.createdAt)}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
              {formatCount(question.viewCount)}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.75} />
              {answers.length}
            </span>
          </p>

          {question.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {question.tags.map((t) => (
                <TagLabel key={t} name={t} projectId={projectId} />
              ))}
            </div>
          )}

          {isAuthor && (
            <div className="border-b border-border pb-3">
              <QuestionActions questionId={question.id} projectId={projectId} />
            </div>
          )}
        </header>

        <div className="space-y-4">
          {steps.length > 0 ? (
            steps.map((s) => (
              <Step key={s.index} index={s.index} title={s.title} tone={s.tone} badge={s.badge}>
                {s.body}
              </Step>
            ))
          ) : (
            <p className="rounded-lg border border-border p-5 text-sm text-secondary">
              이 기록에 상세 내용이 아직 없습니다.
            </p>
          )}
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
      </article>

      <aside className="hidden lg:block">
        <div className="sticky top-20 space-y-4">
          <section className="surface-card p-4">
            <h2 className="flex items-center gap-1.5 text-[13px] font-semibold text-foreground">
              <FileText className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
              Details
            </h2>
            <dl className="mt-3 space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-muted">
                  <User className="h-3.5 w-3.5" strokeWidth={1.75} />
                  작성자
                </dt>
                <dd className="font-medium text-secondary">{author?.name ?? "알 수 없음"}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">상태</dt>
                <dd>
                  <StatusBadge status={question.status} compact />
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">가치 점수</dt>
                <dd>
                  <ScoreBadge score={question.valueScore} important={question.important} />
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">조회수</dt>
                <dd className="font-medium text-foreground">{formatCount(question.viewCount)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">답변</dt>
                <dd className="font-medium text-foreground">{answers.length}</dd>
              </div>
              {question.createdByAi && (
                <div className="flex items-center justify-between">
                  <dt className="text-muted">출처</dt>
                  <dd className="inline-flex items-center gap-1 text-accent-strong">
                    <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                    AI
                  </dd>
                </div>
              )}
            </dl>
          </section>
        </div>
      </aside>
    </div>
  );
}