import { redirect } from "next/navigation";
import ProjectCreateForm from "@/components/projects/ProjectCreateForm";
import { getServerUser } from "@/lib/services/session";

export const metadata = { title: "프로젝트 생성" };

export default async function NewProjectPage() {
  const user = await getServerUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-md space-y-6">
      <header>
        <h1 className="text-[26px] font-semibold tracking-tight text-foreground">프로젝트 생성</h1>
        <p className="mt-1 text-sm text-secondary">
          새 프로젝트를 만들면 자동으로 소유자(Owner)가 됩니다.
        </p>
      </header>
      <ProjectCreateForm />
    </div>
  );
}
