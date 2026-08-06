/**
 * Supabase 설정 확인.
 * 환경변수가 있으면 실제 Supabase, 없으면 Mock(파일 기반) 저장소를 사용한다.
 */
export const isSupabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);
