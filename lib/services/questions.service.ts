import { findProfile } from "@/lib/mock/db";
import {
  createQuestion,
  deleteQuestion,
  getQuestionById,
  incrementView,
  listQuestions,
  type NewQuestionInput,
} from "@/lib/repositories/questions.repository";
import type { Question, QuestionFilters } from "@/lib/types";
import { getAnswersByQuestion } from "@/lib/services/answers.service";

export interface QuestionListRow {
  id: string;
  title: string;
  summary: string;
  status: Question["status"];
  viewCount: number;
  answerCount: number;
  tags: string[];
  authorName: string;
  createdByAi: boolean;
  createdAt: string;
}

export function getQuestionList(filters: QuestionFilters): {
  items: QuestionListRow[];
  total: number;
} {
  const { items, total } = listQuestions(filters);
  return {
    items: items.map((row) => ({
      ...row,
      authorName: findProfile(row.authorId)?.name ?? "알 수 없음",
    })),
    total,
  };
}

export function getQuestionSummaryById(id: string): Question | null {
  return getQuestionById(id);
}

export function getQuestionDetailData(id: string): {
  question: Question;
  author: { name: string } | null;
  answers: ReturnType<typeof getAnswersByQuestion>;
} | null {
  const question = getQuestionById(id);
  if (!question) return null;
  incrementView(id);
  const author = findProfile(question.authorId) ?? null;
  const answers = getAnswersByQuestion(id);
  return { question, author, answers };
}

export function createQuestionFromForm(input: NewQuestionInput): Question {
  return createQuestion(input);
}

export function removeQuestion(id: string): boolean {
  return deleteQuestion(id);
}
