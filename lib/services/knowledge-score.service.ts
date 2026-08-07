import type { ScoreBreakdown, ScoreReason } from "@/lib/types/ai";

/** 로컬(동기) 점수 계산이 사용하는 입력 타입 */
export interface DevelopmentLogInput {
  raw: string;
  important?: boolean;
}

const COMMON_ISSUE_KEYWORDS = [
  "eslint",
  "typescript",
  "next.js",
  "tailwind",
  "supabase",
  "docker",
  "build",
  "몫",
  "import",
  "dependency",
  "conflict",
  "충돌",
  "권한",
  "auth",
  "인증",
  "env",
  "환경변수",
  "timeout",
  "타임아웃",
];

/**
 * 동기식 지식 가치 점수 계산기.
 *
 * Gemini 분석을 건너뛰고 직접 입력만 해도 점수가 필요할 때 사용한다
 * (게시글 제출 시점 재계산, Mock 시드 등). important는 점수에 포함하지
 * 않는다 — 작성자의 중요 표시는 배지 등 UI 용도로만 사용한다.
 *
 * 평가 항목 (총 100점):
 * - 재사용성: 0~30
 * - 문제 복잡도: 0~25
 * - 팀 공통성: 0~20
 * - 해결 검증: 0~15
 * - 기록 완성도: 0~10
 */
export function calculateKnowledgeScore(
  input: DevelopmentLogInput,
): { breakdown: ScoreBreakdown; reasons: ScoreReason[] } {
  const text = input.raw.toLowerCase();

  const hasSolution =
    /해결|고쳤|패치|진행|완료|교체|수정|통과|됐다|됐어|fix|solved|resolved|작동|해결책/.test(text);
  const hasError =
    /error|오류|에러|cannot|undefined|conflict|failed|permission|에러났|뻗|cannot resolve/.test(text);
  const hasSteps = /1\)|2\)|3\)|4\)|5\)|단계|1\.|2\.|3\./.test(text);
  const hasDetail = text.length > 120;

  let reusability = 0;
  if (hasSolution && hasSteps) reusability = 30;
  else if (hasSolution && hasDetail) reusability = 22;
  else if (hasSolution) reusability = 14;
  else if (hasDetail) reusability = 6;

  let complexity = 0;
  if (hasError && hasSteps && hasDetail) complexity = 25;
  else if (hasError && hasDetail) complexity = 19;
  else if (hasError) complexity = 12;
  else if (hasDetail) complexity = 8;

  let commonality = 0;
  const hits = COMMON_ISSUE_KEYWORDS.filter((k) => text.includes(k)).length;
  commonality = Math.min(20, hits * 4);

  let verification = 0;
  if (hasError && hasSolution && /확인|검증|테스트|성공|정상|재시작|통과|pass|listen/.test(text)) {
    verification = 15;
  } else if (hasSolution && /확인|빌드|성공|pass/.test(text)) {
    verification = 10;
  } else if (hasSolution) {
    verification = 5;
  }

  let completeness = 0;
  if (hasDetail && hasSteps && hasSolution) completeness = 10;
  else if (hasSteps && hasSolution) completeness = 7;
  else if (hasDetail) completeness = 4;

  const breakdown: ScoreBreakdown = {
    reusability,
    complexity,
    commonality,
    verification,
    completeness,
    total: reusability + complexity + commonality + verification + completeness,
  };

  const reasons: ScoreReason[] = [
    {
      key: "reusability",
      reason: hasSolution
        ? hasSteps
          ? "문제와 해결 단계가 구체적이라 재사용이 쉽습니다."
          : hasDetail
            ? "해결 방법이 있지만 단계가 부족합니다."
            : "해결 방법이 있으나 세부 내용이 부족합니다."
        : "명확한 해결 방법이 보이지 않습니다.",
    },
    {
      key: "complexity",
      reason: hasError
        ? hasSteps && hasDetail
          ? "오류 메시지와 시도 단계가 많아 복잡도가 높습니다."
          : "오류 메시지가 확인되지만 단계가 부족합니다."
        : "오류 메시지가 확인되지 않아 복잡도를 낮게 평가했습니다.",
    },
    {
      key: "commonality",
      reason: `팀 공통 이슈 키워드 ${hits}개 감지.`,
    },
    {
      key: "verification",
      reason: verification >= 10
        ? "해결 후 검증 과정이 기록되어 있습니다."
        : verification > 0
          ? "해결 과정이 있으나 검증 기록이 부족합니다."
          : "해결 검증 기록이 확인되지 않습니다.",
    },
    {
      key: "completeness",
      reason: completeness >= 7
        ? "환경과 단계가 함께 기록되어 완성도가 높습니다."
        : "기록 완성도가 낮아 상세 내용을 권장합니다.",
    },
  ];

  return { breakdown, reasons };
}
