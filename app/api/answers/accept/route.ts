import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { markAsAccepted } from "@/lib/services/answers.service";
import { getServerUser } from "@/lib/services/session";
import { getQuestionSummaryById } from "@/lib/services/questions.service";
import { listAnswersByQuestion } from "@/lib/repositories/answers.repository";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  let body: { answerId?: string; questionId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const { answerId, questionId } = body;
  if (!answerId || !questionId) {
    return NextResponse.json({ error: "필수 정보가 없습니다." }, { status: 400 });
  }

  const question = await getQuestionSummaryById(questionId);
  if (!question || !question.projectId) {
    return NextResponse.json({ error: "질문을 찾을 수 없습니다." }, { status: 404 });
  }
  if (question.authorId !== user.id) {
    return NextResponse.json({ error: "질문 작성자만 답변을 채택할 수 있습니다." }, { status: 403 });
  }

  const target = (await listAnswersByQuestion(questionId)).find((a) => a.id === answerId);
  if (!target) {
    return NextResponse.json({ error: "답변을 찾을 수 없습니다." }, { status: 404 });
  }

  await markAsAccepted(answerId, questionId);
  revalidatePath(`/projects/${question.projectId}/questions/${questionId}`);
  return NextResponse.json({ ok: true });
}