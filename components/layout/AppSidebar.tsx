"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, MessagesSquare, Tags } from "lucide-react";

const ITEMS = [
  { href: "/", label: "홈", icon: House },
  { href: "/questions", label: "질문", icon: MessagesSquare },
  { href: "/tags", label: "태그", icon: Tags },
];

export default function AppSidebar() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    if (href === "/questions") {
      return pathname === "/questions" || pathname.startsWith("/questions/");
    }
    return pathname.startsWith(href);
  }

  return (
    <nav aria-label="메인 내비게이션" className="w-[200px] shrink-0 pt-6">
      <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-faint">
        탐색
      </p>
      <ul className="space-y-0.5">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`focus-ring relative flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
                  active
                    ? "bg-accent-softer font-medium text-accent-strong"
                    : "text-body hover:bg-surface-muted hover:text-foreground"
                }`}
              >
                {active && (
                  <span
                    className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                )}
                <Icon className="h-4 w-4" strokeWidth={1.75} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-8 px-3">
        <div className="rounded-lg border border-border bg-surface-muted p-3">
          <p className="text-xs font-semibold text-foreground">팀 지식 아카이브</p>
          <p className="mt-1 text-xs leading-relaxed text-secondary">
            같은 오류를 두 번 해결하지 않도록, 해결 과정을 기록으로 남깁니다.
          </p>
        </div>
      </div>
    </nav>
  );
}