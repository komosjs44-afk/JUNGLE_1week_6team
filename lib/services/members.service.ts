import {
  countOwners,
  getMembersForProject,
  removeMember as removeMemberRepo,
  updateMemberRole as updateMemberRoleRepo,
} from "@/lib/repositories/members.repository";
import { requireRoomAdmin } from "@/lib/services/authorization";
import type { ProjectMember, ProjectRole } from "@/lib/types";

export async function listMembers(projectId: string): Promise<ProjectMember[]> {
  return getMembersForProject(projectId);
}

export async function changeMemberRole(
  actingUserId: string,
  projectId: string,
  targetMemberId: string,
  newRole: ProjectRole,
): Promise<ProjectMember> {
  await requireRoomAdmin(actingUserId, projectId);

  const members = await getMembersForProject(projectId);
  const target = members.find((m) => m.id === targetMemberId);
  if (!target) throw new Error("멤버를 찾을 수 없습니다.");

  if (target.role === "owner" && newRole !== "owner") {
    const owners = await countOwners(projectId);
    if (owners <= 1) throw new Error("마지막 소유자는 권한을 변경할 수 없습니다.");
  }

  const updated = await updateMemberRoleRepo(targetMemberId, newRole);
  if (!updated) throw new Error("역할 변경에 실패했습니다.");
  return updated;
}

export async function removeMember(
  actingUserId: string,
  projectId: string,
  targetMemberId: string,
): Promise<void> {
  await requireRoomAdmin(actingUserId, projectId);

  const members = await getMembersForProject(projectId);
  const target = members.find((m) => m.id === targetMemberId);
  if (!target) throw new Error("멤버를 찾을 수 없습니다.");

  if (target.role === "owner") {
    const owners = await countOwners(projectId);
    if (owners <= 1) throw new Error("마지막 소유자는 제거할 수 없습니다.");
  }

  const ok = await removeMemberRepo(targetMemberId);
  if (!ok) throw new Error("멤버 제거에 실패했습니다.");
}
