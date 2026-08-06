"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * 브라우저용 Supabase 클라이언트.
 * 현재 앱은 인증을 API Route로 처리하므로 UI에서는 거의 사용하지 않지만,
 * Supabase Realtime/직접 쿼리가 필요할 때 사용할 수 있다.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
