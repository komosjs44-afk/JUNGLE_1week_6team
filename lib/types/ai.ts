export interface AiAnalyzeInput {
  log: string;
}

export type ShareRecommendation = "share" | "improve" | "personal";

export type ScoreCriterion =
  | "reusability"
  | "complexity"
  | "commonality"
  | "verification"
  | "completeness";

export interface ScoreBreakdown {
  reusability: number;
  complexity: number;
  commonality: number;
  verification: number;
  completeness: number;
  total: number;
}

export interface ScoreReason {
  key: ScoreCriterion;
  reason: string;
}

export interface AiAnalysis {
  resolved: boolean;
  score: ScoreBreakdown;
  reasons: ScoreReason[];
  recommendation: ShareRecommendation;
  tags: string[];
}

export interface KnowledgeDraft {
  title: string;
  summary: string;
  problem: string;
  environment: string;
  errorMessage: string;
  cause: string;
  attempts: string;
  solution: string;
  warning: string;
  tags: string[];
  status: "solved" | "open";
}

export interface AiDraftResponse {
  analysis: AiAnalysis;
  draft: KnowledgeDraft;
}
