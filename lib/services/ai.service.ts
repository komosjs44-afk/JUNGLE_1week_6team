import { analyzeDevelopmentLogWithGemini } from "@/lib/ai/gemini.client";
import { buildAiDraftResponse } from "@/lib/ai/response";
import type { AiDraftResponse } from "@/lib/types/ai";

/** Gemini 분석 결과를 웹 서비스 응답 형식으로 반환합니다. */
export async function analyzeDevelopmentLog(
  log: string,
): Promise<AiDraftResponse> {
  const result = await analyzeDevelopmentLogWithGemini(log);
  return buildAiDraftResponse(result);
}
