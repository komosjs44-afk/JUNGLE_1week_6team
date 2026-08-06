import { redirect } from "next/navigation";
import QuestionForm from "@/components/questions/QuestionForm";
import { getServerUser } from "@/lib/services/session";

export const metadata = { title: "AI 기록 작성" };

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
        <h1 className="text-lg font-semibold tracking-tight text-foreground">New Post</h1>
      </header>
      <QuestionForm mode="create" projectId={projectId} />
    </div>
  );
}
