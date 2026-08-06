export interface AiAnalyzeInput {
  log: string;
  important: boolean;
}

export type DraftDecision = "create" | "suggest" | "skip";

export interface ScoreBreakdown {
  important: number;
  reusability: number;
  complexity: number;
  commonIssue: number;
  verification: number;
  novelty: number;
  total: number;
}

export interface ScoreReason {
  key: keyof ScoreBreakdown;
  reason: string;
}

export interface AiAnalysis {
  resolved: boolean;
  score: ScoreBreakdown;
  reasons: ScoreReason[];
  decision: DraftDecision;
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
  status: "solved";
}

export interface AiDraftResponse {
  analysis: AiAnalysis;
  draft: KnowledgeDraft | null;
}
