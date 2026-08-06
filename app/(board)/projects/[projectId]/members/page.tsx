import { redirect } from "next/navigation";
import Link from "next/link";
import { KeyRound } from "lucide-react";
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
      <header className="flex items-center gap-2.5">
        <h1 className="text-lg font-semibold tracking-tight text-foreground">Members</h1>
        <span className="rounded-md bg-surface-muted px-1.5 py-0.5 text-xs font-medium text-secondary">
          {members.length}
        </span>
      </header>

      {canManage && (
        <div className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
              <KeyRound className="h-4 w-4 text-muted" strokeWidth={1.75} />
              Invite code
            </p>
            <p className="mt-1 font-mono text-xl tracking-wider text-foreground">
              {project.inviteCode}
            </p>
          </div>
          <Link
            href="/projects/join"
            className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium text-secondary transition-colors hover:bg-surface-muted"
          >
            참여 방법
          </Link>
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
