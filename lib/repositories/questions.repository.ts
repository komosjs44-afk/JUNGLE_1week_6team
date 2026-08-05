import { mockDb, nextId, persistDb, syncRead } from "@/lib/mock/db";
import type { Question, QuestionFilters, QuestionListItem } from "@/lib/types";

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

export function listQuestions(filters: QuestionFilters): {
  items: QuestionListItem[];
  total: number;
} {
  syncRead();
  let rows = mockDb.questions.filter((q) => {
    if (filters.status !== "all" && q.status !== filters.status) return false;
    if (filters.tag && !q.tags.includes(filters.tag)) return false;
    if (!matchesSearch(q, filters.search ?? "")) return false;
    return true;
  });

  const answerCounts = new Map<string, number>();
  for (const a of mockDb.answers) {
    answerCounts.set(a.questionId, (answerCounts.get(a.questionId) ?? 0) + 1);
  }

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
  }));

  return { items, total };
}

export function getQuestionById(id: string): Question | null {
  syncRead();
  return mockDb.questions.find((q) => q.id === id) ?? null;
}

export function incrementView(id: string): void {
  syncRead();
  const q = mockDb.questions.find((item) => item.id === id);
  if (q) {
    q.viewCount += 1;
    persistDb();
  }
}

export interface NewQuestionInput {
  authorId: string;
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
}

export function createQuestion(input: NewQuestionInput): Question {
  syncRead();
  const now = new Date().toISOString();
  const question: Question = {
    id: nextId(),
    authorId: input.authorId,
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
    createdAt: now,
    updatedAt: now,
  };
  mockDb.questions.unshift(question);
  persistDb();
  return question;
}

export function deleteQuestion(id: string): boolean {
  syncRead();
  const before = mockDb.questions.length;
  mockDb.questions = mockDb.questions.filter((q) => q.id !== id);
  mockDb.answers = mockDb.answers.filter((a) => a.questionId !== id);
  persistDb();
  return mockDb.questions.length < before;
}

export type QuestionPatch = Partial<Omit<Question, "id" | "authorId" | "createdAt">>;

export function updateQuestion(id: string, patch: QuestionPatch): Question | null {
  syncRead();
  const q = mockDb.questions.find((item) => item.id === id);
  if (!q) return null;
  Object.assign(q, patch, { updatedAt: new Date().toISOString() });
  persistDb();
  return q;
}

export function getAllQuestionsRaw() {
  syncRead();
  return mockDb.questions;
}

export function getRecentQuestions(limit: number): QuestionListItem[] {
  return listQuestions({ sort: "newest", status: "all", page: 1 })
    .items.slice(0, limit);
}

export function getSolvedRecent(limit: number): QuestionListItem[] {
  return listQuestions({ sort: "newest", status: "solved", page: 1 })
    .items.slice(0, limit);
}

export function getPopularTags(limit: number) {
  return getTagObjects().slice(0, limit);
}

function getTagObjects(): { name: string; count: number }[] {
  const map = getTagsByCount();
  return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
}

export function getTagsByCount() {
  syncRead();
  return mockDb.questions.reduce<Map<string, number>>((map, q) => {
    for (const t of q.tags) map.set(t, (map.get(t) ?? 0) + 1);
    return map;
  }, new Map());
}
