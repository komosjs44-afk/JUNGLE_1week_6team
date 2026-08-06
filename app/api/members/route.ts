import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { joinProjectByInviteCode } from "@/lib/services/projects.service";
import { getServerUser, requireUserId } from "@/lib/services/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }
  const userId = requireUserId(user);

  let body: { inviteCode?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  try {
    const project = await joinProjectByInviteCode(userId, body.inviteCode ?? "");
    revalidatePath("/projects");
    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "참여에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
