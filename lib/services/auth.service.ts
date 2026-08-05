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

/**
 * Mock 인증 서비스 (시연용).
 * 실제로는 Supabase Auth + httpOnly 쿠키로 세션을 관리하고,
 * profiles는 DB 트리거 또는 서버에서 생성한다. 이 파일은 그 자리를 Mock으로 대체한다.
 * 계정(이메일/비밀번호)은 파일 저장소에 보관되어 서버 인스턴스와 무관하게 동작한다.
 */

export function convertAccountToUser(a: StoredAccount): User {
  return { id: a.id, name: a.name, email: a.email, createdAt: new Date().toISOString() };
}

export function login(email: string, password: string): User {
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
  return convertAccountToUser(account);
}

export function signup(input: {
  name: string;
  email: string;
  password: string;
}): User {
  syncRead();
  const email = input.email.trim().toLowerCase();
  if (!input.name.trim()) throw new Error("이름을 입력해 주세요.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("올바른 이메일 형식이 아닙니다.");
  }
  if ((input.password ?? "").length < 4) {
    throw new Error("비밀번호는 4자 이상 입력해 주세요.");
  }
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
  mockDb.profiles.push({
    id,
    name: input.name.trim(),
    createdAt: new Date().toISOString(),
  });
  persistDb();
  setCurrentUserId(id);
  return convertAccountToUser(account);
}

export function logout(): void {
  setCurrentUserId(null);
}

export function getCurrentUser(): User | null {
  const id = getCurrentUserId();
  if (!id) return null;
  const account = getAccounts().find((a) => a.id === id) ?? null;
  return account ? convertAccountToUser(account) : null;
}

export function currentProfile(): Profile | null {
  const id = getCurrentUserId();
  if (!id) return null;
  return mockDb.profiles.find((p) => p.id === id) ?? null;
}

export function getUserById(id: string): User | null {
  const account = getAccounts().find((a) => a.id === id) ?? null;
  return account ? convertAccountToUser(account) : null;
}