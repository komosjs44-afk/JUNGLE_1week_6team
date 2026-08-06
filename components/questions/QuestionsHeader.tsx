import { PenSquare } from "lucide-react";
import Button from "@/components/common/Button";

export default function QuestionsHeader({
  total,
  projectId,
}: {
  total: number;
  projectId: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <h1 className="text-lg font-semibold tracking-tight text-foreground">Questions</h1>
        <span className="rounded-md bg-surface-muted px-1.5 py-0.5 text-xs font-medium text-secondary">
          {total.toLocaleString()}
        </span>
      </div>
      <Button href={`/projects/${projectId}/questions/ask`}>
        <PenSquare className="h-4 w-4" strokeWidth={1.75} />
        New Post
      </Button>
    </div>
  );
}