import assert from "node:assert/strict";
import test from "node:test";

import { DEVELOPMENT_LOG_FIXTURES } from "../lib/ai/fixtures/development-logs";
import { calculateScore, getShareRecommendation } from "../lib/ai/policy";
import { consumeAiRateLimit } from "../lib/ai/rate-limit-core";
import { buildAiDraftResponse } from "../lib/ai/response";
import { redactSensitiveData } from "../lib/ai/redact";
import { isAiEngineResult } from "../lib/ai/schema";
import type { AiEngineResult } from "../lib/ai/types";

const VALID_RESULT: AiEngineResult = {
  resolved: true,
  reusabilityScore: 30,
  complexityScore: 25,
  commonalityScore: 20,
  verificationScore: 15,
  completenessScore: 10,
  scoreReasons: {
    reusability: "재사용 가능",
    complexity: "복잡한 원인 분석",
    commonality: "팀에서 반복 가능",
    verification: "빌드로 검증",
    completeness: "필수 과정 기록",
  },
  title: "테스트 제목",
  summary: "테스트 요약",
  problem: "문제 상황",
  environment: "Next.js",
  errorMessage: "Module not found",
  cause: "잘못된 import",
  attempts: "참조 위치 검색",
  solution: "import 제거",
  warning: "다른 참조도 확인",
  tags: ["nextjs"],
};

test("다섯 평가 항목의 최대 합계는 100점이다", () => {
  assert.deepEqual(calculateScore(VALID_RESULT), {
    reusability: 30,
    complexity: 25,
    commonality: 20,
    verification: 15,
    completeness: 10,
    total: 100,
  });
});

test("공유 권장 임계값은 70점과 50점이다", () => {
  assert.equal(getShareRecommendation(100), "share");
  assert.equal(getShareRecommendation(70), "share");
  assert.equal(getShareRecommendation(69), "improve");
  assert.equal(getShareRecommendation(50), "improve");
  assert.equal(getShareRecommendation(49), "personal");
  assert.equal(getShareRecommendation(0), "personal");
});

test("정상적인 Gemini 결과는 스키마 검증을 통과한다", () => {
  assert.equal(isAiEngineResult(VALID_RESULT), true);
});

test("점수 범위를 벗어나거나 추가 필드가 있으면 거부한다", () => {
  assert.equal(
    isAiEngineResult({ ...VALID_RESULT, reusabilityScore: 31 }),
    false,
  );
  assert.equal(
    isAiEngineResult({ ...VALID_RESULT, unexpected: true }),
    false,
  );
});

test("민감정보 패턴을 마스킹한다", () => {
  const redacted = redactSensitiveData(
    "api_key=AIzaFAKEFAKEFAKE Bearer TEST_TOKEN_ONLY_123456789",
  );

  assert.equal(redacted.includes("AIzaFAKEFAKEFAKE"), false);
  assert.equal(redacted.includes("TEST_TOKEN_ONLY_123456789"), false);
  assert.equal(redacted.includes("[REDACTED]"), true);
});

test("Mock 로그는 20~30개이며 필수 경계 사례를 포함한다", () => {
  assert.equal(DEVELOPMENT_LOG_FIXTURES.length, 25);
  assert.equal(
    DEVELOPMENT_LOG_FIXTURES.some(
      (fixture) => fixture.expected.resolved === false,
    ),
    true,
  );
  assert.equal(
    DEVELOPMENT_LOG_FIXTURES.some(
      (fixture) => fixture.expected.containsSensitiveData === true,
    ),
    true,
  );
  assert.equal(
    DEVELOPMENT_LOG_FIXTURES.some(
      (fixture) => fixture.expected.httpStatus === 422,
    ),
    true,
  );
});

test("사용자별 AI 호출 제한은 한도와 시간 창을 적용한다", () => {
  const store = new Map();
  const options = { now: 1_000, maxRequests: 2, windowMs: 10_000 };

  assert.deepEqual(consumeAiRateLimit(store, "user-a", options), {
    allowed: true,
    limit: 2,
    remaining: 1,
    resetAt: 11_000,
  });
  assert.equal(
    consumeAiRateLimit(store, "user-a", options).allowed,
    true,
  );
  assert.equal(
    consumeAiRateLimit(store, "user-a", options).allowed,
    false,
  );
  assert.equal(
    consumeAiRateLimit(store, "user-b", options).allowed,
    true,
  );
  assert.equal(
    consumeAiRateLimit(store, "user-a", {
      ...options,
      now: 11_000,
    }).allowed,
    true,
  );
});

test("미해결 로그도 open 상태의 안전한 초안을 반환한다", () => {
  const response = buildAiDraftResponse({
    ...VALID_RESULT,
    resolved: false,
    solution: "",
    tags: [" NextJS ", "nextjs", "AUTH"],
  });

  assert.equal(response.analysis.resolved, false);
  assert.equal(response.draft.status, "open");
  assert.equal(response.draft.solution, "");
  assert.deepEqual(response.draft.tags, ["nextjs", "auth"]);
  assert.equal("important" in response.analysis.score, false);
});
