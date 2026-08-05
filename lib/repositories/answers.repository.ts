import { mockDb, nextAnswerId, persistDb, syncRead } from "@/lib/mock/db";
import type { Answer } from "@/lib/types";

export function listAnswersByQuestion(questionId: string): Answer[] {
  syncRead();
  return mockDb.answers
    .filter((a) => a.questionId === questionId)
    .sort(
      (a, b) =>
        Number(b.accepted) - Number(a.accepted) ||
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
}

export function countAnswers(questionId: string): number {
  syncRead();
  return mockDb.answers.filter((a) => a.questionId === questionId).length;
}

export interface NewAnswerInput {
  questionId: string;
  authorId: string;
  content: string;
  code?: string;
}

export function createAnswer(input: NewAnswerInput): Answer {
  syncRead();
  const answer: Answer = {
    id: nextAnswerId(),
    questionId: input.questionId,
    authorId: input.authorId,
    content: input.content,
    code: input.code?.trim() ? input.code : undefined,
    accepted: false,
    createdAt: new Date().toISOString(),
  };
  mockDb.answers.push(answer);
  persistDb();
  return answer;
}

export function acceptAnswer(answerId: string, questionId: string): boolean {
  syncRead();
  const target = mockDb.answers.find((a) => a.id === answerId);
  if (!target) return false;
  for (const a of mockDb.answers) {
    if (a.questionId === questionId) a.accepted = false;
  }
  target.accepted = true;
  persistDb();
  return true;
}
