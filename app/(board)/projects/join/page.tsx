import { redirect } from "next/navigation";
import ProjectJoinForm from "@/components/projects/ProjectJoinForm";
import { getServerUser } from "@/lib/services/session";

export const metadata = { title: "프로젝트 참여" };

export default async function JoinProjectPage() {
  const user = await getServerUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-md space-y-6">
      <header>
        <h1 className="text-[26px] font-semibold tracking-tight text-foreground">프로젝트 참여</h1>
        <p className="mt-1 text-sm text-secondary">팀원에게 받은 초대 코드를 입력해 주세요.</p>
      </header>
      <ProjectJoinForm />
    </div>
  );
}
