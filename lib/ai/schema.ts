import type { AiEngineResult } from "./types";

/**
 * Gemini 구조화 출력에 전달하는 JSON Schema입니다.
 *
 * Gemini가 아래 형식에 맞는 JSON을 반환하도록 강제합니다.
 */
export const AI_ENGINE_RESPONSE_SCHEMA = {
  type: "object",

  properties: {
    resolved: {
      type: "boolean",
      description:
        "개발 로그에 실제 해결 과정과 해결 결과가 기록되어 있는지 여부",
    },

    reusabilityScore: {
      type: "integer",
      minimum: 0,
      maximum: 30,
      description:
        "다른 개발자가 해결 과정을 재사용할 수 있는 정도",
    },

    complexityScore: {
      type: "integer",
      minimum: 0,
      maximum: 25,
      description:
        "문제의 원인 분석과 해결 과정의 복잡성",
    },

    commonalityScore: {
      type: "integer",
      minimum: 0,
      maximum: 20,
      description:
        "팀 프로젝트에서 같은 문제가 반복될 가능성",
    },

    verificationScore: {
      type: "integer",
      minimum: 0,
      maximum: 15,
      description:
        "테스트, 빌드, 재실행 등을 통해 해결을 검증한 정도",
    },

    completenessScore: {
      type: "integer",
      minimum: 0,
      maximum: 10,
      description:
        "문제, 원인, 시도, 해결 과정이 충분히 작성된 정도",
    },

    scoreReasons: {
      type: "object",

      properties: {
        reusability: {
          type: "string",
          description: "재사용성 점수의 구체적인 근거",
        },

        complexity: {
          type: "string",
          description: "복잡성 점수의 구체적인 근거",
        },

        commonality: {
          type: "string",
          description: "팀 공통성 점수의 구체적인 근거",
        },

        verification: {
          type: "string",
          description: "검증 점수의 구체적인 근거",
        },

        completeness: {
          type: "string",
          description: "기록 완성도 점수의 구체적인 근거",
        },
      },

      required: [
        "reusability",
        "complexity",
        "commonality",
        "verification",
        "completeness",
      ],

      additionalProperties: false,
    },

    title: {
      type: "string",
      description: "개발 트러블슈팅 게시글 제목",
    },

    summary: {
      type: "string",
      description: "문제와 해결 결과에 대한 간단한 요약",
    },

    problem: {
      type: "string",
      description: "개발 중 발생한 문제 상황",
    },

    environment: {
      type: "string",
      description:
        "로그에서 확인할 수 있는 프레임워크, 라이브러리, 버전, OS 등의 환경",
    },

    errorMessage: {
      type: "string",
      description: "로그에 포함된 실제 오류 메시지",
    },

    cause: {
      type: "string",
      description: "로그에서 확인할 수 있는 오류 원인",
    },

    attempts: {
      type: "string",
      description: "최종 해결 전에 시도한 방법",
    },

    solution: {
      type: "string",
      description: "실제로 성공한 최종 해결 방법",
    },

    warning: {
      type: "string",
      description: "해결 방법을 적용할 때 주의할 점",
    },

    tags: {
      type: "array",
      description:
        "관련 기술 태그. 소문자 영문으로 작성하고 최대 5개로 제한",

      items: {
        type: "string",
      },

      maxItems: 5,
    },
  },

  required: [
    "resolved",
    "reusabilityScore",
    "complexityScore",
    "commonalityScore",
    "verificationScore",
    "completenessScore",
    "scoreReasons",
    "title",
    "summary",
    "problem",
    "environment",
    "errorMessage",
    "cause",
    "attempts",
    "solution",
    "warning",
    "tags",
  ],

  additionalProperties: false,
} as const;

function isIntegerInRange(
  value: unknown,
  minimum: number,
  maximum: number,
): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= minimum &&
    value <= maximum
  );
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function hasExactKeys(
  value: Record<string, unknown>,
  expectedKeys: readonly string[],
): boolean {
  const actualKeys = Object.keys(value);

  return (
    actualKeys.length === expectedKeys.length &&
    expectedKeys.every((key) => key in value)
  );
}

/**
 * Gemini가 반환한 값을 서버에서 한 번 더 검사합니다.
 *
 * JSON Schema는 Gemini의 출력 형식을 제한하지만,
 * 서버에서도 실제 값을 검증해야 안전합니다.
 */
export function isAiEngineResult(
  value: unknown,
): value is AiEngineResult {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const result = value as Record<string, unknown>;

  if (
    !hasExactKeys(result, [
      "resolved",
      "reusabilityScore",
      "complexityScore",
      "commonalityScore",
      "verificationScore",
      "completenessScore",
      "scoreReasons",
      "title",
      "summary",
      "problem",
      "environment",
      "errorMessage",
      "cause",
      "attempts",
      "solution",
      "warning",
      "tags",
    ])
  ) {
    return false;
  }

  if (typeof result.resolved !== "boolean") {
    return false;
  }

  if (!isIntegerInRange(result.reusabilityScore, 0, 30)) {
    return false;
  }

  if (!isIntegerInRange(result.complexityScore, 0, 25)) {
    return false;
  }

  if (!isIntegerInRange(result.commonalityScore, 0, 20)) {
    return false;
  }

  if (!isIntegerInRange(result.verificationScore, 0, 15)) {
    return false;
  }

  if (!isIntegerInRange(result.completenessScore, 0, 10)) {
    return false;
  }

  if (
    typeof result.scoreReasons !== "object" ||
    result.scoreReasons === null ||
    Array.isArray(result.scoreReasons)
  ) {
    return false;
  }

  const reasons = result.scoreReasons as Record<
    string,
    unknown
  >;

  if (
    !hasExactKeys(reasons, [
      "reusability",
      "complexity",
      "commonality",
      "verification",
      "completeness",
    ])
  ) {
    return false;
  }

  if (
    !isString(reasons.reusability) ||
    !isString(reasons.complexity) ||
    !isString(reasons.commonality) ||
    !isString(reasons.verification) ||
    !isString(reasons.completeness)
  ) {
    return false;
  }

  const requiredStringFields = [
    "title",
    "summary",
    "problem",
    "environment",
    "errorMessage",
    "cause",
    "attempts",
    "solution",
    "warning",
  ];

  if (
    !requiredStringFields.every((field) =>
      isString(result[field]),
    )
  ) {
    return false;
  }

  if (
    !Array.isArray(result.tags) ||
    result.tags.length > 5 ||
    !result.tags.every(isString)
  ) {
    return false;
  }

  return true;
}
