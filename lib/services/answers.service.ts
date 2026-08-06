import {
  acceptAnswer,
  createAnswer,
  listAnswersByQuestion,
  type NewAnswerInput,
} from "@/lib/repositories/answers.repository";
import type { Answer } from "@/lib/types";
import { resolveProfileNames } from "@/lib/services/profiles.service";

export interface AnswerRow extends Answer {
  authorName: string;
}

export async function getAnswersByQuestion(questionId: string): Promise<AnswerRow[]> {
  const answers = await listAnswersByQuestion(questionId);
  const names = await resolveProfileNames(answers.map((a) => a.authorId));
  return answers.map((a) => ({
    ...a,
    authorName: names.get(a.authorId) ?? "알 수 없음",
  }));
}

export async function submitAnswer(input: NewAnswerInput): Promise<Answer> {
  if (!input.content.trim()) {
    throw new Error("답변 내용을 입력해 주세요.");
  }
  return createAnswer(input);
}

export async function markAsAccepted(answerId: string, questionId: string): Promise<boolean> {
  return acceptAnswer(answerId, questionId);
}
