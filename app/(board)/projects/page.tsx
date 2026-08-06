import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, KeyRound } from "lucide-react";
import { getServerUser } from "@/lib/services/session";
import { getMyProjects } from "@/lib/services/projects.service";

export const metadata = { title: "내 프로젝트" };

export default async function ProjectsPage() {
  const user = await getServerUser();
  if (!user) redirect("/login");

  const projects = await getMyProjects(user.id);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-foreground">내 프로젝트</h1>
          <p className="mt-1 text-sm text-secondary">참여 중인 프로젝트를 선택하거나 새로 만들어 보세요.</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/projects/join"
            className="focus-ring inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3.5 py-2 text-sm font-medium text-foreground hover:bg-surface-muted"
          >
            <KeyRound className="h-4 w-4" strokeWidth={1.75} />
            초대 코드로 참여
          </Link>
          <Link
            href="/projects/new"
            className="focus-ring inline-flex items-center gap-1.5 rounded-md bg-accent px-3.5 py-2 text-sm font-medium text-white hover:bg-accent-strong"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            새 프로젝트
          </Link>
        </div>
      </header>

      {projects.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-secondary">
          아직 참여 중인 프로젝트가 없습니다. 새로 만들거나 초대 코드로 참여해 보세요.
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {projects.map((p) => (
            <li key={p.id}>
              <Link
                href={`/projects/${p.id}/questions`}
                className="focus-ring block rounded-xl border border-border bg-surface p-4 hover:bg-surface-muted"
              >
                <p className="font-semibold text-foreground">{p.name}</p>
                {p.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-secondary">{p.description}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
