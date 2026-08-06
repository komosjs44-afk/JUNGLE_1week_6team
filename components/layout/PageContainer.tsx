import AppShell from "@/components/layout/AppShell";
import AppSidebar from "@/components/layout/AppSidebar";
import { getServerUser } from "@/lib/services/session";
import { getMyProjects } from "@/lib/services/projects.service";
import { getSidebarStats } from "@/lib/services/dashboard.service";

export default async function PageContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getServerUser();

  const projects = user ? await getMyProjects(user.id) : [];
  const searchProjects = projects.map((p) => ({ id: p.id, name: p.name }));

  const sidebarStats = user
    ? await getSidebarStats(user.id)
    : { projectsCount: 0, solvedRate: 0, knowledgeCount: 0 };

  return (
    <div className="flex min-h-dvh flex-col">
      <AppShell user={user} projects={searchProjects} />
      <div className="flex flex-1">
        <AppSidebar
          user={user}
          projectsCount={sidebarStats.projectsCount}
          solvedRate={sidebarStats.solvedRate}
          knowledgeCount={sidebarStats.knowledgeCount}
        />
        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1400px] px-4 py-6 lg:px-6">
            {children}
          </div>
        </main>
      </div>
      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-1 px-4 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between lg:px-6">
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