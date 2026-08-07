import fs from "node:fs";
import path from "node:path";
import type { Answer, Profile, Project, ProjectMember, Question, Tag, User } from "@/lib/types";
import { calculateKnowledgeScore } from "@/lib/services/knowledge-score.service";

/**
 * 로컬 파일 기반 Mock 저장소
 *
 * Next.js는 라우트(API Route / 페이지)마다 모듈 인스턴스가 분리될 수 있어
 * '인메모리 전역 변수'로는 POST로 만든 데이터가 목록 페이지에 반영되지 않는다.
 * 따라서 질문/답변/프로필을 파일(DATA/mock-db.json)에 동기화해,
 * 서버 인스턴스와 무관하게 항상 같은 데이터에 접근하게 한다.
 *
 * 실제 Supabase가 연결되면 repository 계층만 Supabase 쿼리로 교체하면 되고,
 * 이 파일은 그대로 두면 된다. (기획 문서의 Mock 우선 전략)
 */

export const NOW = Date.now();

export function daysAgo(days: number): string {
  return new Date(NOW - days * 24 * 60 * 60 * 1000).toISOString();
}

export function hoursAgo(hours: number): string {
  return new Date(NOW - hours * 60 * 60 * 1000).toISOString();
}

export const seedProfiles: Profile[] = [
  { id: "u1", name: "전이현", createdAt: daysAgo(120) },
  { id: "u2", name: "김도현", createdAt: daysAgo(118) },
  { id: "u3", name: "박서연", createdAt: daysAgo(115) },
  { id: "u4", name: "이준호", createdAt: daysAgo(100) },
  { id: "u5", name: "최민재", createdAt: daysAgo(90) },
  { id: "u6", name: "정아린", createdAt: daysAgo(60) },
];

