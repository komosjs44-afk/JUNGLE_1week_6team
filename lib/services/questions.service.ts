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
import { resolveProfileName, resolveProfileNames } from "@/lib/services/profiles.service";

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

export async function getQuestionList(filters: QuestionFilters): Promise<{
  items: QuestionListRow[];
  total: number;
}> {
  const { items, total } = await listQuestions(filters);
  const names = await resolveProfileNames(items.map((row) => row.authorId));
  return {
    items: items.map((row) => ({
      ...row,
      authorName: names.get(row.authorId) ?? "알 수 없음",
    })),
    total,
  };
}

export async function getQuestionSummaryById(id: string): Promise<Question | null> {
  return getQuestionById(id);
}

export async function getQuestionDetailData(id: string): Promise<{
  question: Question;
  author: { name: string } | null;
  answers: Awaited<ReturnType<typeof getAnswersByQuestion>>;
} | null> {
  const question = await getQuestionById(id);
  if (!question) return null;
  await incrementView(id);
  const [author, answers] = await Promise.all([
    resolveProfileName(question.authorId).then((name) => ({ name })),
    getAnswersByQuestion(id),
  ]);
  return { question, author, answers };
}

export async function createQuestionFromForm(input: NewQuestionInput): Promise<Question> {
  return createQuestion(input);
}

export async function removeQuestion(id: string): Promise<boolean> {
  return deleteQuestion(id);
}
