# Gemini AI 분석 엔진 테스트 결과

- 정책 변경일: 2026-08-06
- 모델: `gemini-3.6-flash`
- 호출 방식: Gemini Interactions REST API
- 웹 서비스 API: `POST /api/ai/analyze`

## 입력 JSON 계약

```json
{
  "log": "Next.js 빌드 중 Module not found 오류가 발생했다..."
}
```

- 외부 AI API는 30자 이상 20,000자 이하의 `log`만 받는다.
- 작성자의 중요 표시는 AI 입력과 점수 계산에서 제외한다.
- 중요 표시는 게시글 저장·표시 영역이 담당하며 AI 분석 API의 책임이 아니다.

## AI 평가 기준

| 평가 항목 | JSON 필드 | 배점 |
| --- | --- | ---: |
| 재사용성 | `reusability` | 0~30 |
| 문제 복잡도 | `complexity` | 0~25 |
| 팀 공통성 | `commonality` | 0~20 |
| 해결 검증 | `verification` | 0~15 |
| 기록 완성도 | `completeness` | 0~10 |
| 합계 | `total` | 0~100 |

중요 표시는 위 점수에 포함하지 않는다.

## 공유 권장 기준

| 총점 | API 값 | 안내 |
| --- | --- | --- |
| 70~100 | `share` | 팀 공유 적극 추천 |
| 50~69 | `improve` | 내용을 보완한 뒤 공유 추천 |
| 0~49 | `personal` | 개인 기록으로 저장 권장 |

- 점수와 관계없이 `draft`를 항상 반환한다.
- 게시 여부는 서버나 Gemini가 결정하지 않고 사용자가 결정한다.
- 미해결 로그도 초안을 반환하지만, `status`는 `open`이고 확인되지 않은 해결 방법은 만들지 않는다.

## JSON 검증 기준

- Gemini 구조화 출력에 `AI_ENGINE_RESPONSE_SCHEMA`를 전달한다.
- 모든 필드를 필수로 지정하고 추가 필드를 금지한다.
- 서버에서 필드 이름, 자료형, 점수 범위, 태그 개수를 다시 검증한다.
- 점수 최대치는 각각 30, 25, 20, 15, 10으로 제한한다.
- 태그는 문자열 배열이며 최대 5개다.
- 검증 실패 응답은 `AI_SCHEMA_VALIDATION_ERROR`로 처리한다.

## 예외 처리 기준

| 상황 | HTTP | 오류 코드 |
| --- | ---: | --- |
| JSON 본문 오류 | 400 | `INVALID_JSON` |
| `log` 누락 또는 자료형 오류 | 400 | `INVALID_LOG` |
| 30자 미만 로그 | 422 | `LOG_TOO_SHORT` |
| 20,000자 초과 로그 | 413 | `LOG_TOO_LONG` |
| 환경변수 누락 | 500 | `AI_CONFIGURATION_ERROR` |
| Gemini 인증 실패 | 401/403 | `AI_AUTHENTICATION_ERROR` |
| Gemini 사용량 제한 | 429 | `AI_RATE_LIMITED` |
| Gemini 요청 시간 초과 | 504 | `AI_TIMEOUT` |
| 연결 실패 | 502 | `AI_CONNECTION_ERROR` |
| 비정상 HTTP/빈 응답/JSON/스키마 오류 | 502 | 해당 `AI_*` 오류 코드 |
| 예상하지 못한 서버 오류 | 500 | `AI_INTERNAL_ERROR` |

## 보안 기준

- Gemini 전송 전에 API 키, Supabase 키, Bearer 토큰, JWT와 일반 비밀값을 마스킹한다.
- Gemini 응답을 검증한 후 모든 문자열 필드에 민감정보 마스킹을 한 번 더 적용한다.
- 테스트에는 실제 API 키나 운영 토큰을 사용하지 않는다.
- `.env.local`은 Git에 포함하지 않는다.