const seedQuestionsBase: Omit<Question, "valueScore" | "important">[] = [
  {
    id: "q1",
    authorId: "u1",
    title: "Git 브랜치 병합 충돌: main과 develop 양쪽에서 수정된 파일 해결 방법",
    summary:
      "main과 develop에서 같은 파일을 수정해 병합 충돌이 발생했습니다. 충돌 마커를 수동으로 정리하고 팀 브랜치 전략을 정리했습니다.",
    problem:
      "feature/ai-similarity 브랜치에서 ai.service.ts를 수정하고, 동시에 feature/web-core에서도 같은 파일을 수정한 뒤 develop으로 병합하면서 충돌이 발생했다.",
    environment: "Git 2.53, GitHub 브랜치 전략: main / develop / feature",
    errorMessage:
      "Auto-merging lib/services/ai.service.ts\nCONFLICT (content): Merge conflict in lib/services/ai.service.ts",
    cause:
      "두 브랜치가 같은 파일의 같은 영역(analyzeDevelopmentLog 함수 시그니처)을 서로 다르게 변경했기 때문이다. Git은 어느 쪽이 정답인지 스스로 판단하지 못한다.",
    attempts:
      "처음에는 GitHub 웹 편집기에서 직접 충돌을 해결하려 했지만 파일이 커서 포기했다. 이후 로컬에서 git merge develop을 실행해 충돌 마커를 확인했다.",
    solution:
      "1) git fetch origin\n2) git checkout feature/web-core → git merge develop로 로컬에서 충돌을 발생시킨다.\n3) VSCode 충돌 편집기에서 'Accept Both' 후 함수가 겹치지 않도록 두 기능을 통합한다.\n4) 충돌 마커(<<<<<<<, =======, >>>>>>>)가 모두 사라졌는지 검색으로 확인한다.\n5) git add → git commit → push.",
    warning:
      "충돌 마커가 남은 채 커밋하면 빌드가 깨진다. 머지 커밋 전에 반드시 '<<<<<<<' 로 검색한다. git merge --abort는 소중한 도구다.",
    content: "",
    status: "solved",
    viewCount: 214,
    tags: ["git", "branch-merge", "conflict"],
    createdByAi: true,
    createdAt: hoursAgo(6),
    updatedAt: hoursAgo(5),
  },
  {
    id: "q2",
    authorId: "u2",
    title: "Supabase RLS 정책 때문에 질문 목록이 빈 배열로만 조회되는 문제",
    summary:
      "RLS(행 수준 보안) 정책을 추가한 뒤 SELECT 쿼리가 0건을 반환했습니다. 정책의 USING 절에 조건을 잘못 넣은 것이 원인이었습니다.",
    problem:
      "questions 테이블에 'authenticated 사용자만 SELECT' 정책을 넣었는데, 이후 모든 사용자에게 목록이 빈 배열로만 보였다.",
    environment: "Supabase PostgreSQL, @supabase/ssr",
    errorMessage:
      "status: 200, data: [] — 에러가 없는데 질문이 하나도 조회되지 않는다.",
    cause:
      "SELECT 정책에 USING(author_id = auth.uid())를 넣어 '본인이 작성한 행만 읽게' 됐다. RLS는 존재하지 않는 행을 '없음'으로 흘려보내므로 에러가 아니라 빈 배열로 나온다.",
    attempts:
      "테이블이 삭제됐나 확인하고, service role key를 클라이언트에 넣는 시도도 잠깐 했지만 보안 문제로 중단했다.",
    solution:
      "SELECT 정책을 USING(true)로 바꿔 모든 인증 사용자가 읽게 하고, 쓰기(INSERT/UPDATE/DELETE)만 작성자 조건을 남겼다. RLS를 끄는 대신 정책을 올바르게 정의했다.",
    warning:
      "service role key를 브라우저 클라이언트에 넣지 않는다. 빈 배열이 나오면 RLS 정책부터 의심한다.",
    content: "",
    status: "solved",
    viewCount: 187,
    tags: ["supabase", "rls", "database"],
    createdByAi: true,
    createdAt: hoursAgo(26),
    updatedAt: hoursAgo(24),
  },
  {
    id: "q3",
    authorId: "u3",
    title: "Next.js 16에서 params가 Promise라 await 안 하면 빌드가 터지는 문제",
    summary:
      "Next.js 16 업그레이드 후 dynamic route에서 params를 바로 사용하면 빌드 오류가 발생했습니다. await를 추가해 해결했습니다.",
    problem:
      "질문 상세 페이지에서 params.id를 바로 사용했는데 빌드가 실패했다.",
    environment: "Next.js 16.3, App Router, TypeScript",
    errorMessage: "Type error: 'params' is a Promise that must be awaited",
    cause:
      "Next.js 15부터 params는 서버 컴포넌트에서 Promise로 전달된다. 15에서 경고만 나오던 것이 16에서 타입 에러로 강제되었다.",
    attempts:
      "params를 string으로 캐스팅해보고, 'use client'로 바꿔 useParams를 쓰는 것까지 시도했다.",
    solution:
      "async 페이지 함수 안에서 const { id } = await params; 로 받아 사용한다. 상세 페이지가 async가 되어 데이터 조회도 이 안에서 await한다.",
    warning:
      "generateMetadata도 async + await params를 써야 한다. 클라이언트 컴포넌트에서는 use(React)나 useParams 훅을 쓴다.",
    content: "",
    status: "solved",
    viewCount: 153,
    tags: ["nextjs", "app-router", "typescript"],
    createdByAi: false,
    createdAt: hoursAgo(50),
    updatedAt: hoursAgo(48),
  },
  {
    id: "q4",
    authorId: "u1",
    title: "환경변수가 undefined로 읽히는 문제 (.env.local vs .env)",
    summary:
      "NEXT_PUBLIC_ 접두어가 없는 변수를 클라이언트에서 읽으려다 undefined가 나왔습니다. 접두어 규칙과 서버 재시작이 답이었습니다.",
    problem:
      "Supabase URL과 anon key를 .env에 넣었는데 브라우저 콘솔에서 계속 undefined가 찍혔다.",
    environment: "Next.js 16, Vercel 배포, 로컬 .env.local",
    errorMessage: "NEXT_PUBLIC_SUPABASE_URL is undefined",
    cause:
      "NEXT_PUBLIC_ 접두어가 없는 변수는 서버에서만 읽고 브라우저로 노출되지 않는다. 또 .env가 아닌 .env.local을 로드하며, 수정 후 dev 서버를 재시작하지 않았다.",
    attempts:
      "변수명 오타를 찾느라 시간을 보냈고, .env 파일만 수정한 채 서버를 재시작하지 않았다.",
    solution:
      "1) NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY로 이름 변경 2) .env.local에 작성 3) dev 서버 완전 재시작 4) 서버 컴포넌트에서 process.env 확인으로 검증",
    warning:
      "NEXT_PUBLIC_ 변수는 클라이언트에 노출된다. service role 같은 비밀 키는 이 이름으로 만들면 안 된다.",
    content: "",
    status: "solved",
    viewCount: 132,
    tags: ["env", "nextjs", "supabase"],
    createdByAi: true,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
  },
  {
    id: "q5",
    authorId: "u4",
    title: "npm 패키지 충돌: react 19와 호환 안 되는 라이브러리 설치로 빌드 실패",
    summary:
      "react-dom/server를 의존하는 구버전 마크다운 라이브러리를 설치했다가 빌드가 깨졌습니다. 버전 고정과 패키지 점검이 해결책이었습니다.",
    problem:
      "본문 렌더링에 추가한 라이브러리의 peer dependency가 react 19와 어긋났다.",
    environment: "Next.js 16 + React 19, npm 11",
    errorMessage:
      "npm error ERESOLVE unable to resolve dependency tree / 'react' has unmet peer dependency",
    attempts:
      "--legacy-peer-deps로 억지로 설치했다가 build 시점에 심각한 오류가 터졌다.",
    cause:
      "React 19의 react-dom/server API 변경으로, 구버전 마크다운 렌더러가 충돌했다. --legacy-peer-deps는 진단을 미뤄줄 뿐 해결이 아니다.",
    solution:
      "충돌 라이브러리를 제거하고 줄바꿈·코드 블록만 처리하는 자체 렌더러로 대체했다. 버전을 고정하고 npm ci로 재설치했다.",
    warning: "--legacy-peer-deps 금지 규칙을 팀 규칙으로 정했다.",
    content: "",
    status: "review",
    viewCount: 98,
    tags: ["npm", "react19", "dependency"],
    createdByAi: true,
    createdAt: daysAgo(4),
    updatedAt: daysAgo(3),
  },
  {
    id: "q6",
    authorId: "u5",
    title: "Tailwind v4에서 커스텀 색상 토큰이 클래스로 안 잡히는 문제",
    summary:
      "globals.css에 --color-accent를 정의했는데 bg-accent 클래스가 생성되지 않습니다. @theme 블록 안에 넣으니 해결됐습니다.",
    problem:
      "기존 v3 방식대로 CSS 변수만 선언하니 bg-accent, text-secondary 같은 유틸리티가 생성되지 않았다.",
    environment: "Tailwind CSS v4, @tailwindcss/postcss",
    errorMessage: "컴파일 에러 없이 클래스가 스타일을 안 입힌다",
    cause:
      "Tailwind v4는 @theme 블록 안에 정의한 변수만 색상 토큰으로 인식하고 유틸리티를 자동 생성한다. :root에만 두면 원시 CSS 변수일 뿐이다.",
    attempts: "tailwind.config.ts를 만들려 했지만 v4에는 필요 없었다.",
    solution:
      "CSS 변수를 @theme 블록 안으로 옮겼다. --color-accent: #bc5b40; 형태이면 bg-accent 등이 자동 생성된다.",
    warning: "v4에서 tailwind.config.ts를 만들면 오히려 혼선이 생긴다.",
    content: "",
    status: "solved",
    viewCount: 121,
    tags: ["tailwind", "css"],
    createdByAi: true,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
  },
  {
    id: "q7",
    authorId: "u6",
    title: "Supabase Auth 가입 직후 profiles 테이블이 비어 있는 문제",
    summary:
      "회원가입 후 auth.users에는 생기는데 profiles에 행이 없어 작성자 이름이 계속 비었습니다. 클라이언트에서 profiles를 생성하는 방식으로 해결했습니다.",
    problem:
      "signUp 이후 profiles에 해당 사용자의 행이 없어서 작성자 이름이 빈 값으로 나왔다.",
    environment: "Supabase Auth, Next.js 16, profiles (id = auth.users.id)",
    errorMessage: "question.author_id는 있는데 profiles에서 name을 찾을 수 없음",
    cause:
      "가입 이벤트가 DB 트리거 없이는 profiles 행을 자동 생성하지 않는다.",
    attempts: "Auth 대시보드에서 사용자 데이터를 수동으로 넣어 테스트했다.",
    solution:
      "회원가입 성공 후 auth.getUser()의 user.id로 profiles에 INSERT하고 upsert로 중복 안전하게 처리했다.",
    warning: "profiles 생성은 가입 흐름에서 필수다. 실패 시 명확한 메시지를 보여준다.",
    content: "",
    status: "open",
    viewCount: 76,
    tags: ["supabase", "auth", "database"],
    createdByAi: false,
    createdAt: daysAgo(6),
    updatedAt: daysAgo(6),
  },
  {
    id: "q8",
    authorId: "u2",
    title: "빌드 성공했는데 배포 후 페이지가 404 되는 문제 (Vercel)",
    summary:
      "로컬에서 build가 성공했는데 Vercel에 배포하니 일부 라우트가 404로 떴습니다. 커밋에 폴더가 포함되지 않았기 때문입니다.",
    problem:
      "app/questions/[id] 폴더를 만들었는데 배포 후 /questions/q1 접근 시 404가 떴다.",
    environment: "Vercel, Next.js 16, GitHub 연동 배포",
    errorMessage: "404: This page could not be found (배포 환경에서만)",
    attempts: "로컬 dev/build를 여러 번 확인했지만 재현되지 않았다.",
    cause:
      "[id] 폴더가 push에 포함되지 않았다. GitHub 대시보드에서 커밋 포함 파일을 확인하지 않은 것이 원인.",
    solution:
      "git status와 커밋 파일 목록을 대조해 [id] 폴더 누락을 발견했다. 정리 후 강제 add → commit → push로 해결했다.",
    warning: "Windows에서 대소문자만 다른 파일명은 Git이 구분 못 할 수 있다.",
    content: "",
    status: "review",
    viewCount: 84,
    tags: ["deploy", "vercel", "git"],
    createdByAi: true,
    createdAt: daysAgo(8),
    updatedAt: daysAgo(7),
  },
  {
    id: "q9",
    authorId: "u3",
    title: "react-markdown이 HTML을 통과시켜 XSS에 취약한 경우",
    summary:
      "마크다운 라이브러리가 HTML을 그대로 통과시켜 script 태그가 렌더링될 뻔했습니다. raw HTML을 제거하는 방식으로 수정했습니다.",
    problem:
      "사용자가 작성한 답변에 <script> 태그를 넣으면 그대로 실행될 가능성이 있었다.",
    environment: "브라우저, React 19",
    errorMessage: "보안 취약 (script 태그가 DOM에 노출됨)",
    cause:
      "사용자 입력을 검증 없이 HTML 문자열로 파싱해 렌더링했다. 마크다운의 raw HTML 옵션이 기본으로 켜져 있었다.",
    attempts:
      "dangerouslySetInnerHTML을 쓰지 않기로 하고 렌더러를 교체했다.",
    solution:
      "입력 단계에서 HTML을 이스케이프하고, 렌더링은 텍스트 + 줄바꿈 + 코드 블록만 처리하는 자체 함수로 대체했다.",
    warning: "dangerouslySetInnerHTML과 HTML 허용 마크다운은 React의 XSS 보호를 우회한다.",
    content: "",
    status: "open",
    viewCount: 143,
    tags: ["security", "xss", "react"],
    createdByAi: false,
    createdAt: daysAgo(10),
    updatedAt: daysAgo(10),
  },
  {
    id: "q10",
    authorId: "u4",
    title: "ESLint가 'any' 사용을 잡아내지 않게 된 설정 문제",
    summary:
      "eslint-config-next 업그레이드 후 any가 통과했습니다. flat config에 typescript-eslint 규칙을 추가했습니다.",
    problem: "팀원 코드에 any가 있는데 로컬 lint에서 통과해 버렸다.",
    environment: "ESLint 9 flat config, eslint-config-next 16",
    errorMessage: "no-unused-vars는 잡히는데 no-explicit-any는 안 잡힘",
    cause:
      "eslint-config-next는 기본 규칙만 제공하고 타입 관련 규칙은 별도 구성이 필요하다.",
    attempts: "typescript-eslint를 설치하지 않은 채 규칙 이름만 지정했다.",
    solution:
      "typescript-eslint 설치 후 flat config에 '@typescript-eslint/no-explicit-any': 'error'를 추가했다.",
    warning: "ESLint 9부터 flat config(.eslint.config.mjs)가 표준이다.",
    content: "",
    status: "solved",
    viewCount: 67,
    tags: ["eslint", "typescript", "tooling"],
    createdByAi: true,
    createdAt: daysAgo(12),
    updatedAt: daysAgo(12),
  },
];

