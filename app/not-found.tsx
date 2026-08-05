import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-4">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-surface-muted text-muted">
        <SearchX className="h-7 w-7" strokeWidth={1.5} />
      </div>
      <div className="text-center">
        <p className="text-3xl font-semibold tracking-tight text-foreground">404</p>
        <p className="mt-1 text-sm text-secondary">찾을 수 없는 페이지입니다.</p>
      </div>
      <Link
        href="/questions"
        className="focus-ring rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
      >
        질문 목록으로
      </Link>
    </div>
  );
}