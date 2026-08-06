"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface Tab {
  key: string;
  href: string;
  prefix: string;
  label: string;
  disabled?: boolean;
}

export default function ProjectTabs({ projectId }: { projectId: string }) {
  const pathname = usePathname();
  const base = `/projects/${projectId}`;

  const tabs: Tab[] = [
    { key: "overview", href: base, prefix: "", label: "Overview" },
    { key: "questions", href: `${base}/questions`, prefix: "questions", label: "Questions" },
    { key: "knowledge", href: `${base}/tags`, prefix: "tags", label: "Knowledge" },
    { key: "ai-drafts", href: `${base}/questions/ask`, prefix: "ask", label: "AI Drafts", disabled: true },
    { key: "members", href: `${base}/members`, prefix: "members", label: "Members" },
    { key: "settings", href: `${base}/settings`, prefix: "settings", label: "Settings", disabled: true },
  ];

  const active = (tab: Tab) => {
    if (tab.prefix === "") return pathname === base;
    const rest = pathname.slice(base.length + 1);
    return rest === tab.prefix || rest.startsWith(`${tab.prefix}/`);
  };

  return (
    <nav aria-label="프로젝트 워크스페이스" className="flex items-center gap-0.5 overflow-x-auto border-b border-border">
      {tabs.map((tab) => {
        const isActive = active(tab);
        if (tab.disabled) {
          return (
            <span
              key={tab.key}
              aria-disabled="true"
              title="준비 중인 기능입니다"
              className="flex cursor-not-allowed items-center gap-1.5 whitespace-nowrap px-3 pb-2.5 pt-1 text-sm text-faint"
            >
              {tab.label}
              <span className="rounded bg-surface-muted px-1 py-0.5 text-[9px] font-medium text-muted">
                곧
              </span>
            </span>
          );
        }
        return (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={`-mb-px border-b-2 whitespace-nowrap px-3 pb-2.5 pt-1 text-sm font-medium transition-colors ${
              isActive
                ? "border-accent text-accent-strong"
                : "border-transparent text-secondary hover:border-border-strong hover:text-foreground"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}