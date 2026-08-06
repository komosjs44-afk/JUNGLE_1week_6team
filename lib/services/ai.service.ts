import { analyzeDevelopmentLogWithGemini } from "@/lib/ai/gemini.client";
import type { AiEngineResult } from "@/lib/ai/types";
import type {
  AiDraftResponse,
  KnowledgeDraft,
  ScoreBreakdown,
  ScoreReason,
  ShareRecommendation,
} from "@/lib/types/ai";

function calculateScore(
  result: AiEngineResult,
): ScoreBreakdown {
  const reusability = result.reusabilityScore;
  const complexity = result.complexityScore;
  const commonality = result.commonalityScore;
  const verification = result.verificationScore;
  const completeness = result.completenessScore;

  return {
    reusability,
    complexity,
    commonality,
    verification,
    completeness,
    total:
      reusability +
      complexity +
      commonality +
      verification +
      completeness,
  };
}

function buildScoreReasons(
  result: AiEngineResult,
): ScoreReason[] {
  return [
    {
      key: "reusability",
      reason: result.scoreReasons.reusability,
    },
    {
      key: "complexity",
      reason: result.scoreReasons.complexity,
    },
    {
      key: "commonality",
      reason: result.scoreReasons.commonality,
    },
    {
      key: "verification",
      reason: result.scoreReasons.verification,
    },
    {
      key: "completeness",
      reason: result.scoreReasons.completeness,
    },
  ];
}

function getShareRecommendation(
  total: number,
): ShareRecommendation {
  if (total >= 70) return "share";
  if (total >= 50) return "improve";
  return "personal";
}

function buildDraft(result: AiEngineResult): KnowledgeDraft {
  return {
    title: result.title,
    summary: result.summary,
    problem: result.problem,
    environment: result.environment,
    errorMessage: result.errorMessage,
    cause: result.cause,
    attempts: result.attempts,
    solution: result.solution,
    warning: result.warning,
    tags: [...new Set(result.tags.map((tag) => tag.trim().toLowerCase()))]
      .filter(Boolean)
      .slice(0, 5),
    status: result.resolved ? "solved" : "open",
  };
}

/**
 * Gemini 결과를 서비스 응답 형식으로 정리한다.
 * 서버는 총점과 공유 권장 수준만 계산하며 초안은 항상 반환한다.
 */
export async function analyzeDevelopmentLog(
  log: string,
): Promise<AiDraftResponse> {
  const result = await analyzeDevelopmentLogWithGemini(log);
  const score = calculateScore(result);
  const recommendation = getShareRecommendation(score.total);
  const tags = [...new Set(result.tags.map((tag) => tag.trim().toLowerCase()))]
    .filter(Boolean)
    .slice(0, 5);

  return {
    analysis: {
      resolved: result.resolved,
      score,
      reasons: buildScoreReasons(result),
      recommendation,
      tags,
    },
    draft: buildDraft(result),
  };
}
