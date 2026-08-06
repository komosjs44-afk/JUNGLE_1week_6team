import { findProfile } from "@/lib/mock/db";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * 작성자 이름 해석 (이중 모드)
 * - Supabase 설정 시: profiles 테이블 조회 (배치)
 * - 미설정(Mock) 시: 파일 기반 프로필 조회
 */
export async function resolveProfileNames(ids: string[]): Promise<Map<string, string>> {
  const unique = Array.from(new Set(ids.filter(Boolean)));
  const map = new Map<string, string>();

  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("profiles")
      .select("id, name")
      .in("id", unique.length ? unique : [""]);
    for (const p of data ?? []) map.set(p.id, p.name);
    return map;
  }

  for (const id of unique) {
    const p = findProfile(id);
    if (p) map.set(p.id, p.name);
  }
  return map;
}

export async function resolveProfileName(id: string): Promise<string> {
  const map = await resolveProfileNames([id]);
  return map.get(id) ?? "알 수 없음";
}
