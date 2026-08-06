import { mockDb, nextMemberId, persistDb, syncRead } from "@/lib/mock/db";
import type { ProjectMember, ProjectRole } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

interface ProjectMemberRow {
  id: string;
  project_id: string;
  user_id: string;
  role: ProjectRole;
  created_at: string;
}

function rowToMember(row: ProjectMemberRow): ProjectMember {
  return {
    id: row.id,
    projectId: row.project_id,
    userId: row.user_id,
    role: row.role,
    createdAt: row.created_at,
  };
}

export async function addMember(
  projectId: string,
  userId: string,
  role: ProjectRole = "member",
): Promise<ProjectMember> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("project_members")
      .insert({ project_id: projectId, user_id: userId, role })
      .select()
      .single();
    if (error) throw new Error("멤버 추가에 실패했습니다.");
    return rowToMember(data as unknown as ProjectMemberRow);
  }

  syncRead();
  const member: ProjectMember = {
    id: nextMemberId(),
    projectId,
    userId,
    role,
    createdAt: new Date().toISOString(),
  };
  mockDb.projectMembers.push(member);
  persistDb();
  return member;
}

export async function getMember(projectId: string, userId: string): Promise<ProjectMember | null> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("project_members")
      .select("*")
      .eq("project_id", projectId)
      .eq("user_id", userId)
      .maybeSingle();
    return data ? rowToMember(data as unknown as ProjectMemberRow) : null;
  }
  syncRead();
  return (
    mockDb.projectMembers.find((m) => m.projectId === projectId && m.userId === userId) ?? null
  );
}

export async function getMembersForProject(projectId: string): Promise<ProjectMember[]> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("project_members")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: true });
    if (error) throw new Error("멤버 목록을 불러오지 못했습니다.");
    return (data ?? []).map((r) => rowToMember(r as unknown as ProjectMemberRow));
  }
  syncRead();
  return mockDb.projectMembers
    .filter((m) => m.projectId === projectId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export async function updateMemberRole(
  memberId: string,
  role: ProjectRole,
): Promise<ProjectMember | null> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("project_members")
      .update({ role })
      .eq("id", memberId)
      .select()
      .maybeSingle();
    if (error || !data) return null;
    return rowToMember(data as unknown as ProjectMemberRow);
  }
  syncRead();
  const member = mockDb.projectMembers.find((m) => m.id === memberId);
  if (!member) return null;
  member.role = role;
  persistDb();
  return member;
}

export async function removeMember(memberId: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { error } = await supabase.from("project_members").delete().eq("id", memberId);
    return !error;
  }
  syncRead();
  const before = mockDb.projectMembers.length;
  mockDb.projectMembers = mockDb.projectMembers.filter((m) => m.id !== memberId);
  persistDb();
  return mockDb.projectMembers.length < before;
}

export async function countOwners(projectId: string): Promise<number> {
  const members = await getMembersForProject(projectId);
  return members.filter((m) => m.role === "owner").length;
}
