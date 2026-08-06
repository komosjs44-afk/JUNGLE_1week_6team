import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  Users,
  Sparkles,
  BookOpen,
  FileText,
  Clock,
  ArrowRight,
  Bot,
} from "lucide-react";
import { getProjectById } from "@/lib/repositories/projects.repository";
import { getAllQuestionsRaw } from "@/lib/repositories/questions.repository";
import { getMembersForProject } from "@/lib/repositories/members.repository";
import { resolveProfileNames } from "@/lib/services/profiles.service";
import { formatRelativeTime } from "@/lib/utils/format";

export const metadata = { title: "프로젝트" };

function Stat({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  tone: string;
}) {
  return (
    <div className="surface-card p-4">
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${tone}`}>
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
      <p className="mt-0.5 text-[13px] font-medium text-secondary">{label}</p>
      {hint && <p className="text-[11px] text-faint">{hint}</p>}
    </div>
  );
}

export default async function ProjectOverview({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  const project = await getProjectById(projectId);
  if (!project) notFound();

  const [questions, members] = await Promise.all([
    getAllQuestionsRaw(projectId),
    getMembersForProject(projectId),
  ]);

  const solved = questions.filter((q) => q.status === "solved").length;
  const open = questions.length - solved;
  const solvedRate = questions.length ? Math.round((solved / questions.length) * 100) : 0;
  const aiCount = questions.filter((q) => q.createdByAi).length;

  const recent = [...questions]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const names = await resolveProfileNames(recent.map((q) => q.authorId));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Overview</h1>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/projects/${projectId}/questions/ask`}
            className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
          >
            <Sparkles className="h-4 w-4" strokeWidth={1.75} />
            AI 기록 작성
          </Link>
          <Link
            href={`/projects/${projectId}/questions`}
            className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            <FileText className="h-4 w-4" strokeWidth={1.75} />
            게시판 둘러보기
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          label="Records"
          value={questions.length}
          hint={`${solved}·${open}`}
          icon={BookOpen}
          tone="text-secondary bg-surface-muted"
        />
        <Stat
          label="Solved"
          value={`${solvedRate}%`}
          hint={`${open} open`}
          icon={CheckCircle2}
          tone="text-solved bg-solved-soft"
        />
        <Stat
          label="Members"
          value={members.length}
          hint="contributors"
          icon={Users}
          tone="text-secondary bg-surface-muted"
        />
        <Stat
          label="AI Drafts"
          value={aiCount}
          hint="auto-generated"
          icon={Bot}
          tone="text-secondary bg-surface-muted"
        />
      </div>

      <div className="surface-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Clock className="h-4 w-4 text-muted" strokeWidth={1.75} />
            Recent Records
          </h2>
          <Link
            href={`/projects/${projectId}/questions`}
            className="focus-ring inline-flex items-center gap-1 text-xs text-secondary transition-colors hover:text-foreground"
          >
            View all
            <ArrowRight className="h-3 w-3" strokeWidth={2} />
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-border-strong py-10 text-center text-sm text-secondary">
            No records yet
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {recent.map((q) => (
              <li key={q.id} className="group py-2.5">
                <Link
                  href={`/projects/${projectId}/questions/${q.id}`}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-body group-hover:text-accent">
                      {q.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {names.get(q.authorId) ?? "알 수 없음"}
                      {q.createdByAi && (
                        <span className="ml-1.5 inline-flex items-center gap-0.5 text-accent-strong">
                          <Sparkles className="h-3 w-3" strokeWidth={1.5} />
                          AI
                        </span>
                      )}
                    </p>
                  </div>
                  <time className="shrink-0 text-xs text-faint">
                    {formatRelativeTime(q.createdAt)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}