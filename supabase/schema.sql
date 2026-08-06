-- ============================================================
-- DevArchive (팀 개발 지식 아카이브) — Supabase 스키마 (참고용)
--
-- 현재 앱은 기본적으로 파일 기반 Mock 저장소로 동작합니다.
-- 실제 Supabase 연결로 전환할 때 이 SQL을 SQL Editor에서 1회 실행하면 됩니다.
-- repository(projects/members/questions/answers) 계층의 Supabase 쿼리 컬럼과 정확히 일치합니다.
-- 프로젝트(방) 기반 멀티테넌시: 사용자는 프로젝트를 생성하거나 초대 코드로 참여하고,
-- 질문/답변은 프로젝트에 소속된 멤버만 접근할 수 있습니다.
-- ============================================================

-- 사용자 프로필 (auth.users 와 1:1)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- 프로젝트(방)
create type project_role as enum ('owner', 'admin', 'member');

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  invite_code text not null unique,
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 프로젝트 멤버십 (역할: owner/admin/member)
create table if not exists public.project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role project_role not null default 'member',
  created_at timestamptz not null default now(),
  unique (project_id, user_id)
);

-- 질문/해결 기록 (태그는 tags text[] 로 저장, 프로젝트에 소속)
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  title text not null,
  summary text,
  problem text,
  environment text,
  error_message text,
  cause text,
  attempts text,
  solution text,
  warning text,
  content text,
  status text not null default 'solved' check (status in ('solved','open','review')),
  view_count int not null default 0,
  tags text[] not null default '{}',
  created_by_ai boolean not null default false,
  value_score int not null default 0,
  important boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 답변 (프로젝트 소속은 question_id를 통해 간접 참조)
create table if not exists public.answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  code text,
  accepted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- AI 기록 분석 (요청 시 저장)
create table if not exists public.knowledge_analyses (
  id uuid primary key default gen_random_uuid(),
  question_id uuid references public.questions(id) on delete set null,
  author_id uuid not null references public.profiles(id) on delete cascade,
  important boolean not null default false,
  resolved boolean not null default false,
  reuse_score int default 0,
  complexity_score int default 0,
  common_issue_score int default 0,
  verification_score int default 0,
  novelty_score int default 0,
  total_score int default 0,
  decision text,
  raw_log text,
  created_at timestamptz not null default now()
);

create index if not exists idx_questions_status on public.questions(status);
create index if not exists idx_questions_created on public.questions(created_at desc);
create index if not exists idx_questions_tags on public.questions using gin(tags);
create index if not exists idx_questions_project on public.questions(project_id);
create index if not exists idx_answers_question on public.answers(question_id);
create index if not exists idx_project_members_project on public.project_members(project_id);
create index if not exists idx_project_members_user on public.project_members(user_id);

-- ============================================================
-- 권한 확인 헬퍼 (security definer — project_members 자기참조 정책의
-- 무한 재귀를 피하기 위해 함수로 분리)
-- ============================================================
create or replace function public.is_project_member(p_project_id uuid, p_user_id uuid)
returns boolean
language sql security definer set search_path = public
as $$
  select exists (
    select 1 from public.project_members
    where project_id = p_project_id and user_id = p_user_id
  );
$$;

create or replace function public.is_project_admin(p_project_id uuid, p_user_id uuid)
returns boolean
language sql security definer set search_path = public
as $$
  select exists (
    select 1 from public.project_members
    where project_id = p_project_id and user_id = p_user_id and role in ('owner','admin')
  );
$$;

-- 초대 코드로 프로젝트 조회 (security definer): 참여 전에는 projects RLS의
-- SELECT 정책(멤버만 조회)에 걸려 초대 코드로 프로젝트를 찾을 수 없으므로,
-- 코드가 정확히 일치하는 경우에만 조회를 허용하는 함수로 우회한다.
create or replace function public.get_project_by_invite_code(p_invite_code text)
returns setof public.projects
language sql security definer set search_path = public
as $$
  select * from public.projects where invite_code = p_invite_code;
