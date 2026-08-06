import { redirect } from "next/navigation";
import ProjectJoinForm from "@/components/projects/ProjectJoinForm";
import { getServerUser } from "@/lib/services/session";

export const metadata = { title: "프로젝트 참여" };

export default async function JoinProjectPage() {
  const user = await getServerUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <header>
        <h1 className="text-lg font-semibold tracking-tight text-foreground">Join Project</h1>
      </header>
      <div className="surface-card p-6">
        <ProjectJoinForm />
      </div>
    </div>
  );
}