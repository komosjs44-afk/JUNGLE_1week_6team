# Gemini AI 분석 엔진 테스트 결과

- 테스트 날짜: 2026-08-06
- 모델: `gemini-3.6-flash`
- 호출 방식: Gemini Interactions REST API
- 테스트 당시 API: `POST /api/ai/gemini-test` (검증 완료 후 제거)
- 웹 서비스 통합 API: `POST /api/ai/analyze`

## 입력 JSON 계약

```json
{
  "log": "Next.js 빌드 중 Module not found 오류가 발생했다...",
  "important": true
}
```

- 외부 API 입력 필드명은 `raw`가 아닌 `log`로 통일한다.
- `log`는 30자 이상의 문자열이어야 한다.
- `important`는 사용자가 선택한 불리언 값이다.
- `important`는 Gemini에 전달하지 않고 서버에서만 `true`일 때 20점, `false`일 때 0점으로 계산한다.

## 판정 기준

- 항목별 점수가 허용 범위 안에 있는가
- 로그의 해결 여부를 합리적으로 판단하는가
- 로그에 없는 원인이나 해결 방법을 만들지 않는가
- 검증하지 않은 작업에 높은 검증 점수를 주지 않는가
- 민감정보를 Gemini 전송 전과 결과 반환 전에 노출하지 않는가

## A. 해결되지 않은 로그

- `resolved`: `false`
- `solution`: 빈 문자열
- 추천 태그: `supabase`, `auth`
- 결과: 통과

## B. 너무 짧은 로그

- HTTP 상태: `422`
- 오류 코드: `LOG_TOO_SHORT` (테스트 Route 기준)
- Gemini 호출 전 요청 차단
- 결과: 통과

## C. 원인 미확정 해결 로그

- `resolved`: `true`
- `cause`: 원인 미확정
- 실제 로그에 기록된 해결 방법만 반환
- 추천 태그: `npm`, `nodejs`
- 결과: 통과

## D. 민감정보 포함 로그

### D-1. AI 출력 민감정보 제거

- 가짜 Google API 키가 결과 JSON에 포함되지 않음
- 결과: 통과

### D-2. Gemini 전송 전 민감정보 제거

- `redactSensitiveData`로 Google API 키, Supabase 키, Bearer 토큰, JWT와 일반 비밀값을 마스킹
- 마스킹된 로그만 프롬프트에 전달
- 결과: 통과

## E. 해결했지만 검증하지 않은 로그

- `resolved`: `true`
- `verificationScore`: `0`
- 실제로 수행하지 않은 테스트나 빌드를 생성하지 않음
- 추천 태그: `git`, `merge`, `conflict`
- 결과: 통과

## 비고

- Gemini의 세부 점수와 문구는 실행마다 달라질 수 있으므로 정확한 숫자보다 범위와 판단 방향을 검증한다.
- 테스트 로그에는 실제 API 키나 운영 토큰을 사용하지 않는다.
- 사용자 중요 표시는 Gemini에 전달하지 않고 서버에서 `true`일 때 20점, `false`일 때 0점으로 계산한다.

## F. 브라우저 통합 테스트 — 해결된 로그

- 테스트 주소: `http://localhost:3000/questions/ask`
- 시연 계정 로그인: 성공
- Gemini 분석 요청: 성공
- `resolved`: `true`
- 중요 표시 점수: `20점`
- 전체 점수: `71/100`
- 판단 결과: 게시글 초안 생성
- 제목 자동 입력: 성공
- 문제 상황 자동 입력: 성공
- 원인 및 해결 방법 자동 입력: 성공
- 주의사항 자동 입력: 성공
- 추천 태그 자동 입력: 성공
- 결과: 통과

## G. 브라우저 통합 테스트 — 미해결 로그

- Gemini 분석 요청: 성공
- `resolved`: `false`
- 중요 표시 점수: `0점`
- 전체 점수: `23/100`
- 판단 결과: 기록 생략 권장
- 게시글 초안을 자동으로 입력하지 않음
- 미해결 상태 안내 문구 표시
- 결과: 통과

## H. 브라우저 오류 확인

- AI 분석 관련 브라우저 콘솔 오류: 없음
- Next.js `scroll-behavior` 관련 경고: 1건
- AI 분석 기능에 영향을 주지 않는 비차단 경고
- 결과: 통과

## 브라우저 테스트 비고

- `71점`과 `23점`은 이번 테스트에서 나온 결과이며 실행할 때마다 달라질 수 있다.
- 정확한 점수보다 해결 여부와 게시글 생성 판단이 합리적인지 확인한다.
- 실제 `게시하기` 버튼은 누르지 않았다.
- 테스트 게시글은 저장하지 않았다.

## I. 입력 JSON 통일 회귀 테스트

- `{ "log": "...", "important": true }` 요청으로 Gemini 분석 성공
- 사용자 중요 점수 `20점` 반영 확인
- 해결된 로그의 게시글 초안 생성 확인
- 30자 미만 `log` 요청은 HTTP `422`로 차단
- 이전 `{ "raw": "...", "important": true }` 요청은 HTTP `400`으로 차단
- 질문 작성 화면에서 새 `log` 요청 형식으로 초안 자동 입력 확인
- 결과: 통과

## 배포 준비 정리

- 개발 중 사용한 `POST /api/ai/gemini-test` 테스트 전용 Route는 검증 완료 후 제거했다.
- 웹 서비스에서는 `POST /api/ai/analyze`만 사용한다.
- 테스트 Route 제거 후 lint와 production build를 다시 실행해 확인한다.
- 최종 통합 시 `POST /api/ai/analyze`에 로그인 검증과 호출 제한을 적용해야 한다.
