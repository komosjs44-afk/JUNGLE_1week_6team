import { cookies } from "next/headers";
import type { User } from "@/lib/types";
import { getUserById } from "@/lib/services/auth.service";

export const SESSION_COOKIE = "mock_session";

/**
 * 서버 컴포넌트에서 현재 로그인 사용자를 가져온다.
 * 실제 Supabase Auth로 전환 시 createServerClient + cookies 기반 세션으로 대체한다.
 */
export async function getServerUser(): Promise<User | null> {
  const store = await cookies();
  const id = store.get(SESSION_COOKIE)?.value;
  if (!id) return null;
  return getUserById(id);
}

export function requireUserId(user: User | null): string {
  if (!user) throw new Error("로그인이 필요합니다.");
  return user.id;
}