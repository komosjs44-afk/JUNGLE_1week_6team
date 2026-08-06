import { mockDb, nextId, persistDb, syncRead } from "@/lib/mock/db";
import type { Question, QuestionFilters, QuestionListItem } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/** Supabase questions 테이블 로우 (스키마와 정확히 일치) */
interface QuestionRow {
  id: string;
  author_id: string;
  title: string;
  summary: string;
  problem: string;
  environment: string;
  error_message: string;
  cause: string;
  attempts: string;
  solution: string;
  warning: string;
  content: string | null;
  status: Question["status"];
  view_count: number;
  tags: string[] | null;
  created_by_ai: boolean;
  created_at: string;
  updated_at: string;
  project_id: string | null;
  value_score: number;
  important: boolean;
}

function rowToQuestion(row: QuestionRow): Question {
  return {
    id: row.id,
    authorId: row.author_id,
    title: row.title,
    summary: row.summary,
    problem: row.problem,
    environment: row.environment,
    errorMessage: row.error_message,
    cause: row.cause,
    attempts: row.attempts,
    solution: row.solution,
    warning: row.warning,
    content: row.content ?? "",
    status: row.status,
    viewCount: row.view_count,
    tags: row.tags ?? [],
    createdByAi: row.created_by_ai,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    projectId: row.project_id ?? undefined,
    valueScore: row.value_score,
    important: row.important,
  };
}

function matchesSearch(q: Question, term: string): boolean {
  if (!term) return true;
  const t = term.toLowerCase();
  const haystack = [
    q.title,
    q.summary,
    q.problem,
    q.errorMessage,
    q.solution,
    q.tags.join(" "),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(t);
}

/** 이중 모드 공통: 프로젝트 소속 질문 전체 + 답변 수를 조회한다. */
async function loadQuestions(projectId: string): Promise<{
  questions: Question[];
  answerCounts: Map<string, number>;
}> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("questions")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });
    if (error) throw new Error("질문 목록을 불러오지 못했습니다.");

    const { data: answerRows } = await supabase.from("answers").select("question_id");
    const counts = new Map<string, number>();
    for (const a of answerRows ?? []) {
      counts.set(a.question_id, (counts.get(a.question_id) ?? 0) + 1);
    }
    return {
      questions: (data ?? []).map((r) => rowToQuestion(r as unknown as QuestionRow)),
      answerCounts: counts,
    };
  }

  syncRead();
  const counts = new Map<string, number>();
  for (const a of mockDb.answers) {
    counts.set(a.questionId, (counts.get(a.questionId) ?? 0) + 1);
  }
  return {
    questions: mockDb.questions.filter((q) => q.projectId === projectId),
    answerCounts: counts,
  };
}

export async function listQuestions(filters: QuestionFilters): Promise<{
  items: QuestionListItem[];
  total: number;
}> {
  if (!filters.projectId) throw new Error("프로젝트 정보가 없습니다.");
  const { questions, answerCounts } = await loadQuestions(filters.projectId);

  let rows = questions.filter((q) => {
    if (filters.status !== "all" && q.status !== filters.status) return false;
    if (filters.tag && !q.tags.includes(filters.tag)) return false;
    if (!matchesSearch(q, filters.search ?? "")) return false;
    return true;
  });

  rows = [...rows].sort((a, b) => {
    if (filters.sort === "answers") {
      return (answerCounts.get(b.id) ?? 0) - (answerCounts.get(a.id) ?? 0);
    }
    if (filters.sort === "views") {
      return b.viewCount - a.viewCount;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const pageSize = 10;
  const total = rows.length;
  const start = (filters.page - 1) * pageSize;
  const pageItems = rows.slice(start, start + pageSize);

  const items: QuestionListItem[] = pageItems.map((q) => ({
    id: q.id,
    title: q.title,
    summary: q.summary,
    status: q.status,
    viewCount: q.viewCount,
    answerCount: answerCounts.get(q.id) ?? 0,
    tags: q.tags,
    authorId: q.authorId,
    createdByAi: q.createdByAi,
    createdAt: q.createdAt,
    valueScore: q.valueScore,
    important: q.important,
  }));

  return { items, total };
}

export async function getQuestionById(id: string): Promise<Question | null> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("questions")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    return data ? rowToQuestion(data as unknown as QuestionRow) : null;
  }
  syncRead();
  return mockDb.questions.find((q) => q.id === id) ?? null;
}

export async function incrementView(id: string): Promise<void> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("questions")
      .select("view_count")
      .eq("id", id)
      .maybeSingle();
    if (data) {
      await supabase
        .from("questions")
        .update({ view_count: (data.view_count ?? 0) + 1 })
        .eq("id", id);
    }
    return;
  }
  syncRead();
  const q = mockDb.questions.find((item) => item.id === id);
  if (q) {
    q.viewCount += 1;
    persistDb();
  }
}

