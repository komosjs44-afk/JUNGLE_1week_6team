import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { submitAnswer } from "@/lib/services/answers.service";
import { getServerUser } from "@/lib/services/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  let body: { questionId?: string; content?: string; code?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  if (!body.questionId) {
    return NextResponse.json({ error: "질문을 찾을 수 없습니다." }, { status: 400 });
  }

  try {
    const answer = await submitAnswer({
      questionId: body.questionId,
      authorId: user.id,
      content: body.content ?? "",
      code: body.code,
    });
    revalidatePath(`/questions/${body.questionId}`);
    return NextResponse.json({ answer }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "답변을 등록하지 못했습니다." },
      { status: 400 },
    );
  }
}