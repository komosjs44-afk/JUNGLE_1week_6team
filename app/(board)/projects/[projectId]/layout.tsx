import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/services/session";
import { requireRoomMember } from "@/lib/services/authorization";
import { getProjectById } from "@/lib/repositories/projects.repository";
import { getMyProjects } from "@/lib/services/projects.service";
import RightPanel from "@/components/layout/RightPanel";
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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
        <div>
          <p className="text-xs text-muted">
            <Link href="/projects" className="hover:underline">
              내 프로젝트
            </Link>{" "}
            / {project.name}
          </p>
          <h2 className="mt-0.5 text-lg font-semibold text-foreground">{project.name}</h2>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <ProjectSwitcher
            projects={myProjects.map((p) => ({ id: p.id, name: p.name }))}
            currentProjectId={projectId}
          />
          <span className="rounded-md bg-surface-muted px-2 py-1 text-xs font-medium text-secondary">
            {ROLE_LABEL[member.role] ?? member.role}
          </span>
          <nav className="flex gap-3">
            <Link href={`/projects/${projectId}/questions`} className="hover:underline">
              질문
            </Link>
            <Link href={`/projects/${projectId}/tags`} className="hover:underline">
              태그
            </Link>
            <Link href={`/projects/${projectId}/members`} className="hover:underline">
              팀원
            </Link>
          </nav>
        </div>
      </div>
      <div className="flex gap-6">
        <div className="min-w-0 flex-1">{children}</div>
        <RightPanel projectId={projectId} />
      </div>
    </div>
  );
}