/** 작성자가 직접 "중요"로 표시한 것으로 시연할 시드 질문 (주황 배지 데모용) */
const SEED_IMPORTANT_IDS = new Set(["q2"]);

export const seedQuestions: Question[] = seedQuestionsBase.map((q) => {
  const important = SEED_IMPORTANT_IDS.has(q.id);
  const raw = [q.problem, q.cause, q.solution, q.attempts, q.errorMessage, q.warning]
    .filter(Boolean)
    .join("\n");
  const valueScore = calculateKnowledgeScore({ raw, important }).breakdown.total;
  return { ...q, valueScore, important };
});

export const seedProjects: Project[] = [
  {
    id: "project-1",
    name: "샘플 프로젝트",
    description: "Mock 모드 기본 프로젝트",
    inviteCode: "SEED0001",
    ownerId: "u1",
    createdAt: daysAgo(120),
  },
];

export const seedProjectMembers: ProjectMember[] = seedProfiles.map((p) => ({
  id: `member-${p.id}`,
  projectId: "project-1",
  userId: p.id,
  role: p.id === "u1" ? "owner" : "member",
  createdAt: p.createdAt,
}));

seedQuestions.forEach((q) => {
  q.projectId = "project-1";
});

export const seedAnswers: Answer[] = [
  {
    id: "a1",
    questionId: "q1",
    authorId: "u2",
    content:
      "동일한 경험입니다. 핵심은 '병합은 로컬에서'입니다. GitHub 웹은 마커가 지저분하게 남는 경우가 많았어요.\n\n1. git fetch origin\n2. git checkout feature/my-branch\n3. git merge origin/develop\n4. VSCode에서 충돌 해결\n5. 마커 검색 후 commit",
    code: "grep -r '<<<<<<<' .\ngrep -r '=======' . --include='*.ts'",
    accepted: true,
    createdAt: hoursAgo(4),
  },
  {
    id: "a2",
    questionId: "q1",
    authorId: "u5",
    content:
      "팀 규칙으로 '공통 파일 수정 시 공지'를 추가하면 충돌 자체가 줄어듭니다. package.json이나 layout.tsx 같은 파일은 동시에 건드리지 않아요.",
    code: "",
    accepted: false,
    createdAt: hoursAgo(3),
  },
  {
    id: "a3",
    questionId: "q2",
    authorId: "u1",
    content:
      "같은 문제를 겪었어요. SELECT는 USING(true)로 열고 INSERT/UPDATE/DELETE만 author_id 조건을 다는 것이 맞습니다. service role key가 클라이언트에 노출되면 RLS가 무의미해지니 조심하세요.",
    code: "",
    accepted: true,
    createdAt: hoursAgo(20),
  },
  {
    id: "a4",
    questionId: "q3",
    authorId: "u4",
    content:
      "generateMetadata에서도 await params를 꼭 써야 합니다. 상세 페이지만 고치고 generateMetadata를 빼먹어서 또 오류가 났어요.",
    code: "export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {\n  const { id } = await params;\n  return { title: `질문 ${id}` };\n}",
    accepted: false,
    createdAt: hoursAgo(40),
  },
  {
    id: "a5",
    questionId: "q4",
    authorId: "u6",
    content:
      "가장 현실적인 함정이 '서버 재시작 안 하기'입니다. .env.local을 바꾼 뒤엔 반드시 dev 서버를 완전히 재시작하세요.",
    code: "",
    accepted: true,
    createdAt: daysAgo(3),
  },
];

