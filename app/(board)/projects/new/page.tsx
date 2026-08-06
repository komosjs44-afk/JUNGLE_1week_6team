import { redirect } from "next/navigation";
import ProjectCreateForm from "@/components/projects/ProjectCreateForm";
import { getServerUser } from "@/lib/services/session";

export const metadata = { title: "프로젝트 생성" };

export default async function NewProjectPage() {
  const user = await getServerUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <header>
        <h1 className="text-lg font-semibold tracking-tight text-foreground">New Project</h1>
      </header>
      <div className="surface-card p-6">
        <ProjectCreateForm />
      </div>
    </div>
  );
}