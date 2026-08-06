import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/services/session";
import { requireRoomMember } from "@/lib/services/authorization";
import { getProjectById } from "@/lib/repositories/projects.repository";
import { listMembers } from "@/lib/services/members.service";
import { resolveProfileNames } from "@/lib/services/profiles.service";
import MembersList, { type MemberRow } from "@/components/projects/MembersList";

export const metadata = { title: "팀원 관리" };

export default async function ProjectMembersPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const user = await getServerUser();
  if (!user) redirect("/login");

  const me = await requireRoomMember(user.id, projectId);
  const project = await getProjectById(projectId);
  if (!project) redirect("/projects");

  const members = await listMembers(projectId);
  const names = await resolveProfileNames(members.map((m) => m.userId));
  const rows: MemberRow[] = members.map((m) => ({
    id: m.id,
    userId: m.userId,
    name: names.get(m.userId) ?? "알 수 없음",
    role: m.role,
  }));

  const canManage = me.role === "owner" || me.role === "admin";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">팀원 관리</h1>
        <p className="mt-1 text-sm text-secondary">{members.length}명의 멤버가 있습니다.</p>
      </header>

      {canManage && (
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-sm font-medium text-foreground">초대 코드</p>
          <p className="mt-1 font-mono text-lg tracking-wider text-accent-strong">
            {project.inviteCode}
          </p>
          <p className="mt-1 text-xs text-muted">이 코드를 팀원에게 공유해 프로젝트에 초대하세요.</p>
        </div>
      )}

      <MembersList
        projectId={projectId}
        members={rows}
        canManage={canManage}
        currentUserId={user.id}
      />
    </div>
  );
}
