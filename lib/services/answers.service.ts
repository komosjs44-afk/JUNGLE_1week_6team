import { findProfile } from "@/lib/mock/db";
import {
  acceptAnswer,
  createAnswer,
  listAnswersByQuestion,
  type NewAnswerInput,
} from "@/lib/repositories/answers.repository";
import type { Answer } from "@/lib/types";

export interface AnswerRow extends Answer {
  authorName: string;
}

export function getAnswersByQuestion(questionId: string): AnswerRow[] {
  return listAnswersByQuestion(questionId).map((a) => ({
    ...a,
    authorName: findProfile(a.authorId)?.name ?? "알 수 없음",
  }));
}

export function submitAnswer(input: NewAnswerInput): Answer {
  if (!input.content.trim()) {
    throw new Error("답변 내용을 입력해 주세요.");
  }
  return createAnswer(input);
}

export function markAsAccepted(answerId: string, questionId: string): boolean {
  return acceptAnswer(answerId, questionId);
}
