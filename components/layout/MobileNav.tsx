"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { X, LogOut } from "lucide-react";
import type { User } from "@/lib/types";
import { LogoMark } from "@/components/layout/AppHeader";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import ThemeToggle from "@/components/layout/ThemeToggle";
import Button from "@/components/common/Button";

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
          <LogoMark />
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button
              type="button"
              onClick={onClose}
              className="focus-ring rounded-md p-2 text-secondary hover:bg-surface-muted"
              aria-label="메뉴 닫기"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="모바일 내비게이션">
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-faint">
            서비스
          </p>
          <ul className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              if (item.disabled || !item.href) {
                return (
                  <li key={item.label}>
                    <span
                      aria-disabled="true"
                      className="flex cursor-not-allowed items-center gap-2.5 rounded-md px-3 py-2.5 text-sm text-faint"
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.5} />
                      {item.label}
                      <span className="ml-auto rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-muted">
                        곧 제공
                      </span>
                    </span>
                  </li>
                );
              }
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={`focus-ring flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm transition-colors ${
                      active
                        ? "bg-accent-softer font-medium text-accent-strong"
                        : "text-body hover:bg-surface-muted"
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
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
              <Button href="/login" onClick={onClose} variant="secondary" className="flex-1">
                로그인
              </Button>
              <Button href="/signup" onClick={onClose} className="flex-1">
                가입하기
              </Button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}