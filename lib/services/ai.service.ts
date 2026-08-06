import type {
  AiAnalysis,
  AiDraftResponse,
  KnowledgeDraft,
  ScoreBreakdown,
  ScoreReason,
} from "@/lib/types/ai";

export interface DevelopmentLogInput {
  raw: string;
  important: boolean;
}

const COMMON_ISSUE_KEYWORDS = [
  "supabase", "rls", "auth", "git", "merge", "conflict", "npm", "package",
  "build", "deploy", "env", "environment", "next", "tailwind", "eslint",
  "type", "error", "import", "논", "협업", "충돌", "배포", "환경변수",
  "버전", "의존성",
];

/**
 * 기록 가치 점수 계산 (고정 가중치)
 * AI는 '최종 점수'를 임의로 결정하지 않고, 각 항목 점수와 이유만 산출한다.
 * 합산은 서비스 계층의 고정 함수가 수행한다.
 */
export function calculateKnowledgeScore(
  input: DevelopmentLogInput,
): { breakdown: ScoreBreakdown; reasons: ScoreReason[] } {
  const text = input.raw.toLowerCase();

  const hasSolution = /해결|고침|했더니|억지|진행|fix|solved|tersedia|통과|됐|되었|해결책/
    .test(text);
  const hasError = /error|오류|에러|cannot|undefined|conflict|fail|없었|안 됨/.test(text);
  const hasSteps = /1\)|2\)|3\)|4\)|5\)|순서|단계|1\.|2\.|3\./.test(text);
  const hasDetail = text.length > 120;

  const importantScore = input.important ? 20 : 0;

  let reusability = 0;
  if (hasSolution && hasSteps) reusability = 25;
  else if (hasSolution && hasDetail) reusability = 18;
  else if (hasSolution) reusability = 12;

  let complexity = 0;
  if (hasError && hasDetail) complexity = 20;
  else if (hasError) complexity = 14;
  else if (hasDetail) complexity = 10;

  let commonIssue = 0;
  const hits = COMMON_ISSUE_KEYWORDS.filter((k) => text.includes(k)).length;
  commonIssue = Math.min(15, hits * 3);

  let verification = 0;
  if (hasError && hasSolution && /확인|확인했다|성공|됐다|되었다|재시작|다시/.test(text)) {
    verification = 10;
  } else if (hasSolution) {
    verification = 5;
  }

  let novelty = 0;
  if (hits >= 3) novelty = 6;
  else if (hits >= 1) novelty = 10;
  else novelty = 5;

  const breakdown: ScoreBreakdown = {
    important: importantScore,
    reusability,
    complexity,
    commonIssue,
    verification,
    novelty,
    total:
      importantScore + reusability + complexity + commonIssue + verification + novelty,
  };

  const reasons: ScoreReason[] = [
    {
      key: "important",
      reason: input.important
        ? "사용자가 중요한 기록으로 표시했습니다."
        : "사용자의 중요 표시가 없어 0점 처리했습니다.",
    },
    {
      key: "reusability",
      reason: hasSolution
        ? "구체적인 해결 과정과 단계가 있어 재사용 가능성이 높습니다."
        : "명확한 해결 방법이 보이지 않아 재사용성이 낮습니다.",
    },
    {
      key: "complexity",
      reason: hasError
        ? "전형적인 원인이 아닌 오류가 포함되어 있어 복잡도가 있습니다."
        : "단순한 상황으로 보입니다.",
    },
    {
      key: "commonIssue",
      reason: hits > 0
        ? `팀이 자주 겪는 공통 문제 키워드(${hits}개)와 일치합니다.`
        : "공통 문제 키워드와의 일치가 낮습니다.",
    },
    {
      key: "verification",
      reason: hasSolution
        ? "재시도/성공 확인 단서가 있어 검증 수준이 있습니다."
        : "검증 단서가 부족합니다.",
    },
    {
      key: "novelty",
      reason: hits >= 3
        ? "이미 많이 다뤄진 주제 내용이 많아 차별성이 낮습니다."
        : "다른 기록과 차별되는 부분이 있습니다.",
    },
  ];

  return { breakdown, reasons };
}

export function decideDraftAction(
  input: DevelopmentLogInput,
  total: number,
): { resolved: boolean; decision: AiAnalysis["decision"] } {
  const resolved =
    input.important ||
    /해결|고침|됐다|되었다|되더라|fix|solved|성공/.test(input.raw.toLowerCase());

  let decision: AiAnalysis["decision"];
  if (!resolved) {
    decision = "skip";
  } else if (total >= 70) {
    decision = "create";
  } else if (total >= 50) {
    decision = "suggest";
  } else {
    decision = "skip";
  }
  return { resolved, decision };
}

function extractTags(raw: string): string[] {
  const pool = [
    "git", "supabase", "nextjs", "typescript", "env", "npm",
    "tailwind", "deploy", "auth", "rls", "build", "eslint",
  ];
  const tags = pool.filter((t) => raw.toLowerCase().includes(t));
  if (tags.length === 0) tags.push("troubleshooting");
  return [...new Set(tags)];
}

function line(text: string): string {
  return text.trim();
}

/**
 * AI 초안 생성 (Mock).
 * 실제 AI API(팀원 feature/ai-similarity)가 완성되면 이 함수 본문만 교체한다.
 * 반환 타입과 구조는 그대로 유지해야 한다.
 */
export function generateKnowledgeDraft(input: DevelopmentLogInput): {
  analysis: AiAnalysis;
  draft: KnowledgeDraft | null;
} {
  const { breakdown, reasons } = calculateKnowledgeScore(input);
  const { resolved, decision } = decideDraftAction(input, breakdown.total);
  const tags = extractTags(input.raw);

  const analysis: AiAnalysis = {
    resolved,
    score: breakdown,
    reasons,
    decision,
    tags,
  };

  // 점수/해결 여부와 관계없이 AI 초안은 항상 생성한다. 최종 게시 여부는
  // 사용자가 STEP 3에서 검토 후 결정한다 (점수는 권장 문구로만 안내).
  const lines = input.raw
    .split(/\n+/)
    .map(line)
    .filter(Boolean);

  const problemLine = lines.find((l) => /문제|에러|error|안 됨|안돼/.test(l)) ?? lines[0] ?? "";
  const errorLine = lines.find((l) => /error|오류|에러|cannot|undefined|conflict/.test(l)) ?? "";
  const solutionLine =
    lines.find((l) => /해결|고쳤|fiks|fix|했더니|교체|삭제|설치/.test(l)) ?? "";

  const draft: KnowledgeDraft = {
    title:
      problemLine
        .replace(/^[#>\-*\s]+/, "")
        .slice(0, 50) || "개발 중 발생한 오류와 해결 기록",
    summary: `${problemLine.slice(0, 60)} — 해결 과정을 정리한 기록입니다.`,
    problem: problemLine,
    environment: "",
    errorMessage: errorLine,
    cause: "",
    attempts: "",
    solution: solutionLine,
    warning: "",
    tags,
    status: "solved",
  };

  return { analysis, draft };
}

export function analyzeDevelopmentLog(
  input: DevelopmentLogInput,
): AiDraftResponse {
  /*
   * 실제 AI API 호출 지점(Mock 대체 위치):
   * const response = await fetch(process.env.AI_API_URL, {...});
   * 아래의 generateKnowledgeDraft를 실제 응답으로 대체한다.
   * response 검증(타입/범위/필수필드)은 이 함수에서 수행한다.
   */
  return generateKnowledgeDraft(input);
}