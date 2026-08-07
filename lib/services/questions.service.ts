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
import { calculateKnowledgeScore } from "@/lib/services/knowledge-score.service";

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
  valueScore: number;
  important: boolean;
}

/**
 * 구조화된 필드를 합쳐 AI 가치 점수를 계산한다. "AI로 분석하기"를 건너뛰고
 * 직접 입력만 해도 모든 게시글이 점수를 갖도록, 제출 시점에 항상 재계산한다.
 *
 * 작성자의 "중요한 기록으로 표시" 체크(important)는 점수 계산에 포함하지
 * 않는다 — 배지 색상 등 UI 표시에만 쓰이므로 항상 important: false로 계산한다.
 */
export function computeQuestionValueScore(fields: {
  problem: string;
  cause: string;
  solution: string;
  attempts: string;
  errorMessage: string;
  warning: string;
}): number {
  const raw = [
    fields.problem,
    fields.cause,
    fields.solution,
    fields.attempts,
    fields.errorMessage,
    fields.warning,
  ]
    .filter(Boolean)
    .join("\n");
  return calculateKnowledgeScore({ raw, important: false }).breakdown.total;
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
