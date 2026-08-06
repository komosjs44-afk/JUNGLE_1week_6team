import Link from "next/link";
import { PenSquare } from "lucide-react";

export default function QuestionsHeader({
  total,
  projectId,
}: {
  total: number;
  projectId: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight text-foreground">
          질문
        </h1>
        <p className="mt-1 text-sm text-secondary">
          팀에서 겪은 개발 문제와 검증된 해결 경험을 공유합니다.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted">{total.toLocaleString()}개의 기록</span>
        <Link
          href={`/projects/${projectId}/questions/ask`}
          className="focus-ring inline-flex items-center gap-1.5 rounded-md bg-accent px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
        >
          <PenSquare className="h-4 w-4" strokeWidth={1.75} />
          질문 작성
        </Link>
      </div>
    </div>
  );
}