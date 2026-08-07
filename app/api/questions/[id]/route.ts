import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  getQuestionSummaryById,
  removeQuestion,
  computeQuestionValueScore,
} from "@/lib/services/questions.service";
import { updateQuestion } from "@/lib/repositories/questions.repository";
import { getServerUser } from "@/lib/services/session";
import { requireRoomAdmin, requireRoomMember } from "@/lib/services/authorization";
import type { QuestionPatch } from "@/lib/repositories/questions.repository";
import type { QuestionStatus } from "@/lib/types";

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

  const question = await getQuestionSummaryById(id);
  if (!question || !question.projectId) {
    return NextResponse.json({ error: "질문을 찾을 수 없습니다." }, { status: 404 });
  }
  try {
    await requireRoomMember(user.id, question.projectId);
  } catch (err) {
    const message = err instanceof Error ? err.message : "권한이 없습니다.";
    return NextResponse.json({ error: message }, { status: 403 });
  }
  if (question.authorId !== user.id) {
    try {
      await requireRoomAdmin(user.id, question.projectId);
    } catch {
      return NextResponse.json({ error: "작성자 또는 관리자만 수정할 수 있습니다." }, { status: 403 });
    }
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    return NextResponse.json({ error: "제목을 입력해 주세요." }, { status: 400 });
  }

  const str = (k: string): string =>
    typeof body[k] === "string" ? (body[k] as string).trim() : "";

  const tags = Array.isArray(body.tags)
    ? [...new Set(body.tags.map((t) => String(t).trim()).filter(Boolean))]
    : question.tags;
  const status = ["solved", "open", "review"].includes(String(body.status))
    ? (body.status as QuestionStatus)
    : question.status;

  const important = typeof body.important === "boolean" ? body.important : question.important;
  const fields = {
    problem: str("problem"),
    cause: str("cause"),
    solution: str("solution"),
    attempts: str("attempts"),
    errorMessage: str("errorMessage"),
    warning: str("warning"),
  };
  const createdByAi = Boolean(body.createdByAi);
  const submittedScore = body.valueScore;
  const valueScore =
    createdByAi && typeof submittedScore === "number" && Number.isFinite(submittedScore)
      ? Math.min(100, Math.max(0, Math.round(submittedScore)))
      : computeQuestionValueScore(fields);

  const patch: QuestionPatch = {
    title,
    summary: str("summary"),
    environment: str("environment"),
    ...fields,
    status,
    tags,
    createdByAi,
    important,
    valueScore,
  };

  const updated = await updateQuestion(id, patch);
  revalidatePath(`/projects/${question.projectId}/questions/${id}`);
  revalidatePath(`/projects/${question.projectId}/questions`);
  return NextResponse.json({ question: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const question = await getQuestionSummaryById(id);
  if (!question || !question.projectId) {
    return NextResponse.json({ error: "질문을 찾을 수 없습니다." }, { status: 404 });
  }
  if (question.authorId !== user.id) {
    try {
      await requireRoomAdmin(user.id, question.projectId);
    } catch {
      return NextResponse.json({ error: "작성자 또는 관리자만 삭제할 수 있습니다." }, { status: 403 });
    }
  }

  await removeQuestion(id);
  revalidatePath(`/projects/${question.projectId}/questions`);
  return NextResponse.json({ ok: true });
}