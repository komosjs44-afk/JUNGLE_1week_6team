import { NextResponse } from "next/server";

import {
  analyzeDevelopmentLogWithGemini,
  GeminiApiError,
} from "@/lib/ai/gemini.client";

export const runtime = "nodejs";

interface GeminiTestRequest {
  raw?: unknown;
  important?: unknown;
}

export async function POST(request: Request) {
  let body: GeminiTestRequest;

  try {
    body = (await request.json()) as GeminiTestRequest;
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_JSON",
          message: "요청 본문이 올바른 JSON이 아닙니다.",
        },
      },
      { status: 400 },
    );
  }

  if (typeof body.raw !== "string") {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_LOG",
          message: "raw는 문자열이어야 합니다.",
        },
      },
      { status: 400 },
    );
  }

  const raw = body.raw.trim();

  if (raw.length < 30) {
    return NextResponse.json(
      {
        error: {
          code: "LOG_TOO_SHORT",
          message: "개발 로그는 30자 이상 입력해 주세요.",
        },
      },
      { status: 422 },
    );
  }

  try {
    const result =
      await analyzeDevelopmentLogWithGemini(raw);

    return NextResponse.json({
      input: {
        important: body.important === true,
      },
      result,
    });
  } catch (error) {
    if (error instanceof GeminiApiError) {
      return NextResponse.json(
        {
          error: {
            code: error.code,
            message: error.message,
          },
        },
        { status: error.status },
      );
    }

    console.error("UNEXPECTED_GEMINI_ERROR", error);

    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message:
            "AI 분석 중 예상하지 못한 오류가 발생했습니다.",
        },
      },
      { status: 500 },
    );
  }
}