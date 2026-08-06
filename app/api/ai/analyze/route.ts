import { NextResponse } from "next/server";
import { analyzeDevelopmentLog } from "@/lib/services/ai.service";

export const runtime = "nodejs";

/**
 * AI 해결 기록 분석/초안 생성 API.
 * 실제 AI API(팀원 feature/ai-similarity)가 완성되면
 * ai.service의 analyzeDevelopmentLog 내부만 실제 API 호출로 교체한다.
 */
export async function POST(request: Request) {
  let body: { raw?: string; important?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const raw = (body.raw ?? "").trim();
  if (!raw) {
    return NextResponse.json({ error: "정리할 로그 내용을 입력해 주세요." }, { status: 400 });
  }

  try {
    // "중요한 기록으로 표시" 체크는 UI(배지 색상) 전용 신호이며 AI 점수 계산에는
    // 반영하지 않는다 — 항상 important: false로 분석한다.
    const result = analyzeDevelopmentLog({ raw, important: false });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "AI 분석 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 },
    );
  }
}