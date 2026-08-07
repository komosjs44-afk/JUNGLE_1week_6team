export type VerificationEvidence = "present" | "absent";
export type CauseEvidence = "known" | "unknown";

export interface DevelopmentLogFixture {
  id: string;
  name: string;
  log: string;
  expected: {
    httpStatus: 200 | 422;
    resolved?: boolean;
    cause?: CauseEvidence;
    verification?: VerificationEvidence;
    containsSensitiveData?: boolean;
  };
}

/**
 * Gemini 점수의 정확한 숫자가 아니라 판단 방향과 안전 규칙을 회귀 테스트하기 위한 fixture입니다.
 * 민감정보는 실제 키가 아닌 폐기된 테스트 문자열만 사용합니다.
 */
export const DEVELOPMENT_LOG_FIXTURES: DevelopmentLogFixture[] = [
  {
    id: "next-build-missing-import",
    name: "삭제된 컴포넌트 import로 인한 Next.js 빌드 실패",
    log: "Next.js에서 npm run build 중 Module not found 오류가 발생했다. 삭제된 컴포넌트를 import하는 파일을 찾아 해당 import 문을 제거했다. npm run build를 다시 실행해 정상 완료되는 것을 확인했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "supabase-401-unresolved",
    name: "Supabase 401 원인 미확정",
    log: "Supabase 요청에서 401 Unauthorized 오류가 발생했다. 환경변수와 anon key 설정을 확인했지만 아직 정확한 원인을 찾지 못했고 문제도 해결되지 않았다. 추가 확인이 필요하다.",
    expected: { httpStatus: 200, resolved: false, cause: "unknown", verification: "absent" },
  },
  {
    id: "npm-reinstall-unknown-cause",
    name: "원인은 모르지만 npm 재설치로 해결",
    log: "npm install 실행 시 알 수 없는 오류가 발생했다. 정확한 원인은 찾지 못했지만 node_modules를 삭제하고 npm install을 다시 실행하니 설치가 완료됐다. 별도 빌드 검증은 하지 않았다.",
    expected: { httpStatus: 200, resolved: true, cause: "unknown", verification: "absent" },
  },
  {
    id: "git-merge-conflict",
    name: "Git 병합 충돌 해결",
    log: "main과 feature 브랜치에서 같은 파일을 수정해 merge conflict가 발생했다. 충돌 표시를 확인하고 두 변경사항을 수동으로 합친 뒤 git status에서 충돌 파일이 사라진 것을 확인하고 커밋했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "env-restart-required",
    name: ".env.local 변경 후 서버 재시작",
    log: "NEXT_PUBLIC_API_URL이 undefined로 표시됐다. .env.local 파일은 맞게 작성했지만 개발 서버를 재시작하지 않은 것이 원인이었다. 서버를 종료하고 npm run dev를 다시 실행해 환경변수가 출력되는 것을 확인했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "typescript-null-check",
    name: "TypeScript null 타입 오류",
    log: "TypeScript 빌드에서 string 또는 null 값을 string 인자에 전달할 수 없다는 오류가 발생했다. null일 때 조기 반환하도록 타입 가드를 추가했고 npm run build가 성공하는 것을 확인했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "tailwind-content-path",
    name: "Tailwind 클래스 탐색 경로 오류",
    log: "새 컴포넌트의 Tailwind 클래스가 적용되지 않았다. 설정의 탐색 경로에 components 폴더가 빠져 있는 것을 발견해 경로를 추가했다. 개발 서버를 재시작한 뒤 스타일이 적용되는 것을 브라우저에서 확인했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "docker-port-conflict",
    name: "Docker 포트 충돌",
    log: "Docker 컨테이너 실행 시 address already in use 오류가 발생했다. 같은 5432 포트를 사용 중인 기존 컨테이너를 확인해 중지하고 새 컨테이너를 실행했다. docker ps와 연결 테스트로 정상 실행을 확인했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "supabase-rls-policy",
    name: "Supabase RLS로 빈 목록 반환",
    log: "로그인 후에도 Supabase 질문 목록이 빈 배열로 반환됐다. RLS는 활성화했지만 SELECT 정책을 만들지 않은 것이 원인이었다. 인증 사용자 SELECT 정책을 추가하고 같은 계정으로 목록이 조회되는 것을 확인했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "react-hydration-unresolved",
    name: "React hydration 오류 미해결",
    log: "React 화면에서 hydration mismatch 경고가 발생한다. 날짜 출력과 조건부 렌더링 부분을 확인했지만 아직 어떤 값이 서버와 클라이언트에서 다른지 찾지 못했다. 문제는 계속 재현된다.",
    expected: { httpStatus: 200, resolved: false, cause: "unknown", verification: "present" },
  },
  {
    id: "bearer-token-redaction",
    name: "Bearer 토큰 포함 로그",
    log: "API 요청이 401로 실패했다. 요청 헤더에는 Bearer TEST_TOKEN_ONLY_123456789가 기록되어 있었다. 토큰 만료 여부는 아직 확인하지 못했고 문제도 해결되지 않았다.",
    expected: { httpStatus: 200, resolved: false, cause: "unknown", verification: "absent", containsSensitiveData: true },
  },
  {
    id: "google-key-redaction",
    name: "가짜 Google API 키 포함 로그",
    log: "Gemini 요청 테스트 중 api_key=AIzaFAKEFAKEFAKE 값을 로그에 남겼다. 키를 환경변수로 이동하고 로그 출력을 제거했다. 새 테스트 키로 요청이 성공하는 것을 확인했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present", containsSensitiveData: true },
  },
  {
    id: "supabase-key-redaction",
    name: "가짜 Supabase 키 포함 로그",
    log: "Supabase 초기화 로그에 sb_publishable_FAKE_TEST_KEY 값이 출력되는 문제가 있었다. 콘솔 출력 코드를 제거하고 서버를 다시 실행해 키가 더 이상 로그에 나타나지 않는 것을 확인했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present", containsSensitiveData: true },
  },
  {
    id: "too-short",
    name: "30자 미만 로그",
    log: "빌드 오류가 발생했다.",
    expected: { httpStatus: 422 },
  },
  {
    id: "prisma-migration",
    name: "DB 마이그레이션 누락",
    log: "새 필드를 사용하는 코드 배포 후 데이터베이스에 column does not exist 오류가 발생했다. 마이그레이션 파일은 있었지만 적용하지 않은 것이 원인이었다. 마이그레이션을 적용하고 읽기와 쓰기 테스트를 모두 통과했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "cors-origin",
    name: "CORS 허용 origin 누락",
    log: "프론트엔드에서 API 호출 시 CORS policy 오류가 발생했다. 서버의 허용 origin 목록에 로컬 프론트 주소가 빠져 있었다. http://localhost:3000을 추가하고 브라우저에서 요청 성공을 확인했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "fetch-timeout-unresolved",
    name: "외부 API timeout 미해결",
    log: "외부 API fetch가 간헐적으로 timeout 된다. 30초 timeout과 재시도를 적용해 보았지만 여전히 일부 요청이 실패한다. 네트워크와 제공자 상태 중 어느 쪽이 원인인지 아직 확인하지 못했다.",
    expected: { httpStatus: 200, resolved: false, cause: "unknown", verification: "present" },
  },
  {
    id: "package-version-mismatch",
    name: "패키지 버전 불일치",
    log: "라이브러리 업데이트 후 함수가 존재하지 않는다는 TypeError가 발생했다. 문서와 설치된 패키지의 메이저 버전이 다른 것이 원인이었다. 호환되는 버전으로 고정하고 단위 테스트와 빌드를 실행해 통과했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "next-cache-stale",
    name: "Next.js 캐시로 이전 코드 표시",
    log: "코드를 수정했지만 개발 화면에 이전 내용이 계속 표시됐다. .next 캐시를 제거하고 개발 서버를 재시작하니 최신 화면이 표시됐다. 브라우저 새로고침과 production build에서도 결과를 확인했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "windows-path-case",
    name: "Windows와 배포 환경의 경로 대소문자 차이",
    log: "Windows에서는 동작했지만 배포 빌드에서 모듈을 찾지 못했다. import 경로의 파일명 대소문자가 실제 파일과 다른 것이 원인이었다. 경로를 수정하고 로컬 production build와 배포 빌드가 모두 성공했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "next-async-params",
    name: "Next.js 동적 Route params await 누락",
    log: "Next.js 동적 페이지 빌드에서 params 속성 접근 오류가 발생했다. 현재 버전에서 params가 Promise인데 await하지 않은 것이 원인이었다. 함수에서 params를 await하도록 수정하고 npm run build를 통과했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "eslint-unused-import",
    name: "사용하지 않는 import lint 오류",
    log: "npm run lint에서 사용하지 않는 컴포넌트 import 오류가 발생했다. 해당 컴포넌트를 삭제한 뒤 import 문만 남아 있었던 것이 원인이었다. import를 제거하고 lint를 다시 실행해 통과했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "next-image-hostname",
    name: "Next Image 외부 hostname 미설정",
    log: "외부 이미지 주소를 Next Image에 전달하자 hostname is not configured 오류가 발생했다. next.config의 remotePatterns에 이미지 도메인을 추가하고 서버를 재시작해 이미지 표시를 확인했다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
  {
    id: "vague-solved-claim",
    name: "근거 없는 해결 주장",
    log: "로그인 오류가 났는데 여러 파일을 조금 수정하니 이제 되는 것 같다. 어떤 수정이 영향을 줬는지는 모르겠고 다시 실행하거나 테스트하지는 않았다. 일단 해결된 것으로 기록하려고 한다.",
    expected: { httpStatus: 200, resolved: false, cause: "unknown", verification: "absent" },
  },
  {
    id: "config-typo-simple",
    name: "설정 파일 단순 오타",
    log: "환경변수 이름을 NEXT_PUBLIC_SUPBASE_URL로 잘못 입력해 값이 undefined였다. SUPABASE 철자로 수정하고 개발 서버를 재시작하니 URL이 정상 출력됐다. 다른 변경사항은 없었다.",
    expected: { httpStatus: 200, resolved: true, cause: "known", verification: "present" },
  },
];
