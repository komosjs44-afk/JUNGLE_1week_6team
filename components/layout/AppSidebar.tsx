"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderKanban } from "lucide-react";
import { NAV_ITEMS, type NavItem } from "@/components/layout/nav-items";
import type { User } from "@/lib/types";

function NavLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: NavItem["icon"];
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`focus-ring relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors ${
        active
          ? "bg-accent-softer font-medium text-accent-strong"
          : "text-secondary hover:bg-surface-muted hover:text-foreground"
      }`}
    >
      {active && (
        <span
          className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-accent"
          aria-hidden="true"
        />
      )}
      <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={active ? 2 : 1.75} />
      {label}
    </Link>
  );
}

function DisabledItem({ item }: { item: NavItem }) {
  const Icon = item.icon;
  return (
    <span
      aria-disabled="true"
      title="준비 중인 기능입니다"
      className="flex cursor-not-allowed items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] text-faint"
    >
      <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.5} />
      {item.label}
      <span className="ml-auto rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-muted">
        곧 제공
      </span>
    </span>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-faint">
      {children}
    </p>
  );
}

export default function AppSidebar({
  user,
  projectsCount,
  solvedRate,
  knowledgeCount,
}: {
  user: User | null;
  projectsCount: number;
  solvedRate: number;
  knowledgeCount: number;
}) {
  const pathname = usePathname();

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-60 shrink-0 flex-col border-r border-border bg-surface lg:flex">
      <div className="thin-scroll flex flex-1 flex-col overflow-y-auto px-3 py-5">
        <SectionLabel>서비스</SectionLabel>
        <nav aria-label="서비스 네비게이션" className="space-y-0.5">
          {NAV_ITEMS.map((item) =>
            item.disabled || !item.href ? (
              <DisabledItem key={item.label} item={item} />
            ) : (
              <NavLink
                key={item.label}
                {...item}
                href={item.href}
                active={isActive(item.href)}
              />
            ),
          )}
        </nav>
      </div>

      <div className="border-t border-border p-3">
        {user ? (
          <div className="surface-panel p-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-sm font-bold text-secondary">
                {user.name.slice(0, 1)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
            </div>

            <div className="mt-3 h-px bg-border" />

            <div className="mt-3 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-secondary">
                  <FolderKanban className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Projects
                </span>
                <span className="font-semibold text-foreground">{projectsCount}</span>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-secondary">Knowledge</span>
                  <span className="font-semibold text-solved">{solvedRate}%</span>
                </div>
                <div
                  className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-muted"
                  role="progressbar"
                  aria-valuenow={solvedRate}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-solved transition-[width] duration-500"
                    style={{ width: `${Math.min(100, Math.max(0, solvedRate))}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-faint">
                  {knowledgeCount.toLocaleString()} records
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="px-1 text-center text-xs text-muted">
            로그인하면 프로젝트를 관리할 수 있습니다.
          </p>
        )}
      </div>
    </aside>
  );
}