import type { AiEngineResult } from "./types";
import type {
  ScoreBreakdown,
  ShareRecommendation,
} from "../types/ai";

export function calculateScore(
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

export function getShareRecommendation(
  total: number,
): ShareRecommendation {
  if (total >= 70) return "share";
  if (total >= 50) return "improve";
  return "personal";
}
