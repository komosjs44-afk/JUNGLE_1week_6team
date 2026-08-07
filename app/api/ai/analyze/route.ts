import { NextResponse } from "next/server";

import { GeminiApiError } from "@/lib/ai/gemini.client";
import {
  checkAiRateLimit,
  type AiRateLimitResult,
} from "@/lib/ai/rate-limit";
import { analyzeDevelopmentLog } from "@/lib/services/ai.service";
import { getServerUser } from "@/lib/services/session";

export const runtime = "nodejs";

interface AnalyzeRequestBody {
  log?: unknown;
}

function json(
  data: unknown,
  status = 200,
  headers: HeadersInit = {},
) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...headers,
    },
  });
}

function jsonError(code: string, message: string, status: number) {
  return json({ error: { code, message } }, status);
}

function rateLimitHeaders(result: AiRateLimitResult): HeadersInit {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
  };
}

export async function POST(request: Request) {
  const user = await getServerUser();

  if (!user) {
    return jsonError("AUTH_REQUIRED", "로그인이 필요합니다.", 401);
  }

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

  const rateLimit = checkAiRateLimit(user.id);
  const limitHeaders = rateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    const retryAfter = Math.max(
      1,
      Math.ceil((rateLimit.resetAt - Date.now()) / 1000),
    );

    return json(
      {
        error: {
          code: "AI_USER_RATE_LIMITED",
          message: "AI 분석 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.",
        },
      },
      429,
      { ...limitHeaders, "Retry-After": String(retryAfter) },
    );
  }

  try {
    const result = await analyzeDevelopmentLog(log);

    return json(result, 200, limitHeaders);
  } catch (error) {
    if (error instanceof GeminiApiError) {
      return json(
        { error: { code: error.code, message: error.message } },
        error.status,
        limitHeaders,
      );
    }

    console.error("AI_ANALYZE_ERROR", error);

    return json(
      {
        error: {
          code: "AI_INTERNAL_ERROR",
          message: "AI 분석 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.",
        },
      },
      500,
      limitHeaders,
    );
  }
}
