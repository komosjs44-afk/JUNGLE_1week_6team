"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, PenSquare, LogOut } from "lucide-react";
import type { User } from "@/lib/types";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="focus-ring flex items-center gap-2.5 rounded-md">
      <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent font-mono text-sm font-bold text-white">
        {"</>"}
      </span>
      <span className={`text-[15px] font-semibold tracking-tight ${light ? "text-white" : "text-foreground"}`}>
        DevArchive
      </span>
    </Link>
  );
}

function GlobalSearch() {
  const router = useRouter();
  const [value, setValue] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (!q) return;
    router.push(`/questions?q=${encodeURIComponent(q)}`);
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      className="flex w-full items-center gap-2 rounded-md border border-border bg-background px-2.5 focus-within:border-accent/60 focus-within:ring-2 focus-within:ring-accent/15"
    >
      <Search className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.75} />
      <label htmlFor="global-search" className="sr-only">
        질문 검색
      </label>
      <input
        id="global-search"
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="문제, 오류 메시지, 태그로 검색"
        className="h-9 w-full bg-transparent text-sm text-foreground placeholder:text-faint focus:outline-none"
      />
    </form>
  );
}

function UserMenu({ user }: { user: User | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setOpen(false);
      router.push("/");
      router.refresh();
    }
  }

  if (!user) {
    return (
      <div className="flex items-center gap-1.5">
        <Link
          href="/login"
          className="focus-ring rounded-md px-3 py-1.5 text-sm font-medium text-secondary transition-colors hover:text-accent"
        >
          로그인
        </Link>
        <Link
          href="/signup"
          className="focus-ring rounded-md border border-accent/60 px-3 py-1.5 text-sm font-medium text-accent transition-colors hover:bg-accent-soft"
        >
          가입
        </Link>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="focus-ring flex items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-surface-muted"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent-strong">
          {user.name.slice(0, 1)}
        </span>
        <span className="hidden text-sm font-medium text-body md:inline">{user.name}</span>
        <span className="sr-only">사용자 메뉴 열기</span>
      </button>
      {open && (
        <>
          <button
            className="fixed inset-0 z-30 cursor-default"
            aria-label="메뉴 닫기"
            onClick={() => setOpen(false)}
          />
          <div
            role="menu"
            className="absolute right-0 z-40 mt-1.5 w-52 overflow-hidden rounded-lg border border-border bg-surface shadow-sm"
          >
            <div className="border-b border-border px-3.5 py-3">
              <p className="text-sm font-semibold text-foreground">{user.name}</p>
              <p className="mt-0.5 truncate text-xs text-muted">{user.email}</p>
            </div>
            <Link
              href="/questions/ask"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-3.5 py-2.5 text-sm text-body transition-colors hover:bg-surface-muted"
            >
              <PenSquare className="h-4 w-4 text-muted" strokeWidth={1.75} />
              질문 작성
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm text-body transition-colors hover:bg-surface-muted"
            >
              <LogOut className="h-4 w-4 text-muted" strokeWidth={1.75} />
              로그아웃
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function AppHeader({
  user,
  onOpenMenu,
}: {
  user: User | null;
  onOpenMenu?: () => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1320px] items-center gap-3 px-4">
        <button
          type="button"
          onClick={onOpenMenu}
          className="focus-ring -ml-1 rounded-md p-2 text-secondary hover:bg-surface-muted lg:hidden"
          aria-label="메뉴 열기"
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} />
        </button>
        <Logo />
        <div className="mx-auto hidden w-full max-w-md flex-1 px-2 sm:block">
          <GlobalSearch />
        </div>
        <Link
          href="/questions/ask"
          className="focus-ring ml-auto hidden items-center gap-1.5 rounded-md bg-accent px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong sm:inline-flex"
        >
          <PenSquare className="h-4 w-4" strokeWidth={1.75} />
          질문하기
        </Link>
        <UserMenu user={user} />
      </div>
    </header>
  );
}