export interface StoredAccount {
  id: string;
  name: string;
  email: string;
  password: string;
}

interface DbState {
  profiles: Profile[];
  questions: Question[];
  answers: Answer[];
  accounts: StoredAccount[];
  projects: Project[];
  projectMembers: ProjectMember[];
  counters: { q: number; a: number; profile: number; project: number; member: number };
}

function envDbDir(): string {
  return process.env.MOCK_DB_DIR ? path.resolve(process.env.MOCK_DB_DIR) : path.join(process.cwd(), ".data");
}

const DB_FILE = path.join(envDbDir(), "mock-db.json");

const db: DbState = {
  profiles: [...seedProfiles],
  questions: [...seedQuestions],
  answers: [...seedAnswers],
  accounts: seedUsers().map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    password: "1111",
  })),
  projects: [...seedProjects],
  projectMembers: [...seedProjectMembers],
  counters: { q: 10, a: 5, profile: 6, project: 1, member: seedProjectMembers.length },
};

let initialized = false;
let currentUserId: string | null = null;

function snapshot(): DbState {
  return {
    profiles: db.profiles,
    questions: db.questions,
    answers: db.answers,
    accounts: db.accounts,
    projects: db.projects,
    projectMembers: db.projectMembers,
    counters: { ...db.counters },
  };
}

