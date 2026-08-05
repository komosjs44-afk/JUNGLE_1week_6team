"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { House, MessagesSquare, Tags, PenSquare, X, LogOut } from "lucide-react";
import type { User } from "@/lib/types";
import { Logo } from "@/components/layout/AppHeader";

export default function MobileNav({
  open,
  onClose,
  user,
}: {
  open: boolean;
  onClose: () => void;
  user: User | null;
}) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      onClose();
      router.push("/");
      router.refresh();
    }
  }

  const items = [
    { href: "/", label: "홈", icon: House },
    { href: "/questions", label: "질문", icon: MessagesSquare },
    { href: "/tags", label: "태그", icon: Tags },
  ];

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-foreground/30 transition-opacity lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-surface transition-transform duration-200 lg:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="모바일 메뉴"
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            className="focus-ring rounded-md p-2 text-secondary hover:bg-surface-muted"
            aria-label="메뉴 닫기"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="모바일 내비게이션">
          <ul className="space-y-0.5">
            {items.map(({ href, label, icon: Icon }) => {
              const active =
                href === "/"
                  ? pathname === "/"
                  : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={`focus-ring flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm transition-colors ${
                      active
                        ? "bg-accent-softer font-medium text-accent-strong"
                        : "text-body hover:bg-surface-muted"
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 border-t border-border pt-4">
            <Link
              href="/questions/ask"
              onClick={onClose}
              className="focus-ring flex items-center gap-2.5 rounded-md bg-accent px-3 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
            >
              <PenSquare className="h-4 w-4" strokeWidth={1.75} />
              질문하기
            </Link>
          </div>
        </nav>

        <div className="border-t border-border p-3">
          {user ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent-strong">
                  {user.name.slice(0, 1)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                  <p className="truncate text-xs text-muted">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="focus-ring rounded-md p-2 text-secondary hover:bg-surface-muted"
                aria-label="로그아웃"
              >
                <LogOut className="h-4.5 w-4.5" strokeWidth={1.75} />
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link
                href="/login"
                onClick={onClose}
                className="focus-ring flex-1 rounded-md border border-border-strong px-3 py-2 text-center text-sm font-medium text-secondary hover:bg-surface-muted"
              >
                로그인
              </Link>
              <Link
                href="/signup"
                onClick={onClose}
                className="focus-ring flex-1 rounded-md bg-accent px-3 py-2 text-center text-sm font-medium text-white hover:bg-accent-strong"
              >
                가입하기
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}