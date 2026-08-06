import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { changeMemberRole, removeMember } from "@/lib/services/members.service";
import { getServerUser, requireUserId } from "@/lib/services/session";
import type { ProjectRole } from "@/lib/types";

export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }
  const userId = requireUserId(user);

  let body: { projectId?: string; role?: ProjectRole };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const projectId = body.projectId ?? "";
  if (!projectId || !body.role) {
    return NextResponse.json({ error: "projectId와 role이 필요합니다." }, { status: 400 });
  }

  try {
    const member = await changeMemberRole(userId, projectId, id, body.role);
    revalidatePath(`/projects/${projectId}/members`);
    return NextResponse.json({ member });
  } catch (err) {
    const message = err instanceof Error ? err.message : "역할 변경에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 403 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }
  const userId = requireUserId(user);

  let body: { projectId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const projectId = body.projectId ?? "";
  if (!projectId) {
    return NextResponse.json({ error: "projectId가 필요합니다." }, { status: 400 });
  }

  try {
    await removeMember(userId, projectId, id);
    revalidatePath(`/projects/${projectId}/members`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "멤버 제거에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 403 });
  }
}
