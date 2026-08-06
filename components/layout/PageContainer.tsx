import AppShell from "@/components/layout/AppShell";
import AppSidebar from "@/components/layout/AppSidebar";
import { getServerUser } from "@/lib/services/session";

export default async function PageContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getServerUser();

  return (
    <div className="flex min-h-dvh flex-col">
      <AppShell user={user} />
      <div className="mx-auto w-full max-w-[1320px] flex-1 px-4 lg:px-5">
        <div className="flex gap-6">
          <div className="hidden lg:block">
            <AppSidebar />
          </div>
          <main className="min-w-0 flex-1 py-6">{children}</main>
        </div>
      </div>
      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-1 px-4 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span className="font-semibold text-secondary">DevArchive</span> — 팀 개발 지식
            아카이브
          </p>
          <p>같은 오류를 두 번 해결하지 않도록.</p>
        </div>
      </footer>
    </div>
  );
}