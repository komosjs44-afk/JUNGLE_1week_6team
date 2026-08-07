import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createQuestionFromForm, computeQuestionValueScore } from "@/lib/services/questions.service";
import { getServerUser, requireUserId } from "@/lib/services/session";
import { requireRoomMember } from "@/lib/services/authorization";
import type { NewQuestionInput } from "@/lib/repositories/questions.repository";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }
  const authorId = requireUserId(user);

  let body: Partial<NewQuestionInput>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const title = (body.title ?? "").trim();
  if (!title) {
    return NextResponse.json({ error: "제목을 입력해 주세요." }, { status: 400 });
  }
  if (!body.projectId) {
    return NextResponse.json({ error: "프로젝트 정보가 없습니다." }, { status: 400 });
  }

  try {
    await requireRoomMember(authorId, body.projectId);
  } catch (err) {
    const message = err instanceof Error ? err.message : "권한이 없습니다.";
    return NextResponse.json({ error: message }, { status: 403 });
  }

  const fields = {
    problem: (body.problem ?? "").trim(),
    cause: (body.cause ?? "").trim(),
    solution: (body.solution ?? "").trim(),
    attempts: (body.attempts ?? "").trim(),
    errorMessage: (body.errorMessage ?? "").trim(),
    warning: (body.warning ?? "").trim(),
  };
  const important = Boolean(body.important);
  const submittedScore = (body as { valueScore?: unknown }).valueScore;
  const valueScore =
    Boolean(body.createdByAi) && typeof submittedScore === "number" && Number.isFinite(submittedScore)
      ? Math.min(100, Math.max(0, Math.round(submittedScore)))
      : computeQuestionValueScore(fields);

  const question = await createQuestionFromForm({
    authorId,
    projectId: body.projectId,
    title,
    summary: (body.summary ?? "").trim(),
    ...fields,
    environment: (body.environment ?? "").trim(),
    status: body.status ?? "solved",
    tags: Array.isArray(body.tags)
      ? [...new Set(body.tags.map((t) => t.trim()).filter(Boolean))]
      : [],
    createdByAi: Boolean(body.createdByAi),
    important,
    valueScore,
  });

  revalidatePath(`/projects/${body.projectId}/questions`);
  return NextResponse.json({ question }, { status: 201 });
}