$$;

-- ============================================================
-- RLS (행 수준 보안)
-- ============================================================
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.knowledge_analyses enable row level security;

-- profiles: 본인만 수정, 읽기는 인증 사용자 모두
create policy "profiles_read" on public.profiles
  for select using (auth.role() = 'authenticated');
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- projects: 멤버만 조회 가능. owner_id = auth.uid() 조건이 반드시 필요한 이유:
-- INSERT ... RETURNING은 새로 삽입된 행이 SELECT 정책도 통과해야 하는데, 이 시점엔
-- project_members에 아직 본인 멤버십 행이 없어(별도 후속 insert) is_project_member()가
-- false를 반환해 생성이 항상 RLS 위반으로 실패한다. 생성은 본인이 owner_id로만, 수정은 owner/admin만
create policy "projects_select_member" on public.projects
  for select using (is_project_member(id, auth.uid()) or owner_id = auth.uid());
create policy "projects_insert_owner" on public.projects
  for insert with check (auth.uid() = owner_id);
create policy "projects_update_admin" on public.projects
  for update using (is_project_admin(id, auth.uid()));

-- project_members: 같은 프로젝트 멤버만 조회, 본인 가입(초대코드) 또는 admin이 추가,
-- 수정/삭제(역할 변경, 제거)는 admin만 (본인 탈퇴는 삭제에서 예외 허용).
-- user_id = auth.uid() 조건도 같은 이유로 필요: is_project_member()가 project_members를
-- 다시 스캔하는 서브쿼리라, 같은 INSERT 문에서 방금 삽입한 자기 행을 RETURNING 시점에
-- 아직 보지 못해 자기 자신을 최초 멤버로 추가하는 것조차 RLS 위반으로 실패한다.
create policy "project_members_select_member" on public.project_members
  for select using (is_project_member(project_id, auth.uid()) or user_id = auth.uid());
create policy "project_members_insert_self_or_admin" on public.project_members
  for insert with check (
    user_id = auth.uid() or is_project_admin(project_id, auth.uid())
  );
create policy "project_members_update_admin" on public.project_members
  for update using (is_project_admin(project_id, auth.uid()));
create policy "project_members_delete_admin_or_self" on public.project_members
  for delete using (
    user_id = auth.uid() or is_project_admin(project_id, auth.uid())
  );

-- questions: 조회/작성은 프로젝트 멤버만, 수정/삭제는 작성자 본인
create policy "questions_select_member" on public.questions
  for select using (is_project_member(project_id, auth.uid()));
create policy "questions_insert_member" on public.questions
  for insert with check (auth.uid() = author_id and is_project_member(project_id, auth.uid()));
create policy "questions_update_own" on public.questions
  for update using (auth.uid() = author_id);
create policy "questions_delete_own" on public.questions
  for delete using (auth.uid() = author_id);

-- answers: question_id를 통해 부모 질문의 프로젝트 멤버십을 확인
create policy "answers_select_member" on public.answers
  for select using (
    exists (
      select 1 from public.questions q
      where q.id = answers.question_id and is_project_member(q.project_id, auth.uid())
    )
  );
create policy "answers_insert_member" on public.answers
  for insert with check (
    auth.uid() = author_id
    and exists (
      select 1 from public.questions q
      where q.id = answers.question_id and is_project_member(q.project_id, auth.uid())
    )
  );
create policy "answers_update_own" on public.answers
  for update using (auth.uid() = author_id);
create policy "answers_delete_own" on public.answers
  for delete using (auth.uid() = author_id);

-- knowledge_analyses: 인증 사용자 읽기
create policy "analyses_select" on public.knowledge_analyses
  for select using (auth.role() = 'authenticated');

-- 가입 시 프로필 자동 생성 트리거 (클라이언트 upsert 보다 우선 적용)
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', '사용자'));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
