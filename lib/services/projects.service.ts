import {
  createProject,
  getProjectByInviteCode,
  getProjectsForUser,
  type NewProjectInput,
} from "@/lib/repositories/projects.repository";
import { addMember, getMember } from "@/lib/repositories/members.repository";
import type { Project } from "@/lib/types";

function generateInviteCode(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
}

export async function createProjectAndJoinAsOwner(
  ownerId: string,
  name: string,
  description?: string,
): Promise<Project> {
  const trimmedName = name.trim();
  if (!trimmedName) throw new Error("프로젝트 이름을 입력해 주세요.");

  let project: Project | null = null;
  for (let attempt = 0; attempt < 5 && !project; attempt++) {
    const inviteCode = generateInviteCode();
    const existing = await getProjectByInviteCode(inviteCode);
    if (existing) continue;
    const input: NewProjectInput = {
      name: trimmedName,
      description: description?.trim() || undefined,
      ownerId,
      inviteCode,
    };
    project = await createProject(input);
  }
  if (!project) throw new Error("초대 코드 생성에 실패했습니다. 다시 시도해 주세요.");

  await addMember(project.id, ownerId, "owner");
  return project;
}

export async function joinProjectByInviteCode(userId: string, code: string): Promise<Project> {
  const trimmed = code.trim().toUpperCase();
  if (!trimmed) throw new Error("초대 코드를 입력해 주세요.");

  const project = await getProjectByInviteCode(trimmed);
  if (!project) throw new Error("유효하지 않은 초대 코드입니다.");

  const existing = await getMember(project.id, userId);
  if (existing) return project;

  await addMember(project.id, userId, "member");
  return project;
}

export async function getMyProjects(userId: string): Promise<Project[]> {
  return getProjectsForUser(userId);
}
