"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

export default function ProjectCreateForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "프로젝트 생성에 실패했습니다.");
        return;
      }
      router.push(`/projects/${data.project.id}/questions`);
      router.refresh();
    } catch {
      setError("네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="project-name" className="mb-1 block text-sm font-medium text-foreground">
          프로젝트 이름
        </label>
        <input
          id="project-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="예: 정글 6팀 개발로그"
          required
          className="focus-ring w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-faint"
        />
      </div>
      <div>
        <label htmlFor="project-desc" className="mb-1 block text-sm font-medium text-foreground">
          설명 (선택)
        </label>
        <textarea
          id="project-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="focus-ring w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-faint"
        />
      </div>

      {error && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="focus-ring inline-flex items-center justify-center gap-1.5 rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy && <LoaderCircle className="h-4 w-4 animate-spin-slow" strokeWidth={2} />}
        {busy ? "생성 중..." : "프로젝트 생성"}
      </button>
    </form>
  );
}
