import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, PenSquare } from "lucide-react";
import { getServerUser } from "@/lib/services/session";
import { getQuestionList } from "@/lib/services/questions.service";
import QuestionListItem from "@/components/questions/QuestionListItem";

export default async function HomePage() {
  const user = await getServerUser();
  if (user) redirect("/questions");

  const { items } = await getQuestionList({ sort: "newest", status: "all", page: 1 });

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-border bg-surface p-8">
        <div className="max-w-xl space-y-4">
          <span className="inline-flex items-center rounded-md bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-strong">
            개발팀 지식 아카이브
          </span>
          <h1 className="text-[30px] font-semibold leading-tight tracking-tight text-foreground">
            같은 오류를 두 번
            <br />
            해결하지 않는 팀이 되려면
          </h1>
          <p className="text-[15px] leading-relaxed text-secondary">
            겪은 개발 문제와 해결 과정을 기록으로 남기세요. 검색하고, 참고하고, 다시 쓰지
            마세요. AI가 흩어진 해결 과정을 재사용 가능한 문서로 정리해 드립니다.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/questions"
              className="focus-ring inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
            >
              질문 보기
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
            <Link
              href="/signup"
              className="focus-ring inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium text-secondary transition-colors hover:bg-surface-muted"
            >
              <PenSquare className="h-4 w-4" strokeWidth={1.75} />
              기록 시작하기
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">최근 기록</h2>
          <Link
            href="/questions"
            className="focus-ring rounded text-sm font-medium text-accent hover:underline"
          >
            전체 보기
          </Link>
        </div>
        <ul className="divide-y divide-border border-b border-border rounded-xl bg-surface">
          {items.slice(0, 5).map((row) => (
            <QuestionListItem key={row.id} row={row} />
          ))}
        </ul>
      </section>
    </div>
  );
}