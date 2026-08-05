import { Logo } from "@/components/layout/AppHeader";
import { BookOpenCheck, Lightbulb, FolderSearch } from "lucide-react";

const VALUES = [
  {
    icon: BookOpenCheck,
    title: "같은 오류를 두 번 해결하지 않기",
    description: "한 번 해결한 문제는 팀의 기록으로 남아 다시 찾아볼 수 있습니다.",
  },
  {
    icon: Lightbulb,
    title: "AI가 해결 과정을 정돈",
    description: "흩어진 개발 로그를 구조화된 문제·해결 문서로 정리해 드립니다.",
  },
  {
    icon: FolderSearch,
    title: "검색 가능한 지식 아카이브",
    description: "태그와 검색으로 팀이 쌓아온 해결 경험을 빠르게 찾습니다.",
  },
];

export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface lg:flex-row">
      <header className="flex h-14 items-center px-5 lg:hidden">
        <Logo />
      </header>

      <div className="hidden lg:flex lg:w-1/2 lg:flex-col lg:justify-between lg:border-r lg:border-border lg:bg-background lg:p-12">
        <Logo />
        <div className="max-w-md space-y-8">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              팀 개발 지식 아카이브
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-secondary">
              문제 해결의 과정이 곧 팀의 자산입니다. 겪은 오류를 기록하고, 재사용 가능한
              해결 문서로 정리하세요.
            </p>
          </div>
          <ul className="space-y-5">
            {VALUES.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-accent">
                  <Icon className="h-4.5 w-4.5" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">{title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-faint">Stack Overflow 구조 기반 · 팀 고유 디자인</p>
      </div>

      <main className="flex flex-1 items-center justify-center px-4 py-10 lg:w-1/2">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}