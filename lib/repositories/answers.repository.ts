import { mockDb, nextAnswerId, persistDb, syncRead } from "@/lib/mock/db";
import type { Answer } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

interface AnswerRow {
  id: string;
  question_id: string;
  author_id: string;
  content: string;
  code: string | null;
  accepted: boolean;
  created_at: string;
}

function rowToAnswer(row: AnswerRow): Answer {
  return {
    id: row.id,
    questionId: row.question_id,
    authorId: row.author_id,
    content: row.content,
    code: row.code ?? undefined,
    accepted: row.accepted,
    createdAt: row.created_at,
  };
}

export async function listAnswersByQuestion(questionId: string): Promise<Answer[]> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("answers")
      .select("*")
      .eq("question_id", questionId)
      .order("created_at", { ascending: true });
    if (error) throw new Error("답변 목록을 불러오지 못했습니다.");
    const rows = (data ?? []).map((r) => rowToAnswer(r as unknown as AnswerRow));
    return rows.sort(
      (a, b) =>
        Number(b.accepted) - Number(a.accepted) ||
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
  }

  syncRead();
  return mockDb.answers
    .filter((a) => a.questionId === questionId)
    .sort(
      (a, b) =>
        Number(b.accepted) - Number(a.accepted) ||
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
}

export async function countAnswers(questionId: string): Promise<number> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { count } = await supabase
      .from("answers")
      .select("id", { count: "exact", head: true })
      .eq("question_id", questionId);
    return count ?? 0;
  }
  syncRead();
  return mockDb.answers.filter((a) => a.questionId === questionId).length;
}

export interface NewAnswerInput {
  questionId: string;
  authorId: string;
  content: string;
  code?: string;
}

export async function createAnswer(input: NewAnswerInput): Promise<Answer> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("answers")
      .insert({
        question_id: input.questionId,
        author_id: input.authorId,
        content: input.content,
        code: input.code?.trim() ? input.code : null,
        accepted: false,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();
    if (error) throw new Error("답변 등록에 실패했습니다.");
    return rowToAnswer(data as unknown as AnswerRow);
  }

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

export async function acceptAnswer(answerId: string, questionId: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("answers")
      .select("id")
      .eq("id", answerId)
      .maybeSingle();
    if (!data) return false;
    await supabase.from("answers").update({ accepted: false }).eq("question_id", questionId);
    const { error } = await supabase
      .from("answers")
      .update({ accepted: true })
      .eq("id", answerId);
    return !error;
  }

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
