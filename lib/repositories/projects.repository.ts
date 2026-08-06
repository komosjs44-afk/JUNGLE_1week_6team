import { mockDb, nextProjectId, persistDb, syncRead } from "@/lib/mock/db";
import type { Project } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

interface ProjectRow {
  id: string;
  name: string;
  description: string | null;
  invite_code: string;
  owner_id: string;
  created_at: string;
}

function rowToProject(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    inviteCode: row.invite_code,
    ownerId: row.owner_id,
    createdAt: row.created_at,
  };
}

export interface NewProjectInput {
  name: string;
  description?: string;
  ownerId: string;
  inviteCode: string;
}

export async function createProject(input: NewProjectInput): Promise<Project> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("projects")
      .insert({
        name: input.name,
        description: input.description ?? null,
        owner_id: input.ownerId,
        invite_code: input.inviteCode,
      })
      .select()
      .single();
    if (error) throw new Error("프로젝트 생성에 실패했습니다.");
    return rowToProject(data as unknown as ProjectRow);
  }

  syncRead();
  const project: Project = {
    id: nextProjectId(),
    name: input.name,
    description: input.description ?? null,
    ownerId: input.ownerId,
    inviteCode: input.inviteCode,
    createdAt: new Date().toISOString(),
  };
  mockDb.projects.unshift(project);
  persistDb();
  return project;
}

export async function getProjectById(id: string): Promise<Project | null> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
    return data ? rowToProject(data as unknown as ProjectRow) : null;
  }
  syncRead();
  return mockDb.projects.find((p) => p.id === id) ?? null;
}

export async function getProjectByInviteCode(code: string): Promise<Project | null> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    // 일반 select는 RLS상 이미 멤버인 프로젝트만 보이므로, 초대코드로 아직
    // 멤버가 아닌 프로젝트를 찾아 참여하는 흐름을 위해 security definer RPC를 사용한다.
    const { data } = await supabase.rpc("get_project_by_invite_code", {
      p_invite_code: code,
    });
    const row = Array.isArray(data) ? data[0] : null;
    return row ? rowToProject(row as unknown as ProjectRow) : null;
  }
  syncRead();
  return mockDb.projects.find((p) => p.inviteCode === code) ?? null;
}

export async function getProjectsForUser(userId: string): Promise<Project[]> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data: memberRows } = await supabase
      .from("project_members")
      .select("project_id")
      .eq("user_id", userId);
    const projectIds = (memberRows ?? []).map((r) => r.project_id as string);
    if (projectIds.length === 0) return [];
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .in("id", projectIds)
      .order("created_at", { ascending: false });
    if (error) throw new Error("프로젝트 목록을 불러오지 못했습니다.");
    return (data ?? []).map((r) => rowToProject(r as unknown as ProjectRow));
  }

  syncRead();
  const projectIds = new Set(
    mockDb.projectMembers.filter((m) => m.userId === userId).map((m) => m.projectId),
  );
  return mockDb.projects
    .filter((p) => projectIds.has(p.id))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
