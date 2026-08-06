import Link from "next/link";
import { Flame, History, Repeat } from "lucide-react";
import {
  getPopularTags,
  getSolvedRecent,
  getAllQuestionsRaw,
} from "@/lib/repositories/questions.repository";
import { TagLabel } from "@/components/questions/TagLabel";
import { formatRelativeTime } from "@/lib/utils/format";

function SectionTitle({
  icon: Icon,
  children,
}: {
  icon: typeof Flame;
  children: React.ReactNode;
}) {
  return (
    <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-foreground">
      <Icon className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
      {children}
    </h3>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <section className="surface-card p-4">{children}</section>;
}

async function getRepeatErrorTags(
  limit: number,
  projectId: string,
): Promise<{ name: string; count: number }[]> {
  const all = await getAllQuestionsRaw(projectId);
  const solved = all.filter((q) => q.status === "solved");
  const map = new Map<string, number>();
  for (const q of solved) {
    for (const t of q.tags) map.set(t, (map.get(t) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export default async function RightPanel({ projectId }: { projectId: string }) {
  const [popular, recent, repeatErrors] = await Promise.all([
    getPopularTags(8, projectId),
    getSolvedRecent(5, projectId),
    getRepeatErrorTags(4, projectId),
  ]);

  return (
    <aside className="hidden w-64 shrink-0 xl:block">
      <div className="sticky top-20 space-y-4">
        <Card>
          <SectionTitle icon={Flame}>인기 태그</SectionTitle>
          <ul className="mt-3 space-y-2">
            {popular.map((t) => (
              <li key={t.name}>
                <TagLabel name={t.name} count={t.count} projectId={projectId} />
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <SectionTitle icon={History}>최근 해결된 문제</SectionTitle>
          <ul className="mt-2 space-y-3">
            {recent.map((q) => (
              <li key={q.id}>
                <Link
                  href={`/projects/${projectId}/questions/${q.id}`}
                  className="focus-ring block leading-snug text-[13px] text-body transition-colors hover:text-accent"
                >
                  <span className="line-clamp-2">{q.title}</span>
                </Link>
                <span className="mt-0.5 block text-[11px] text-faint">
                  {formatRelativeTime(q.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <SectionTitle icon={Repeat}>반복 발생한 오류</SectionTitle>
          <p className="mt-1 text-xs text-secondary">
            해결 기록에 여러 번 등장한 태그는 팀이 반복해서 겪는 문제일 가능성이 높습니다.
          </p>
          <ul className="mt-3 space-y-2">
            {repeatErrors.map((t) => (
              <li key={t.name}>
                <TagLabel name={t.name} count={t.count} projectId={projectId} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </aside>
  );
}