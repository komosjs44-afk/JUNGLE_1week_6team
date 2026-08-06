import { analyzeDevelopmentLogWithGemini } from "@/lib/ai/gemini.client";
import type { AiEngineResult } from "@/lib/ai/types";
import type {
  AiDraftResponse,
  DraftDecision,
  KnowledgeDraft,
  ScoreBreakdown,
  ScoreReason,
} from "@/lib/types/ai";

export interface DevelopmentLogInput {
  raw: string;
  important: boolean;
}

function calculateScore(
  input: DevelopmentLogInput,
  result: AiEngineResult,
): ScoreBreakdown {
  const important = input.important ? 20 : 0;
  const reusability = result.reuseScore;
  const complexity = result.complexityScore;
  const commonIssue = result.commonIssueScore;
  const verification = result.verificationScore;
  const novelty = result.noveltyScore;

  return {
    important,
    reusability,
    complexity,
    commonIssue,
    verification,
    novelty,
    total:
      important +
      reusability +
      complexity +
      commonIssue +
      verification +
      novelty,
  };
}

function buildScoreReasons(
  input: DevelopmentLogInput,
  result: AiEngineResult,
): ScoreReason[] {
  return [
    {
      key: "important",
      reason: input.important
        ? "사용자가 중요한 기록으로 표시했습니다."
        : "사용자의 중요 표시가 없어 0점 처리했습니다.",
    },
    {
      key: "reusability",
      reason: result.scoreReasons.reuse,
    },
    {
      key: "complexity",
      reason: result.scoreReasons.complexity,
    },
    {
      key: "commonIssue",
      reason: result.scoreReasons.commonIssue,
    },
    {
      key: "verification",
      reason: result.scoreReasons.verification,
    },
    {
      key: "novelty",
      reason: result.scoreReasons.novelty,
    },
  ];
}

function decideDraftAction(
  resolved: boolean,
  total: number,
): DraftDecision {
  if (!resolved) return "skip";
  if (total >= 70) return "create";
  if (total >= 50) return "suggest";
  return "skip";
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
    status: "solved",
  };
}

/**
 * Gemini는 해결 여부, 항목별 평가와 게시글 초안을 생성한다.
 * 사용자 중요 점수, 총점과 Create/Suggest/Skip 판정은 서버가 계산한다.
 */
export async function analyzeDevelopmentLog(
  input: DevelopmentLogInput,
): Promise<AiDraftResponse> {
  const result = await analyzeDevelopmentLogWithGemini(input.raw);
  const score = calculateScore(input, result);
  const decision = decideDraftAction(result.resolved, score.total);
  const tags = [...new Set(result.tags.map((tag) => tag.trim().toLowerCase()))]
    .filter(Boolean)
    .slice(0, 5);

  return {
    analysis: {
      resolved: result.resolved,
      score,
      reasons: buildScoreReasons(input, result),
      decision,
      tags,
    },
    draft:
      result.resolved && decision !== "skip"
        ? buildDraft(result)
        : null,
  };
}
