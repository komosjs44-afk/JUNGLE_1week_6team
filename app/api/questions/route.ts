import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createQuestionFromForm } from "@/lib/services/questions.service";
import { getServerUser, requireUserId } from "@/lib/services/session";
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

  const question = await createQuestionFromForm({
    authorId,
    title,
    summary: (body.summary ?? "").trim(),
    problem: (body.problem ?? "").trim(),
    environment: (body.environment ?? "").trim(),
    errorMessage: (body.errorMessage ?? "").trim(),
    cause: (body.cause ?? "").trim(),
    attempts: (body.attempts ?? "").trim(),
    solution: (body.solution ?? "").trim(),
    warning: (body.warning ?? "").trim(),
    status: body.status ?? "solved",
    tags: Array.isArray(body.tags)
      ? [...new Set(body.tags.map((t) => t.trim()).filter(Boolean))]
      : [],
    createdByAi: Boolean(body.createdByAi),
  });

  revalidatePath("/questions");
  revalidatePath("/");
  return NextResponse.json({ question }, { status: 201 });
}