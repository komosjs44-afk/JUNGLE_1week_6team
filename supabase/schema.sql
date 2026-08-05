-- ============================================================
-- 개발로그 (팀 개발 지식 아카이브) — Supabase 스키마 (참고용)
--
-- 현재 앱은 기본적으로 파일 기반 Mock 저장소로 동작합니다.
-- 이 SQL은 실제 Supabase 연결로 전환할 때 적용하면 됩니다.
-- repository(questions/answers) 계층을 Supabase 쿼리로 교체하는 것을 기준으로 작성했습니다.
-- ============================================================

-- 사용자 프로필 (auth.users 와 1:1)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- 질문/해결 기록
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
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
  created_by_ai boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 답변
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

-- 태그
create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_at timestamptz not null default now()
);

-- 질문-태그 다대다
create table if not exists public.question_tags (
  question_id uuid not null references public.questions(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (question_id, tag_id)
);

-- AI 기록 분석 결과 MOCK 연결 없이도 저장 가능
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
create index if not exists idx_answers_question on public.answers(question_id);

-- ============================================================
-- RLS (행 수준 보안) — 최소 정책
-- ============================================================
alter table public.profiles enable row level security;
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.tags enable row level security;
alter table public.question_tags enable row level security;
alter table public.knowledge_analyses enable row level security;

-- profiles: 본인만 수정, 읽기는 인증 사용자 모두
create policy "profiles_read" on public.profiles
  for select using (auth.role() = 'authenticated');
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- questions: 조회는 인증 사용자 모두, 쓰기는 본인 소유만
create policy "questions_select" on public.questions
  for select using (auth.role() = 'authenticated');
create policy "questions_insert" on public.questions
  for insert with check (auth.uid() = author_id);
create policy "questions_update_own" on public.questions
  for update using (auth.uid() = author_id);
create policy "questions_delete_own" on public.questions
  for delete using (auth.uid() = author_id);

-- answers: 조회는 인증 모두, 쓰기는 본인 소유만
create policy "answers_select" on public.answers
  for select using (auth.role() = 'authenticated');
create policy "answers_insert" on public.answers
  for insert with check (auth.uid() = author_id);
create policy "answers_update_own" on public.answers
  for update using (auth.uid() = author_id);
create policy "answers_delete_own" on public.answers
  for delete using (auth.uid() = author_id);

-- tags / question_tags: 인증 사용자 읽기, 서버(작성)는 인증 사용자 가능
create policy "tags_select" on public.tags
  for select using (auth.role() = 'authenticated');
create policy "question_tags_select" on public.question_tags
  for select using (auth.role() = 'authenticated');
create policy "question_tags_insert" on public.question_tags
  for insert with check (auth.role() = 'authenticated');

-- knowledge_analyses: 인증 사용자 읽기
create policy "analyses_select" on public.knowledge_analyses
  for select using (auth.role() = 'authenticated');

-- 가입 시 프로필 자동 생성 트리거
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