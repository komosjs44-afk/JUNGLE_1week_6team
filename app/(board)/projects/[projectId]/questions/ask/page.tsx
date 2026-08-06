import { redirect } from "next/navigation";
import QuestionForm from "@/components/questions/QuestionForm";
import { getServerUser } from "@/lib/services/session";

export const metadata = { title: "질문 작성" };

export default async function AskPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const user = await getServerUser();
  if (!user) redirect("/login");

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-[26px] font-semibold tracking-tight text-foreground">질문 작성</h1>
        <p className="mt-1 text-sm text-secondary">
          직접 작성하거나, AI가 해결 기록을 구조화한 초안을 활용할 수 있습니다.
        </p>
      </header>
      <QuestionForm mode="create" projectId={projectId} />
    </div>
  );
}
