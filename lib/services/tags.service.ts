import { getTags, TAG_DESCRIPTIONS } from "@/lib/mock/db";
import { getTagsByCount } from "@/lib/repositories/questions.repository";
import type { Tag } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/** Supabase questions.tags 집계용 로우 */
interface TagRow {
  tags: string[] | null;
  created_at: string;
}

/**
 * 태그 개요 조회 (이중 모드)
 * - Supabase 설정 시: questions.tags 집계 + 최근 사용 시각 계산
 * - 미설정(Mock) 시: 파일 기반 getTags() 재사용
 */
export async function getTagsOverview(): Promise<Tag[]> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase.from("questions").select("tags, created_at");
    const rows = (data ?? []) as unknown as TagRow[];
    const map = await getTagsByCount();
    return buildTags(map, rows);
  }
  return getTags();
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