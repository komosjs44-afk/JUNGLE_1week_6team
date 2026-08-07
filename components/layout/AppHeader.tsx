"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Bell, ChevronRight, LogOut, FolderKanban } from "lucide-react";
import type { User } from "@/lib/types";
import ThemeToggle from "@/components/layout/ThemeToggle";
import GlobalSearch, { type SearchProject } from "@/components/layout/GlobalSearch";

export function LogoMark({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="focus-ring flex items-center gap-2 rounded-md">
      <svg
        viewBox="0 0 128 128"
        className="h-7 w-7 shrink-0 drop-shadow-sm"
        aria-hidden="true"
      >
        <rect x="34" y="10" width="84" height="84" rx="18" className="fill-accent-soft" />
        <rect x="22" y="22" width="84" height="84" rx="18" fill="#60a5fa" />
        <rect x="10" y="34" width="84" height="84" rx="18" className="fill-accent" />
        <path
          d="M46 60 L30 76 L46 92"
          stroke="#fff"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M58 58 L46 94"
          stroke="#fff"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M58 60 L74 76 L58 92"
          stroke="#fff"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      <span
        className={`text-[15px] font-semibold tracking-tight ${light ? "text-white" : "text-foreground"}`}
      >
        DevArchive
      </span>
    </Link>
  );
}

interface Crumb {
  href?: string;
  label: string;
}

function useBreadcrumbs(
  pathname: string,
  projects: SearchProject[],
): Crumb[] {
  const segs = pathname.split("/").filter(Boolean);

  if (segs.length === 0 || segs[0] !== "projects") {
    return [{ href: "/", label: "Dashboard" }];
  }

  // /projects (목록)
  if (segs.length === 2) {
    return [
      { href: "/", label: "Dashboard" },
      { label: "Projects" },
    ];
  }

  // /projects/new, /projects/join
  if (segs[1] === "new" || segs[1] === "join") {
    return [
      { href: "/", label: "Dashboard" },
      { href: "/projects", label: "Projects" },
      { label: segs[1] === "new" ? "새 프로젝트" : "프로젝트 참여" },
    ];
  }

  // /projects/[id]/...
  const id = segs[1];
  const name = projects.find((p) => p.id === id)?.name ?? "프로젝트";
  const after = segs.slice(2);

  const crumbs: Crumb[] = [
    { href: "/", label: "Dashboard" },
    { href: "/projects", label: "Projects" },
    { href: `/projects/${id}`, label: name },
  ];

  if (after.length === 0) {
    return crumbs; // Overview
  }

  if (after[0] === "questions") {
    if (after[1] === "ask") {
      crumbs.push({ label: "AI 기록 작성" });
      return crumbs;
    }
    if (after[1] && after[2] === "edit") {
      crumbs.push(
        { href: `/projects/${id}/questions`, label: "게시판" },
        { label: "기록 수정" },
      );
      return crumbs;
    }
    if (after[1]) {
      crumbs.push(
        { href: `/projects/${id}/questions`, label: "게시판" },
        { label: "기록" },
      );
      return crumbs;
    }
    crumbs.push({ label: "게시판" });
    return crumbs;
  }

  if (after[0] === "tags") {
    crumbs.push({ href: `/projects/${id}/tags`, label: "Knowledge" });
    return crumbs;
  }
  if (after[0] === "members") {
    crumbs.push({ href: `/projects/${id}/members`, label: "팀원" });
    return crumbs;
  }
  if (after[0] === "settings") {
    crumbs.push({ label: "Settings" });
    return crumbs;
  }

  return crumbs;
}

function Notifications() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="알림"
        aria-haspopup="true"
        aria-expanded={open}
        className="icon-btn h-9 w-9 focus-ring"
      >
        <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
      </button>
      {open && (
        <div className="surface-panel animate-fade-slide-up absolute right-0 top-full z-50 mt-2 w-64 p-4 shadow-popover">
          <p className="text-sm font-semibold text-foreground">알림</p>
          <p className="mt-1.5 text-[13px] text-muted">아직 새로운 알림이 없습니다.</p>
        </div>
      )}
    </div>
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
      <Link
        href="/login"
        className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
      >
        로그인
      </Link>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="focus-ring flex items-center gap-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-surface-muted"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent-strong">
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
          <div role="menu" className="surface-panel animate-fade-slide-up absolute right-0 z-40 mt-2 w-56 overflow-hidden shadow-popover">
            <div className="border-b border-border px-3.5 py-3">
              <p className="text-sm font-semibold text-foreground">{user.name}</p>
              <p className="mt-0.5 truncate text-xs text-muted">{user.email}</p>
            </div>
            <Link
              href="/projects"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-3.5 py-2.5 text-sm text-body transition-colors hover:bg-surface-muted"
            >
              <FolderKanban className="h-4 w-4 text-muted" strokeWidth={1.75} />
              내 프로젝트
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
  projects,
  onOpenMenu,
}: {
  user: User | null;
  projects: SearchProject[];
  onOpenMenu?: () => void;
}) {
  const pathname = usePathname();
  const crumbs = useBreadcrumbs(pathname, projects);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 lg:px-6">
        <button
          type="button"
          onClick={onOpenMenu}
          className="icon-btn focus-ring -ml-1 h-9 w-9 lg:hidden"
          aria-label="메뉴 열기"
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} />
        </button>

        <div className="hidden lg:block">
          <LogoMark />
        </div>

        <nav aria-label="브레드크럼" className="hidden min-w-0 items-center gap-1 md:flex">
          {crumbs.map((c, i) => (
            <span key={i} className="flex min-w-0 items-center gap-1">
              {i > 0 && (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-faint" strokeWidth={2} />
              )}
              {c.href ? (
                <Link
                  href={c.href}
                  className="truncate text-[13px] text-secondary transition-colors hover:text-foreground"
                >
                  {c.label}
                </Link>
              ) : (
                <span className="truncate text-[13px] font-semibold text-foreground">
                  {c.label}
                </span>
              )}
            </span>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <GlobalSearch projects={projects} />
          <Notifications />
          <div className="mx-1 hidden h-6 w-px bg-border sm:block" />
          <ThemeToggle />
          <UserMenu user={user} />
        </div>
      </div>
    </header>
  );
}