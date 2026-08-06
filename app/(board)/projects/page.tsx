import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Plus,
  KeyRound,
  Search,
  FolderKanban,
  ArrowRight,
  CheckCircle2,
  Users,
  Clock,
} from "lucide-react";
import { getServerUser } from "@/lib/services/session";
import { getDashboardData, type ProjectStat } from "@/lib/services/dashboard.service";
import { formatRelativeTime } from "@/lib/utils/format";

export const metadata = { title: "프로젝트" };

function ProjectCard({ p }: { p: ProjectStat }) {
  return (
    <li>
      <Link
        href={`/projects/${p.id}`}
        className="surface-card group flex h-full flex-col gap-3 p-4 transition-shadow hover:shadow-card-hover"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-secondary">
              <FolderKanban className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold text-foreground group-hover:text-accent">
                {p.name}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                <Clock className="h-3 w-3" strokeWidth={1.75} />
                {p.createdAt ? formatRelativeTime(p.createdAt) : "방금 전"}
              </p>
            </div>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
            strokeWidth={2}
          />
        </div>

        {p.description && (
          <p className="line-clamp-2 text-[13px] leading-relaxed text-secondary">{p.description}</p>
        )}

        <div className="mt-auto grid grid-cols-3 gap-2 rounded-lg bg-surface-soft p-2.5 text-center">
          <div>
            <p className="flex items-center justify-center gap-1 text-sm font-semibold text-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 text-solved" strokeWidth={1.75} />
              {p.solvedCount}
            </p>
            <p className="text-[11px] text-muted">해결</p>
          </div>
          <div className="border-x border-border">
            <p className="flex items-center justify-center gap-1 text-sm font-semibold text-foreground">
              <Users className="h-3.5 w-3.5 text-faint" strokeWidth={1.75} />
              {p.memberCount}
            </p>
            <p className="text-[11px] text-muted">팀원</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{p.questionCount}</p>
            <p className="text-[11px] text-muted">기록</p>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted">진행률</span>
            <span className="font-semibold text-solved">{p.solvedRate}%</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-solved transition-[width]"
              style={{ width: `${Math.min(100, Math.max(0, p.solvedRate))}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-faint">
            {p.openCount}건 해결 대기
            {p.lastActivity && ` · 최근 활동 ${formatRelativeTime(p.lastActivity)}`}
          </p>
        </div>
      </Link>
    </li>
  );
}

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await getServerUser();
  if (!user) redirect("/login");

  const sp = await searchParams;
  const q = (sp.q ?? "").trim();

  const data = await getDashboardData(user.id);
  const projects = data.projects.filter((p) => {
    if (!q) return true;
    const hay = `${p.name} ${p.description ?? ""}`.toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Projects</h1>
        </div>
        <div className="flex gap-2">
          <Link
            href="/projects/join"
            className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            <KeyRound className="h-4 w-4" strokeWidth={1.75} />
            초대 코드로 참여
          </Link>
          <Link
            href="/projects/new"
            className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            새 프로젝트
          </Link>
        </div>
      </header>

      <form method="get" action="/projects" className="relative max-w-sm">
        <Search
          className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
          strokeWidth={1.75}
        />
        <input
          name="q"
          defaultValue={q}
          placeholder="프로젝트 검색"
          aria-label="프로젝트 검색"
          className="focus-ring input-base h-9 w-full pl-8 pr-3 text-sm"
        />
      </form>

      <p className="text-xs text-muted">
        {q ? `"${q}" 검색 결과 ` : ""}
        {projects.length}개의 프로젝트
      </p>

      {projects.length === 0 ? (
        <div className="surface-card flex flex-col items-center gap-2 border-dashed p-10 text-center">
          <FolderKanban className="h-8 w-8 text-faint" strokeWidth={1.5} />
          <p className="text-sm font-semibold text-foreground">
            {q ? "일치하는 프로젝트가 없습니다" : "아직 참여 중인 프로젝트가 없습니다"}
          </p>
          <p className="text-xs text-muted">
            {q ? "검색어를 변경해 보세요." : "새로 만들거나 초대 코드로 참여하세요."}
          </p>
          {!q && (
            <Link href="/projects/new" className="focus-ring mt-1 inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-white hover:bg-accent-strong">
              <Plus className="h-4 w-4" strokeWidth={2} />
              프로젝트 만들기
            </Link>
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.id} p={p} />
          ))}
        </ul>
      )}
    </div>
  );
}