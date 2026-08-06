import Link from "next/link";
import {
  ArrowRight,
  FolderKanban,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Users,
  Plus,
} from "lucide-react";
import { getServerUser } from "@/lib/services/session";
import { getDashboardData } from "@/lib/services/dashboard.service";
import { formatRelativeTime } from "@/lib/utils/format";
import type { DashboardStats, ProjectStat, ActivityRow } from "@/lib/services/dashboard.service";

const STATUS_DOT: Record<ActivityRow["status"], string> = {
  solved: "bg-solved",
  open: "bg-faint",
  review: "bg-review",
};

const STAT_META: {
  key: keyof DashboardStats;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { key: "projectCount", label: "Projects", icon: FolderKanban },
  { key: "solvedCount", label: "Resolved", icon: CheckCircle2 },
  { key: "aiCount", label: "AI Drafts", icon: Sparkles },
  { key: "knowledgeCount", label: "Knowledge", icon: BookOpen },
  { key: "myContribution", label: "Contribution", icon: Users },
];

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}) {
  return (
    <div className="surface-card p-3.5">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-secondary">{label}</span>
        <Icon className="h-4 w-4 text-faint" strokeWidth={1.5} />
      </div>
      <p className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

function ActivityRowView({ row }: { row: ActivityRow }) {
  return (
    <li className="flex items-center gap-2.5 py-2">
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_DOT[row.status]}`}
        aria-hidden="true"
      />
      <Link
        href={`/projects/${row.projectId}/questions/${row.id}`}
        className="min-w-0 flex-1 truncate text-[13px] font-medium text-body transition-colors hover:text-accent"
      >
        {row.title}
      </Link>
      <span className="shrink-0 text-xs text-muted">
        {row.projectName}
      </span>
      <time className="w-12 shrink-0 text-right text-xs text-faint">
        {formatRelativeTime(row.createdAt)}
      </time>
    </li>
  );
}

function ProjectCardView({ p }: { p: ProjectStat }) {
  return (
    <Link
      href={`/projects/${p.id}`}
      className="surface-card group flex flex-col p-3.5 transition-shadow hover:shadow-card-hover"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-surface-muted text-secondary">
            <FolderKanban className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <span className="truncate text-[13.5px] font-semibold text-foreground group-hover:text-accent">
            {p.name}
          </span>
        </div>
        <span className="shrink-0 rounded bg-solved-soft px-1.5 py-0.5 text-[11px] font-semibold text-solved">
          {p.solvedRate}%
        </span>
      </div>

      <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-muted">
        <div
          className="h-full rounded-full bg-solved"
          style={{ width: `${Math.min(100, Math.max(0, p.solvedRate))}%` }}
        />
      </div>

      <div className="mt-2.5 flex items-center justify-between text-xs text-muted">
        <span className="flex items-center gap-1">
          <CheckCircle2 className="h-3 w-3 text-solved" strokeWidth={1.75} />
          {p.solvedCount} / {p.questionCount}
        </span>
        <span className="flex items-center gap-1">
          <Users className="h-3 w-3 text-faint" strokeWidth={1.75} />
          {p.memberCount}
        </span>
        <span className="text-faint">
          {p.lastActivity ? formatRelativeTime(p.lastActivity) : "-"}
        </span>
      </div>
    </Link>
  );
}

export default async function HomePage() {
  const user = await getServerUser();

  if (!user) {
    return <Landing />;
  }

  const data = await getDashboardData(user.id);

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Dashboard</h1>
        <Link
          href="/projects/new"
          className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          New Project
        </Link>
      </header>

      <section aria-label="통계" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {STAT_META.map((s) => {
          const Icon = s.icon;
          return (
            <StatCard key={s.key} label={s.label} value={data.stats[s.key]} icon={Icon} />
          );
        })}
      </section>

      <section aria-label="요약" className="grid gap-3 lg:grid-cols-3">
        <div className="surface-card p-3.5">
          <h2 className="text-[13px] font-semibold text-foreground">Recent Updates</h2>
          {data.recentActivity.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">No activity yet</p>
          ) : (
            <ul className="mt-1 divide-y divide-border">
              {data.recentActivity.map((row) => (
                <ActivityRowView key={`${row.type}-${row.id}`} row={row} />
              ))}
            </ul>
          )}
        </div>

        <div className="surface-card p-3.5">
          <h2 className="text-[13px] font-semibold text-foreground">Top Tags</h2>
          {data.topTags.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">No tags yet</p>
          ) : (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {data.topTags.map((t) => (
                <span
                  key={t.name}
                  className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-0.5 font-mono text-xs text-body"
                >
                  {t.name}
                  <span className="text-[11px] text-faint">×{t.count}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card p-3.5">
          <h2 className="text-[13px] font-semibold text-foreground">Recommended</h2>
          {data.aiRecommended.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">No recommendations</p>
          ) : (
            <ul className="mt-1 divide-y divide-border">
              {data.aiRecommended.map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/projects/${a.projectId}/questions/${a.id}`}
                    className="group flex items-center gap-2 py-2"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-faint" strokeWidth={1.75} />
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-body group-hover:text-accent">
                      {a.title}
                    </span>
                    <time className="shrink-0 text-xs text-faint">
                      {formatRelativeTime(a.createdAt)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section aria-label="프로젝트" className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-foreground">Projects</h2>
          <Link
            href="/projects"
            className="focus-ring inline-flex items-center gap-1 text-xs text-secondary transition-colors hover:text-foreground"
          >
            View all
            <ArrowRight className="h-3 w-3" strokeWidth={2} />
          </Link>
        </div>
        {data.projects.length === 0 ? (
          <Link
            href="/projects/new"
            className="surface-card flex items-center justify-center gap-2 border-dashed p-8 text-sm text-muted transition-colors hover:border-accent/40 hover:text-secondary"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            Create first project
          </Link>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {data.projects.map((p) => (
              <ProjectCardView key={p.id} p={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Landing() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center gap-5 py-20 text-center">
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">
        팀 개발 지식 아카이브
      </h1>
      <p className="max-w-lg text-sm leading-relaxed text-secondary">
        프로젝트에서 겪은 문제와 해결 과정을 기록하고, 재사용 가능한 지식으로 정리합니다.
      </p>
      <div className="flex items-center justify-center gap-2 pt-1">
        <Link
          href="/signup"
          className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
        >
          시작하기
        </Link>
        <Link
          href="/login"
          className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-card px-4 py-2 text-sm font-medium text-secondary transition-colors hover:bg-surface-muted"
        >
          로그인
        </Link>
      </div>
    </div>
  );
}