export function persistDb(): void {
  try {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(snapshot()), "utf8");
  } catch (err) {
    console.error("Mock DB 저장 실패:", err);
  }
}

export function hydrateDb(): void {
  if (!initialized) {
    initialized = true;
    if (fs.existsSync(DB_FILE)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf8")) as Partial<DbState>;
        if (Array.isArray(parsed.profiles)) db.profiles = parsed.profiles;
        if (Array.isArray(parsed.questions)) db.questions = parsed.questions;
        if (Array.isArray(parsed.answers)) db.answers = parsed.answers;
        if (Array.isArray(parsed.accounts)) db.accounts = parsed.accounts;
        if (Array.isArray(parsed.projects)) db.projects = parsed.projects;
        if (Array.isArray(parsed.projectMembers)) db.projectMembers = parsed.projectMembers;
        if (parsed.counters && typeof parsed.counters.q === "number") {
          db.counters = { ...db.counters, ...parsed.counters };
        }
        return;
      } catch {
        // 파일이 손상된 경우 시드로 재시작
      }
    }
    persistDb();
  }
}

export function resetDb(): void {
  db.profiles = [...seedProfiles];
  db.questions = [...seedQuestions];
  db.answers = [...seedAnswers];
  db.accounts = seedUsers().map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    password: "1111",
  }));
  db.projects = [...seedProjects];
  db.projectMembers = [...seedProjectMembers];
  db.counters = { q: 10, a: 5, profile: 6, project: 1, member: seedProjectMembers.length };
  persistDb();
}