## 회귀 테스트 항목

### A. 정상 해결 로그

- HTTP 200
- 다섯 점수가 각각 허용 범위 안에 있음
- 합계가 다섯 점수의 합이며 0~100 범위임
- 점수 구간에 맞는 `recommendation`을 반환함
- `draft`를 반환하고 화면 입력 필드에 반영함

### B. 미해결 로그

- `resolved: false`
- 임의의 해결 방법을 생성하지 않음
- `draft.status: open`
- 점수와 관계없이 `draft`를 반환함

### C. 짧거나 너무 긴 로그

- 30자 미만: HTTP 422와 `LOG_TOO_SHORT`
- 20,000자 초과: HTTP 413과 `LOG_TOO_LONG`
- 두 경우 모두 Gemini 호출 전에 차단

### D. 원인 미확정 로그

- 로그에서 원인을 확인할 수 없으면 `cause: 원인 미확정`
- 로그에 기록된 사실만 초안에 포함

### E. 민감정보 포함 로그

- Gemini 전송 전 민감정보 제거
- 결과 JSON 반환 전 민감정보 재검사 및 제거

### F. 해결했지만 검증하지 않은 로그

- 수행하지 않은 테스트나 빌드를 생성하지 않음
- `verification` 점수의 방향이 낮게 판단되는지 확인

## 2026-08-06 새 정책 회귀 테스트 결과

### 정상 해결 로그

- HTTP 200
- `resolved: true`
- 점수: 재사용성 20, 복잡도 5, 팀 공통성 18, 해결 검증 15, 기록 완성도 9
- 서버 합계와 직접 계산한 합계가 모두 67점으로 일치
- `recommendation: improve`
- `draft.status: solved`
- 해결 방법이 포함된 초안 반환
- 결과: 통과

### 미해결 로그

- HTTP 200
- `resolved: false`
- 화면 테스트 점수: 28/100
- `recommendation: personal`
- 점수와 관계없이 초안 반환
- `draft.status: open`
- `cause: 원인 미확정`
- `solution`: 빈 문자열
- 화면의 해결 상태가 `미해결`로 자동 변경
- 결과: 통과

### 입력 오류

- 잘못된 JSON: HTTP 400, `INVALID_JSON`
- 이전 `raw` 필드: HTTP 400, `INVALID_LOG`
- 30자 미만: HTTP 422, `LOG_TOO_SHORT`
- 20,000자 초과: HTTP 413, `LOG_TOO_LONG`
- 결과: 통과

### 브라우저 통합

- 중요 표시 `+20` 문구 제거 확인
- 새 5개 점수와 공유 권장 문구 표시 확인
- 점수와 관계없이 초안 자동 입력 확인
- 미해결 초안에 해결 방법이 생성되지 않는 것 확인
- 실제 게시 버튼은 누르지 않음
- 결과: 통과

### 자동 회귀 테스트

- 실행 명령: `npm run test:ai`
- 점수 최대 합계 100점 확인
- 공유 권장 임계값 70점·50점 확인
- 정상 JSON 스키마 통과 확인
- 범위 초과 점수와 추가 필드 차단 확인
- 민감정보 패턴 마스킹 확인
- Mock 로그 25개와 필수 경계 사례 포함 여부 확인
- 총 6개 테스트 통과

## 배포 준비

- 개발용 `POST /api/ai/gemini-test` Route는 제거된 상태다.
- 웹 서비스는 `POST /api/ai/analyze`만 사용한다.
- 최종 통합 시 로그인 검증과 사용자별 호출 제한을 적용한다.
- 정책 변경 후 lint, production build, API와 실제 화면 회귀 테스트를 다시 실행한다.
- 평가 설계 근거는 `docs/ai-evaluation-rationale.md`에 기록한다.
- 테스트용 로그 25개는 `lib/ai/fixtures/development-logs.ts`에서 관리한다.
