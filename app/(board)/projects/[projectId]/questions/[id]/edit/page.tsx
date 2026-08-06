import { notFound, redirect } from "next/navigation";
import QuestionForm from "@/components/questions/QuestionForm";
import { getServerUser } from "@/lib/services/session";
import { getQuestionSummaryById } from "@/lib/services/questions.service";

export const metadata = { title: "기록 수정" };

export default async function EditQuestionPage({
  params,
}: {
  params: Promise<{ projectId: string; id: string }>;
}) {
  const { projectId, id } = await params;
  const user = await getServerUser();
  if (!user) redirect("/login");

  const question = await getQuestionSummaryById(id);
  if (!question || question.projectId !== projectId) notFound();
  if (question.authorId !== user.id) {
    redirect(`/projects/${projectId}/questions/${id}`);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-lg font-semibold tracking-tight text-foreground">Edit Post</h1>
      </header>
      <QuestionForm
        mode="edit"
        questionId={id}
        projectId={projectId}
        initial={{
          title: question.title,
          problem: question.problem,
          environment: question.environment,
          errorMessage: question.errorMessage,
          cause: question.cause,
          attempts: question.attempts,
          solution: question.solution,
          warning: question.warning,
          summary: question.summary,
          tags: question.tags,
          status: question.status,
          important: question.important,
        }}
      />
    </div>
  );
}
