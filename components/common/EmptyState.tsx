import Link from "next/link";
import { FileQuestion, SearchX, AlertCircle, Lock } from "lucide-react";

type EmptyKind = "question" | "search" | "error" | "auth" | "answer";

const META: Record<
  EmptyKind,
  { icon: typeof FileQuestion; title: string; description: string }
> = {
  question: {
    icon: FileQuestion,
    title: "아직 등록된 질문이 없습니다",
    description: "팀에서 겪은 첫 번째 개발 문제를 기록해 보세요.",
  },
  search: {
    icon: SearchX,
    title: "검색 결과가 없습니다",
    description: "다른 검색어나 필터로 다시 시도해 보세요.",
  },
  error: {
    icon: AlertCircle,
    title: "문제가 발생했습니다",
    description: "잠시 후 다시 시도해 주세요.",
  },
  auth: {
    icon: Lock,
    title: "로그인이 필요합니다",
    description: "질문과 답변을 작성하려면 로그인해 주세요.",
  },
  answer: {
    icon: FileQuestion,
    title: "아직 답변이 없습니다",
    description: "이 문제를 해결했다면 첫 번째 답변을 남겨 주세요.",
  },
};

export default function EmptyState({
  kind = "question",
  actionLabel,
  actionHref,
}: {
  kind?: EmptyKind;
  actionLabel?: string;
  actionHref?: string;
}) {
  const meta = META[kind];
  const Icon = meta.icon;
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border-strong bg-surface px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-surface-muted text-muted">
        <Icon className="h-6 w-6" strokeWidth={1.5} />
      </div>
      <div>
        <p className="text-sm font-semibold text-foreground">{meta.title}</p>
        <p className="mt-1 text-sm text-secondary">{meta.description}</p>
      </div>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="focus-ring mt-1 inline-flex items-center gap-1.5 rounded-md bg-accent px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}