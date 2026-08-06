"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/common/ConfirmDialog";

export default function QuestionActions({
  questionId,
  projectId,
}: {
  questionId: string;
  projectId: string;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    setBusy(true);
    try {
      const res = await fetch(`/api/questions/${questionId}`, { method: "DELETE" });
      if (res.ok) {
        router.push(`/projects/${projectId}/questions`);
        router.refresh();
      }
    } finally {
      setBusy(false);
      setConfirmOpen(false);
    }
  }

  return (
    <div className="flex items-center gap-1.5">
      <Link
        href={`/projects/${projectId}/questions/${questionId}/edit`}
        className="focus-ring inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-secondary transition-colors hover:bg-surface-muted hover:text-foreground"
      >
        <Pencil className="h-4 w-4" strokeWidth={1.75} />
        수정
      </Link>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        className="focus-ring inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-secondary transition-colors hover:bg-danger-soft hover:text-danger"
      >
        <Trash2 className="h-4 w-4" strokeWidth={1.75} />
        삭제
      </button>
      <ConfirmDialog
        open={confirmOpen}
        title="질문을 삭제하시겠어요?"
        description="삭제한 질문과 답변은 복구할 수 없습니다."
        confirmLabel="삭제"
        busy={busy}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}