export interface NewQuestionInput {
  authorId: string;
  projectId: string;
  title: string;
  summary: string;
  problem: string;
  environment: string;
  errorMessage: string;
  cause: string;
  attempts: string;
  solution: string;
  warning: string;
  status: Question["status"];
  tags: string[];
  createdByAi: boolean;
  valueScore: number;
  important: boolean;
}

export async function createQuestion(input: NewQuestionInput): Promise<Question> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from("questions")
      .insert({
        author_id: input.authorId,
        project_id: input.projectId,
        title: input.title,
        summary: input.summary,
        problem: input.problem,
        environment: input.environment,
        error_message: input.errorMessage,
        cause: input.cause,
        attempts: input.attempts,
        solution: input.solution,
        warning: input.warning,
        content: "",
        status: input.status,
        view_count: 0,
        tags: input.tags,
        created_by_ai: input.createdByAi,
        value_score: input.valueScore,
        important: input.important,
        created_at: now,
        updated_at: now,
      })
      .select()
      .single();
    if (error) throw new Error("질문 등록에 실패했습니다.");
    return rowToQuestion(data as unknown as QuestionRow);
  }

  syncRead();
  const now = new Date().toISOString();
  const question: Question = {
    id: nextId(),
    authorId: input.authorId,
    projectId: input.projectId,
    title: input.title,
    summary: input.summary,
    problem: input.problem,
    environment: input.environment,
    errorMessage: input.errorMessage,
    cause: input.cause,
    attempts: input.attempts,
    solution: input.solution,
    warning: input.warning,
    content: "",
    status: input.status,
    viewCount: 0,
    tags: input.tags,
    createdByAi: input.createdByAi,
    valueScore: input.valueScore,
    important: input.important,
    createdAt: now,
    updatedAt: now,
  };
  mockDb.questions.unshift(question);
  persistDb();
  return question;
}

export async function deleteQuestion(id: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.from("answers").delete().eq("question_id", id);
    const { error } = await supabase.from("questions").delete().eq("id", id);
    return !error;
  }
  syncRead();
  const before = mockDb.questions.length;
  mockDb.questions = mockDb.questions.filter((q) => q.id !== id);
  mockDb.answers = mockDb.answers.filter((a) => a.questionId !== id);
  persistDb();
  return mockDb.questions.length < before;
}

export type QuestionPatch = Partial<Omit<Question, "id" | "authorId" | "createdAt">>;

export async function updateQuestion(id: string, patch: QuestionPatch): Promise<Question | null> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("questions")
      .update({
        title: patch.title,
        summary: patch.summary,
        problem: patch.problem,
        environment: patch.environment,
        error_message: patch.errorMessage,
        cause: patch.cause,
        attempts: patch.attempts,
        solution: patch.solution,
        warning: patch.warning,
        content: patch.content,
        status: patch.status,
        tags: patch.tags,
        value_score: patch.valueScore,
        important: patch.important,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error || !data) return null;
    return rowToQuestion(data as unknown as QuestionRow);
  }
  syncRead();
  const q = mockDb.questions.find((item) => item.id === id);
  if (!q) return null;
  Object.assign(q, patch, { updatedAt: new Date().toISOString() });
  persistDb();
  return q;
}

export async function getAllQuestionsRaw(projectId: string): Promise<Question[]> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase.from("questions").select("*").eq("project_id", projectId);
    return (data ?? []).map((r) => rowToQuestion(r as unknown as QuestionRow));
  }
  syncRead();
  return mockDb.questions.filter((q) => q.projectId === projectId);
}

export async function getRecentQuestions(limit: number, projectId: string): Promise<QuestionListItem[]> {
  const { items } = await listQuestions({ sort: "newest", status: "all", page: 1, projectId });
  return items.slice(0, limit);
}

export async function getSolvedRecent(limit: number, projectId: string): Promise<QuestionListItem[]> {
  const { items } = await listQuestions({ sort: "newest", status: "solved", page: 1, projectId });
  return items.slice(0, limit);
}

export async function getPopularTags(
  limit: number,
  projectId: string,
): Promise<{ name: string; count: number }[]> {
  const objects = await getTagObjects(projectId);
  return objects.slice(0, limit);
}

async function getTagObjects(projectId: string): Promise<{ name: string; count: number }[]> {
  const map = await getTagsByCount(projectId);
  return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
}

export async function getTagsByCount(projectId: string): Promise<Map<string, number>> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase.from("questions").select("tags").eq("project_id", projectId);
    const map = new Map<string, number>();
    for (const row of data ?? []) {
      for (const t of (row.tags ?? []) as string[]) {
        map.set(t, (map.get(t) ?? 0) + 1);
      }
    }
    return map;
  }
  syncRead();
  return mockDb.questions
    .filter((q) => q.projectId === projectId)
    .reduce<Map<string, number>>((map, q) => {
      for (const t of q.tags) map.set(t, (map.get(t) ?? 0) + 1);
      return map;
    }, new Map());
}
