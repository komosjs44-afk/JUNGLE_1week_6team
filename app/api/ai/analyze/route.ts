import { NextResponse } from "next/server";

import { GeminiApiError } from "@/lib/ai/gemini.client";
import { analyzeDevelopmentLog } from "@/lib/services/ai.service";

export const runtime = "nodejs";

interface AnalyzeRequestBody {
  log?: unknown;
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

function jsonError(code: string, message: string, status: number) {
  return json({ error: { code, message } }, status);
}

export async function POST(request: Request) {
  let body: AnalyzeRequestBody;

  try {
    body = (await request.json()) as AnalyzeRequestBody;
  } catch {
    return jsonError("INVALID_JSON", "요청 형식이 올바르지 않습니다.", 400);
  }

  if (typeof body.log !== "string") {
    return jsonError("INVALID_LOG", "정리할 로그 내용을 입력해 주세요.", 400);
  }

  const log = body.log.trim();

  if (log.length < 30) {
    return jsonError("LOG_TOO_SHORT", "개발 로그는 30자 이상 입력해 주세요.", 422);
  }

  if (log.length > 20_000) {
    return jsonError("LOG_TOO_LONG", "개발 로그는 20,000자 이하로 입력해 주세요.", 413);
  }

  try {
    const result = await analyzeDevelopmentLog(log);

    return json(result);
  } catch (error) {
    if (error instanceof GeminiApiError) {
      return json(
        { error: { code: error.code, message: error.message } },
        error.status,
      );
    }

    console.error("AI_ANALYZE_ERROR", error);

    return jsonError(
      "AI_INTERNAL_ERROR",
      "AI 분석 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.",
      500,
    );
  }
}
