import {
  calculateScore,
  getShareRecommendation,
} from "./policy";
import type { AiEngineResult } from "./types";
import type {
  AiDraftResponse,
  KnowledgeDraft,
  ScoreReason,
} from "../types/ai";

function buildScoreReasons(result: AiEngineResult): ScoreReason[] {
  return [
    { key: "reusability", reason: result.scoreReasons.reusability },
    { key: "complexity", reason: result.scoreReasons.complexity },
    { key: "commonality", reason: result.scoreReasons.commonality },
    { key: "verification", reason: result.scoreReasons.verification },
    { key: "completeness", reason: result.scoreReasons.completeness },
  ];
}

function normalizeTags(tags: string[]) {
  return [...new Set(tags.map((tag) => tag.trim().toLowerCase()))]
    .filter(Boolean)
    .slice(0, 5);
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
    tags: normalizeTags(result.tags),
    status: result.resolved ? "solved" : "open",
  };
}

export function buildAiDraftResponse(
  result: AiEngineResult,
): AiDraftResponse {
  const score = calculateScore(result);

  return {
    analysis: {
      resolved: result.resolved,
      score,
      reasons: buildScoreReasons(result),
      recommendation: getShareRecommendation(score.total),
      tags: normalizeTags(result.tags),
    },
    draft: buildDraft(result),
  };
}
