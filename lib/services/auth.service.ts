import {
  getAccounts,
  mockDb,
  nextProfileId,
  persistDb,
  saveAccounts,
  setCurrentUserId,
  syncRead,
  getCurrentUserId,
  type StoredAccount,
} from "@/lib/mock/db";
import type { Profile, User } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/constants";

const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
};

/**
 * 인증 서비스 (이중 모드)
 * - Supabase 설정 시: Supabase Auth 사용 (세션 쿠키는 @supabase/ssr 가 관리)
 * - 미설정(Mock) 시: 파일 기반 계정 + mock_session 쿠키
 */

export function convertAccountToUser(a: StoredAccount): User {
  return { id: a.id, name: a.name, email: a.email, createdAt: new Date().toISOString() };
}

interface SupabaseUserLike {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown>;
  created_at?: string;
}

function supabaseUserToUser(u: SupabaseUserLike, fallbackEmail = ""): User {
  return {
    id: u.id,
    name: (u.user_metadata?.name as string | undefined) ?? "사용자",
    email: u.email ?? fallbackEmail,
    createdAt: u.created_at ?? new Date().toISOString(),
  };
}

function mapAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("already registered") || m.includes("already exists")) {
    return "이미 가입된 이메일입니다.";
  }
  if (m.includes("invalid login")) {
    return "이메일 또는 비밀번호가 올바르지 않습니다.";
  }
  if (m.includes("password")) {
    return "비밀번호 규칙을 확인해 주세요. (최소 6자)";
  }
  return "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
}

export async function login(email: string, password: string): Promise<User> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error || !data.user) {
      throw new Error("이메일 또는 비밀번호가 올바르지 않습니다.");
    }
    return supabaseUserToUser(data.user, email);
  }

  // Mock 경로
  syncRead();
  const accounts = getAccounts();
  const account = accounts.find(
    (a) => a.email.toLowerCase() === email.trim().toLowerCase(),
  );
  if (!account || account.password !== password) {
    throw new Error("이메일 또는 비밀번호가 올바르지 않습니다.");
  }
  setCurrentUserId(account.id);
  if (!mockDb.profiles.some((p) => p.id === account.id)) {
    mockDb.profiles.push({
      id: account.id,
      name: account.name,
      createdAt: new Date().toISOString(),
    });
    persistDb();
  }
  const store = await cookies();
  store.set(SESSION_COOKIE, account.id, SESSION_COOKIE_OPTIONS);
  return convertAccountToUser(account);
}

export async function signup(input: {
  name: string;
  email: string;
  password: string;
}): Promise<User> {
  const email = input.email.trim().toLowerCase();
  if (!input.name.trim()) throw new Error("이름을 입력해 주세요.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("올바른 이메일 형식이 아닙니다.");
  }
  if ((input.password ?? "").length < 4) {
    throw new Error("비밀번호는 4자 이상 입력해 주세요.");
  }

  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password: input.password,
      options: { data: { name: input.name.trim() } },
    });
    if (error) throw new Error(mapAuthError(error.message));
    const sbUser = data.user;
    if (!sbUser) throw new Error("회원가입에 실패했습니다. 잠시 후 다시 시도해 주세요.");

    // profiles 기록 (DB 가입 트리거가 없어도 안전하게 upsert)
    await supabase.from("profiles").upsert({ id: sbUser.id, name: input.name.trim() });
    return { id: sbUser.id, name: input.name.trim(), email, createdAt: new Date().toISOString() };
  }

  // Mock 경로
  syncRead();
  const accounts = getAccounts();
  if (accounts.some((a) => a.email === email)) {
    throw new Error("이미 가입된 이메일입니다.");
  }
  const id = nextProfileId();
  const account: StoredAccount = {
    id,
    name: input.name.trim(),
    email,
    password: input.password,
  };
  saveAccounts([...accounts, account]);
  mockDb.profiles.push({ id, name: input.name.trim(), createdAt: new Date().toISOString() });
  persistDb();
  setCurrentUserId(id);
  const store = await cookies();
  store.set(SESSION_COOKIE, id, SESSION_COOKIE_OPTIONS);
  return convertAccountToUser(account);
}

export async function logout(): Promise<void> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
    return;
  }
  setCurrentUserId(null);
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<User | null> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    return supabaseUserToUser(user);
  }
  const id = getCurrentUserId();
  if (!id) return null;
  const account = getAccounts().find((a) => a.id === id) ?? null;
  return account ? convertAccountToUser(account) : null;
}

export function currentProfile(): Profile | null {
  const id = getCurrentUserId();
  if (!id) return null;
  syncRead();
  return mockDb.profiles.find((p) => p.id === id) ?? null;
}

/** Mock 모드에서 session.ts가 쿠키의 사용자 id로 사용자를 해석할 때 사용 */
export function getUserById(id: string): User | null {
  const account = getAccounts().find((a) => a.id === id) ?? null;
  return account ? convertAccountToUser(account) : null;
}
