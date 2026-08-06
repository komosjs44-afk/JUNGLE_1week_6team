import { getMember } from "@/lib/repositories/members.repository";
import type { ProjectMember } from "@/lib/types";

export async function requireRoomMember(userId: string, projectId: string): Promise<ProjectMember> {
  const member = await getMember(projectId, userId);
  if (!member) throw new Error("해당 프로젝트의 멤버가 아닙니다.");
  return member;
}

export async function requireRoomAdmin(userId: string, projectId: string): Promise<ProjectMember> {
  const member = await requireRoomMember(userId, projectId);
  if (member.role !== "owner" && member.role !== "admin") {
    throw new Error("이 작업은 소유자 또는 관리자만 가능합니다.");
  }
  return member;
}
