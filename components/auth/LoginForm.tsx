"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "로그인에 실패했습니다.");
        return;
      }
      router.push("/questions");
      router.refresh();
    } catch {
      setError("네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">로그인</h1>
      <p className="mt-1 text-sm text-secondary">팀 지식 아카이브에 다시 돌아오신 것을 환영합니다.</p>

      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="mb-1 block text-sm font-medium text-foreground">
            이메일
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@jungle.dev"
            required
            className="focus-ring w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-faint"
          />
        </div>
        <div>
          <label htmlFor="login-password" className="mb-1 block text-sm font-medium text-foreground">
            비밀번호
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••"
            required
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
          className="focus-ring inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy && <LoaderCircle className="h-4 w-4 animate-spin-slow" strokeWidth={2} />}
          {busy ? "로그인 중..." : "로그인"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-secondary">
        아직 계정이 없나요?{" "}
        <Link href="/signup" className="focus-ring rounded font-medium text-accent hover:underline">
          회원가입
        </Link>
      </p>

      <div className="mt-6 rounded-md bg-surface-muted px-3 py-2.5 text-xs text-muted">
        <p className="font-medium text-secondary">시연용 계정</p>
        <p className="mt-0.5">
          이메일: <code className="font-mono">leehyeon@jungle.dev</code> / 비밀번호:{" "}
          <code className="font-mono">1111</code>
        </p>
      </div>
    </div>
  );
}