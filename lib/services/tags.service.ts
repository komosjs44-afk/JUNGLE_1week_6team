import { TAG_DESCRIPTIONS } from "@/lib/mock/db";
import { getAllQuestionsRaw, getTagsByCount } from "@/lib/repositories/questions.repository";
import type { Tag } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/** Supabase questions.tags 집계용 로우 */
interface TagRow {
  tags: string[] | null;
  created_at: string;
}

/**
 * 태그 개요 조회 (이중 모드, 프로젝트 스코핑)
 * - Supabase 설정 시: questions.tags 집계 + 최근 사용 시각 계산
 * - 미설정(Mock) 시: 프로젝트 소속 질문 기반으로 동일하게 집계
 */
export async function getTagsOverview(projectId: string): Promise<Tag[]> {
  const map = await getTagsByCount(projectId);

  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("questions")
      .select("tags, created_at")
      .eq("project_id", projectId);
    const rows = (data ?? []) as unknown as TagRow[];
    return buildTags(map, rows);
  }

  const questions = await getAllQuestionsRaw(projectId);
  const rows: TagRow[] = questions.map((q) => ({ tags: q.tags, created_at: q.createdAt }));
  return buildTags(map, rows);
}

function buildTags(map: Map<string, number>, rows: TagRow[]): Tag[] {
  const lastUsed = new Map<string, string>();
  for (const row of rows) {
    for (const t of row.tags ?? []) {
      const prev = lastUsed.get(t);
      if (!prev || new Date(row.created_at).getTime() > new Date(prev).getTime()) {
        lastUsed.set(t, row.created_at);
      }
    }
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({
      id: name,
      name,
      description: TAG_DESCRIPTIONS[name] ?? "개발 과정에서 겪은 문제와 해결 기록",
      questionCount: count,
      lastUsedAt: lastUsed.get(name) ?? new Date().toISOString(),
    }))
    .sort((a, b) => b.questionCount - a.questionCount);
}