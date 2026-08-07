/**
 * Gemini 분석 엔진이 반환하는 항목별 평가 이유입니다.
 */
export interface AiScoreReasons {
  reusability: string;
  complexity: string;
  commonality: string;
  verification: string;
  completeness: string;
}

/**
 * Gemini가 반환하는 순수 분석 결과입니다.
 *
 * 다음 값은 의도적으로 포함하지 않습니다.
 * - 최종 합계 점수
 * - 공유 권장 여부
 * - 게시글 ID
 * - DB 저장 결과
 */
export interface AiEngineResult {
  resolved: boolean;

  reusabilityScore: number;
  complexityScore: number;
  commonalityScore: number;
  verificationScore: number;
  completenessScore: number;

  scoreReasons: AiScoreReasons;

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
}
