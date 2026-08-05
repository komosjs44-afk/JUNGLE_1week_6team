"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";

export default function AnswerForm({
  questionId,
  loggedIn,
}: {
  questionId: string;
  loggedIn: boolean;
}) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [code, setCode] = useState("");
  const [state, setState] = useState<"idle" | "submitting" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "submitting") return;
    if (!content.trim()) {
      setError("답변 내용을 입력해 주세요.");
      setState("error");
      return;
    }
    setState("submitting");
    setError("");
    try {
      const res = await fetch("/api/answers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, content, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) setError("로그인이 필요합니다.");
        else throw new Error(data.error ?? "답변 등록에 실패했습니다.");
        setState("error");
        return;
      }
      setContent("");
      setCode("");
      setState("idle");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "답변 등록에 실패했습니다.");
      setState("error");
    }
  }

  if (!loggedIn) {
    return (
      <div className="rounded-xl border border-dashed border-border-strong bg-surface p-6 text-center">
        <p className="text-sm text-secondary">답변을 작성하려면 로그인이 필요합니다.</p>
        <div className="mt-3 flex justify-center gap-2">
          <Link
            href="/login"
            className="focus-ring rounded-md border border-border-strong px-3.5 py-2 text-sm font-medium text-secondary hover:bg-surface-muted"
          >
            로그인
          </Link>
          <Link
            href="/signup"
            className="focus-ring rounded-md bg-accent px-3.5 py-2 text-sm font-medium text-white hover:bg-accent-strong"
          >
            가입하기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <h3 className="text-lg font-semibold text-foreground">답변 작성</h3>
      <div>
        <label htmlFor="ans-content" className="mb-1 block text-sm font-medium text-foreground">
          답변 내용
        </label>
        <textarea
          id="ans-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
          placeholder="이 문제를 어떻게 해결했는지 공유해 주세요."
          className="focus-ring w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-faint"
        />
      </div>
      <div>
        <label htmlFor="ans-code" className="mb-1 block text-sm font-medium text-foreground">
          코드 또는 명령어{" "}
          <span className="font-normal text-muted">(선택)</span>
        </label>
        <textarea
          id="ans-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          rows={4}
          placeholder="해결에 사용한 코드/명령어를 붙여넣으세요."
          className="focus-ring w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder:text-faint"
        />
      </div>
      {error && (
        <p className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>
      )}
      <div>
        <button
          type="submit"
          disabled={state === "submitting"}
          className="focus-ring inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
        >
          {state === "submitting" && (
            <LoaderCircle className="h-4 w-4 animate-spin-slow" strokeWidth={2} />
          )}
          {state === "submitting" ? "등록 중..." : "답변 등록"}
        </button>
      </div>
    </form>
  );
}