/** 쿼리 전에 호출해 파일의 최신 상태를 읽는다. */
export function syncRead(): void {
  if (fs.existsSync(DB_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf8")) as Partial<DbState>;
      if (Array.isArray(parsed.profiles)) db.profiles = parsed.profiles;
      if (Array.isArray(parsed.questions)) db.questions = parsed.questions;
      if (Array.isArray(parsed.answers)) db.answers = parsed.answers;
      if (Array.isArray(parsed.accounts)) db.accounts = parsed.accounts;
      if (Array.isArray(parsed.projects)) db.projects = parsed.projects;
      if (Array.isArray(parsed.projectMembers)) db.projectMembers = parsed.projectMembers;
      if (parsed.counters && typeof parsed.counters.q === "number") {
        db.counters = { ...db.counters, ...parsed.counters };
      }
    } catch {
      // 파싱 실패 시 현재 상태 유지
    }
  }
}

export function getAccounts(): StoredAccount[] {
  syncRead();
  return [...db.accounts];
}

export function saveAccounts(accounts: StoredAccount[]): void {
  syncRead();
  db.accounts = accounts;
  persistDb();
}

export function setCurrentUserId(id: string | null): void {
  currentUserId = id;
}

export function getCurrentUserId(): string | null {
  return currentUserId;
}

