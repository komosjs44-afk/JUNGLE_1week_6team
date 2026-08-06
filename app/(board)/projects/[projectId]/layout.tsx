import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/services/session";
import { requireRoomMember } from "@/lib/services/authorization";
import { getProjectById } from "@/lib/repositories/projects.repository";
import { getMyProjects } from "@/lib/services/projects.service";
import RightPanel from "@/components/layout/RightPanel";
import ProjectTabs from "@/components/layout/ProjectTabs";
import ProjectSwitcher from "@/components/projects/ProjectSwitcher";

const ROLE_LABEL: Record<string, string> = {
  owner: "소유자",
  admin: "관리자",
  member: "멤버",
};

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const user = await getServerUser();
  if (!user) redirect("/login");

  let member;
  try {
    member = await requireRoomMember(user.id, projectId);
  } catch {
    redirect("/projects");
  }

  const project = await getProjectById(projectId);
  if (!project) redirect("/projects");

  const myProjects = await getMyProjects(user.id);

  return (
    <div className="space-y-5">
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-muted font-mono text-sm font-bold text-secondary">
            {project.name.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-foreground">{project.name}</h2>
            <p className="flex items-center gap-2 text-xs text-muted">
              <span className="rounded bg-surface-muted px-1.5 py-0.5 font-medium text-secondary">
                {ROLE_LABEL[member.role] ?? member.role}
              </span>
              <ProjectSwitcher
                projects={myProjects.map((p) => ({ id: p.id, name: p.name }))}
                currentProjectId={projectId}
              />
            </p>
          </div>
        </div>
        <Link
          href={`/projects/${projectId}/questions/ask`}
          className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-accent/30 bg-accent-softer px-3 py-1.5 text-sm font-medium text-accent-strong transition-colors hover:bg-accent-soft"
        >
          AI 기록 작성
        </Link>
      </div>

      <ProjectTabs projectId={projectId} />

      <div className="flex gap-6">
        <div className="min-w-0 flex-1">{children}</div>
        <RightPanel projectId={projectId} />
      </div>
    </div>
  );
}