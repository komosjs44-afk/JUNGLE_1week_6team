import { cookies } from "next/headers";
import type { User } from "@/lib/types";
import { getUserById } from "@/lib/services/auth.service";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { SESSION_COOKIE } from "@/lib/constants";

export { SESSION_COOKIE };

/**
 * 서버 컴포넌트에서 현재 로그인 사용자를 가져온다.
 * - Supabase 설정 시: 쿠키 기반 Supabase Auth 세션 → profiles 조회
 * - 미설정(Mock) 시: mock_session 쿠키 → Mock 계정 조회
 */
export async function getServerUser(): Promise<User | null> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("name")
      .eq("id", user.id)
      .maybeSingle();

    return {
      id: user.id,
      name: profile?.name ?? (user.user_metadata?.name as string | undefined) ?? "사용자",
      email: user.email ?? "",
      createdAt: user.created_at,
    };
  }

  const store = await cookies();
  const id = store.get(SESSION_COOKIE)?.value;
  if (!id) return null;
  return getUserById(id);
}

export function requireUserId(user: User | null): string {
  if (!user) throw new Error("로그인이 필요합니다.");
  return user.id;
}