"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

export default function AcceptButton({
  questionId,
  answerId,
  accepted,
  disabled,
}: {
  questionId: string;
  answerId: string;
  accepted: boolean;
  disabled: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleAccept() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/answers/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answerId, questionId }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (accepted) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-solved-soft px-2.5 py-1 text-xs font-semibold text-solved">
        <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
        채택된 답변
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handleAccept}
      disabled={disabled || busy}
      title={disabled ? "질문 작성자만 채택할 수 있습니다." : "이 답변으로 채택"}
      className="focus-ring inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-secondary transition-colors hover:border-solved hover:text-solved disabled:cursor-not-allowed disabled:opacity-40"
    >
      <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
      채택
    </button>
  );
}