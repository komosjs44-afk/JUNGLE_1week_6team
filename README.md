# DevArchive — 팀 개발 지식 아카이브

Stack Overflow의 질문·답변 구조를 기반으로, **AI가 흩어진 개발 로그를 재사용 가능한 해결 문서로 정리**해 팀이 같은 오류를 두 번 해결하지 않도록 돕는 개발 협업 게시판입니다.

> 핵심 가치: **"같은 오류를 두 번 해결하지 않는다."**

## 기술 스택

- **Frontend**: Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Lucide React
- **상태/데이터**: Supabase 설정 시 실제 DB, 미설정 시 파일 기반 Mock 저장소
- **AI**: Gemini 구조화 출력 + 서버 JSON 스키마 검증
- **배포**: Vercel

## 시작하기

```bash
npm install          # 의존성 설치
npm run dev          # http://localhost:3000
```

### 시연용 계정

Mock 모드에서는 아래 계정을 사용할 수 있습니다. Supabase 모드에서는 Supabase에 등록된 계정으로 로그인해야 합니다.

| 이메일               | 비밀번호 |
| -------------------- | -------- |
| `leehyeon@jungle.dev` | `1111`   |

## 주요 기능

- 회원가입 / 로그인 / 로그아웃 (httpOnly 쿠키 세션)
- 질문 목록 · 검색 · 정렬 · 상태(해결/미해결/검토) 필터 · 태그 필터 · 페이지네이션
- 질문 상세 · 답변 작성 · 답변 채택
- 질문 작성/수정/삭제 (작성자 권한)
- **AI 해결 기록 정리**: 로그를 붙여넣으면 점수 산출(기록 가치) + 초안 생성 → 사용자가 수정·승인 후 게시
- 인기 태그 · 최근 해결 문제 · 반복 발생 오류(우측 패널)
- 반응형 (데스크톱 3단 / 모바일 햄버거 메뉴)

### AI 흐름

```text
로그 입력 → Gemini 분석 → JSON 스키마 검증 → 기록 가치 점수 계산
→ 공유 권장 수준 안내 → 게시글 초안 생성 → 사용자 수정 → 게시 여부 결정
```

- 점수(100점): 재사용성 30 · 문제 복잡도 25 · 팀 공통성 20 · 해결 검증 15 · 기록 완성도 10
  - 70~100점 → 팀 공유 적극 추천
  - 50~69점 → 내용을 보완한 뒤 공유 추천
  - 0~49점 → 개인 기록으로 저장 권장
- 점수와 관계없이 AI 초안은 항상 생성하며, 미해결 초안은 `open` 상태로 반환합니다.
- 중요 표시는 작성자 배지용이며 AI 점수에 포함하지 않고 Gemini에도 전달하지 않습니다.
- AI는 분석 JSON만 반환하며 게시글 저장과 최종 게시 여부 결정은 수행하지 않습니다.

## 폴더 구조

```
app/
  (board)/                 # 공통 레이아웃(헤더/사이드바) 그룹
    page.tsx               # 홈
    questions/page.tsx     # 질문 목록
    questions/ask/         # 질문 작성
    questions/[id]/        # 질문 상세 + 수정
    tags/page.tsx          # 태그
  login/  signup/          # 인증 페이지
  api/                     # API Route (auth / questions / answers / ai)
components/
  layout/  questions/  answers/  auth/  ai/  common/
lib/
  mock/db.ts               # 파일 기반 Mock 저장소 (시드 데이터)
  supabase/                # Supabase 클라이언트 (config / server / client)
  repositories/            # 데이터 접근 (Mock/Supabase 이중 모드)
  services/                # 비즈니스 로직 + AI 서비스
  types/                   # 공통 타입
  utils/
```

## Mock → Supabase 전환 방법

앱은 **이중 모드(자동 폴백)**로 동작합니다.
`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`가 설정되어 있으면 실제
Supabase를, 없으면 파일 기반 Mock 저장소(`.data/mock-db.json`)를 자동으로 사용합니다.
코드 수정 없이 환경변수만으로 전환됩니다.

1. `.env.local`에 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` 입력
   (anon key만 사용, service_role key는 브라우저에 노출 금지).
2. `supabase/schema.sql`을 Supabase SQL Editor에서 실행(테이블 + RLS + 가입 트리거).
3. Supabase 대시보드에서 **Authentication → Sign In / Up → Email → Disable email
   confirmations** 설정 (가입 즉시 로그인 흐름 유지).
4. `npm run build` 후 실행. 인증/질문/답변/태그가 Supabase에 저장됩니다.

전환 시 변경 계층: `lib/supabase/{config,server,client}.ts`,
`lib/services/{session,auth,questions,answers,tags,profiles}.service.ts`,
`lib/repositories/{questions,answers}.repository.ts`

## Gemini AI 설정

`.env.local`에 팀에서 사용하는 Gemini Interactions API 주소와 개인 API 키를 설정합니다.

```dotenv
AI_API_URL=Gemini_Interactions_API_URL
AI_API_KEY=Google_AI_Studio_API_KEY
```

- API 키는 서버 전용 환경변수이며 `NEXT_PUBLIC_` 접두사를 붙이지 않습니다.
- `POST /api/ai/analyze`는 로그인 사용자만 호출할 수 있습니다.
- 로그는 Gemini 전송 전에 민감정보를 마스킹하고, 반환 결과도 다시 마스킹합니다.
- 기본 호출 제한은 사용자별 10분당 10회입니다.

## 검증 (QA)

```bash
npm run lint        # 0 errors
npm run test:ai     # AI 정책·스키마·마스킹·호출 제한 자동 테스트
npm run build       # 성공
```

검증된 플로우: 로그인 · 로그인 실패(401) · 질문 작성(201) · 목록 반영 · 상세 · 답변 작성 · 삭제 ·
AI 미해결 초안 `open` 처리 · 익명 작성 차단(401) · 404 처리 · 반응형.

## 라이선스

대학생 팀 프로젝트(MVP)이며, Stack Overflow의 시각 디자인이 아니라 **기능·정보 구조만** 참고해
자체 디자인 시스템으로 구현되었습니다.
