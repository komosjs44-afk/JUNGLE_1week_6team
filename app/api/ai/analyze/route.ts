import { NextResponse } from "next/server";

import { GeminiApiError } from "@/lib/ai/gemini.client";
import { analyzeDevelopmentLog } from "@/lib/services/ai.service";

export const runtime = "nodejs";

interface AnalyzeRequestBody {
  log?: unknown;
  important?: unknown;
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

export async function POST(request: Request) {
  let body: AnalyzeRequestBody;

  try {
    body = (await request.json()) as AnalyzeRequestBody;
  } catch {
    return json({ error: "요청 형식이 올바르지 않습니다." }, 400);
  }

  if (typeof body.log !== "string") {
    return json({ error: "정리할 로그 내용을 입력해 주세요." }, 400);
  }

  const log = body.log.trim();

  if (log.length < 30) {
    return json({ error: "개발 로그는 30자 이상 입력해 주세요." }, 422);
  }

  try {
    const result = await analyzeDevelopmentLog({
      log,
      important: body.important === true,
    });

    return json(result);
  } catch (error) {
    if (error instanceof GeminiApiError) {
      return json({ error: error.message }, error.status);
    }

    console.error("AI_ANALYZE_ERROR", error);

    return json(
      { error: "AI 분석 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요." },
      500,
    );
  }
}
