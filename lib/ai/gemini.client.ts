import "server-only";

import {
  AI_ENGINE_RESPONSE_SCHEMA,
  isAiEngineResult,
} from "./schema";
import { buildDevelopmentLogPrompt } from "./prompt";
import { redactSensitiveData } from "./redact";
import type { AiEngineResult } from "./types";

const GEMINI_MODEL = "gemini-3.6-flash";

interface InteractionTextContent {
  type?: string;
  text?: string;
}

interface InteractionStep {
  type?: string;
  status?: string;
  content?: InteractionTextContent[];
}

interface InteractionApiResponse {
  status?: string;
  steps?: InteractionStep[];

  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

export class GeminiApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = "GeminiApiError";
  }
}

function getRequiredEnvironmentVariable(
  name: "AI_API_URL" | "AI_API_KEY",
): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new GeminiApiError(
      `${name} 환경변수가 설정되지 않았습니다.`,
      500,
      "AI_CONFIGURATION_ERROR",
    );
  }

  return value;
}

function extractOutputText(
  response: InteractionApiResponse,
): string {
  const outputSteps =
    response.steps?.filter(
      (step) => step.type === "model_output",
    ) ?? [];

  return outputSteps
    .flatMap((step) => step.content ?? [])
    .filter(
      (content) =>
        content.type === "text" &&
        typeof content.text === "string",
    )
    .map((content) => content.text ?? "")
    .join("")
    .trim();
}

function redactResult(result: AiEngineResult): AiEngineResult {
  return {
    ...result,
    scoreReasons: {
      reusability: redactSensitiveData(result.scoreReasons.reusability),
      complexity: redactSensitiveData(result.scoreReasons.complexity),
      commonality: redactSensitiveData(result.scoreReasons.commonality),
      verification: redactSensitiveData(result.scoreReasons.verification),
      completeness: redactSensitiveData(result.scoreReasons.completeness),
    },
    title: redactSensitiveData(result.title),
    summary: redactSensitiveData(result.summary),
    problem: redactSensitiveData(result.problem),
    environment: redactSensitiveData(result.environment),
    errorMessage: redactSensitiveData(result.errorMessage),
    cause: redactSensitiveData(result.cause),
    attempts: redactSensitiveData(result.attempts),
    solution: redactSensitiveData(result.solution),
    warning: redactSensitiveData(result.warning),
    tags: result.tags.map(redactSensitiveData),
  };
}

export async function analyzeDevelopmentLogWithGemini(
  log: string,
): Promise<AiEngineResult> {
  const apiUrl =
    getRequiredEnvironmentVariable("AI_API_URL");

  const apiKey =
    getRequiredEnvironmentVariable("AI_API_KEY");

  const sanitizedLog =
    redactSensitiveData(log);

  const prompt =
    buildDevelopmentLogPrompt(sanitizedLog);

  let response: Response;

  try {
    response = await fetch(apiUrl, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },

      body: JSON.stringify({
        model: GEMINI_MODEL,
        input: prompt,

        // 현재 요청과 결과를 나중에 다시 조회할 필요가
        // 없으므로 Gemini 측에 저장하지 않습니다.
        store: false,

        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: AI_ENGINE_RESPONSE_SCHEMA,
        },
      }),

      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    ) {
      throw new GeminiApiError(
        "Gemini API 요청 시간이 초과되었습니다.",
        504,
        "AI_TIMEOUT",
      );
    }

    throw new GeminiApiError(
      "Gemini API에 연결할 수 없습니다.",
      502,
      "AI_CONNECTION_ERROR",
    );
  }

  let responseBody: InteractionApiResponse;

  try {
    responseBody =
      (await response.json()) as InteractionApiResponse;
  } catch {
    throw new GeminiApiError(
      "Gemini API 응답을 JSON으로 읽을 수 없습니다.",
      502,
      "AI_INVALID_HTTP_RESPONSE",
    );
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new GeminiApiError(
        "Gemini API 사용량 제한에 도달했습니다.",
        429,
        "AI_RATE_LIMITED",
      );
    }

    if (
      response.status === 401 ||
      response.status === 403
    ) {
      throw new GeminiApiError(
        "Gemini API 키를 확인해 주세요.",
        response.status,
        "AI_AUTHENTICATION_ERROR",
      );
    }

    throw new GeminiApiError(
      responseBody.error?.message ??
        `Gemini API 요청이 실패했습니다. 상태 코드: ${response.status}`,
      502,
      "AI_REQUEST_FAILED",
    );
  }

  const outputText = extractOutputText(responseBody);

  if (!outputText) {
    throw new GeminiApiError(
      "Gemini가 빈 분석 결과를 반환했습니다.",
      502,
      "AI_EMPTY_RESPONSE",
    );
  }

  let parsedResult: unknown;

  try {
    parsedResult = JSON.parse(outputText);
  } catch {
    throw new GeminiApiError(
      "Gemini 분석 결과가 올바른 JSON이 아닙니다.",
      502,
      "AI_JSON_PARSE_ERROR",
    );
  }

  if (!isAiEngineResult(parsedResult)) {
    throw new GeminiApiError(
      "Gemini 분석 결과가 약속한 JSON 형식과 일치하지 않습니다.",
      502,
      "AI_SCHEMA_VALIDATION_ERROR",
    );
  }

  return redactResult(parsedResult);
}