export const mockDb: DbState = db;

export function nextId(): string {
  db.counters.q += 1;
  return `q${db.counters.q}`;
}

export function nextAnswerId(): string {
  db.counters.a += 1;
  return `a${db.counters.a}`;
}

export function nextProfileId(): string {
  db.counters.profile += 1;
  persistDb();
  return `u${db.counters.profile}`;
}

export function nextProjectId(): string {
  db.counters.project += 1;
  return `project-${db.counters.project}`;
}

export function nextMemberId(): string {
  db.counters.member += 1;
  return `member-${db.counters.member}`;
}

export function seedUsers(): User[] {
  return [
    { id: "u1", name: "전이현", email: "leehyeon@jungle.dev", createdAt: daysAgo(120) },
    { id: "u2", name: "김도현", email: "dohyeon@jungle.dev", createdAt: daysAgo(118) },
    { id: "u3", name: "박서연", email: "seoyeon@jungle.dev", createdAt: daysAgo(115) },
    { id: "u4", name: "이준호", email: "junho@jungle.dev", createdAt: daysAgo(100) },
    { id: "u5", name: "최민재", email: "minjae@jungle.dev", createdAt: daysAgo(90) },
    { id: "u6", name: "정아린", email: "arin@jungle.dev", createdAt: daysAgo(60) },
  ];
}

export const TAG_DESCRIPTIONS: Record<string, string> = {
  git: "버전 관리와 협업 흐름",
  "branch-merge": "브랜치 전략과 병합 충돌",
  conflict: "머지 컨플릭트 해결",
  supabase: "Supabase 백엔드 활용",
  rls: "행 수준 보안 정책",
  database: "데이터 모델링과 쿼리",
  nextjs: "Next.js 프레임워크",
  "app-router": "App Router 라우팅",
  typescript: "TypeScript 타입 시스템",
  env: "환경변수 설정",
  npm: "패키지 매니저와 의존성",
  react19: "React 19 호환성",
  dependency: "의존성 관리",
  tailwind: "Tailwind CSS 스타일링",
  css: "CSS와 디자인 토큰",
  auth: "인증/인가",
  deploy: "배포 관련",
  vercel: "Vercel 배포",
  security: "보안 취약점",
  xss: "XSS 방어",
  react: "React 렌더링",
  eslint: "린트 설정",
  tooling: "개발 도구",
};

export function getTags(): Tag[] {
  syncRead();
  const map = new Map<string, number>();
  for (const q of db.questions) {
    for (const t of q.tags) {
      map.set(t, (map.get(t) ?? 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([name, count]) => {
      const q = db.questions.find((item) => item.tags.includes(name));
      return {
        id: name,
        name,
        description: TAG_DESCRIPTIONS[name] ?? "개발 과정에서 겪은 문제와 해결 기록",
        questionCount: count,
        lastUsedAt: q?.createdAt ?? daysAgo(1),
      };
    })
    .sort((a, b) => b.questionCount - a.questionCount);
}

export function findProfile(id: string): Profile | undefined {
  syncRead();
  return db.profiles.find((p) => p.id === id);
}
