"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, X, LoaderCircle } from "lucide-react";
import type { QuestionStatus } from "@/lib/types";
import type { AiDraftResponse } from "@/lib/types/ai";

interface FormValues {
  title: string;
  problem: string;
  environment: string;
  errorMessage: string;
  cause: string;
  attempts: string;
  solution: string;
  warning: string;
  summary: string;
  tags: string[];
  status: QuestionStatus;
}

const INITIAL: FormValues = {
  title: "",
  problem: "",
  environment: "",
  errorMessage: "",
  cause: "",
  attempts: "",
  solution: "",
  warning: "",
  summary: "",
  tags: [],
  status: "solved",
};

function field(
  label: string,
  description: string,
  value: string,
  onChange: (v: string) => void,
  opts: {
    multiline?: boolean;
    mono?: boolean;
    placeholder?: string;
    rows?: number;
    required?: boolean;
    description?: string;
    id: string;
  },
) {
  return (
    <div>
      <label htmlFor={opts.id} className="mb-1 block text-sm font-medium text-foreground">
        {label}
        {opts.required && (
          <span className="ml-1 text-danger" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {opts.description && (
        <p className="mb-1.5 text-xs text-muted">{opts.description}</p>
      )}
      {opts.multiline ? (
        <textarea
          id={opts.id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={opts.placeholder}
          rows={opts.rows ?? 4}
          className={`focus-ring w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-faint ${
            opts.mono ? "font-mono" : ""
          }`}
        />
      ) : (
        <input
          id={opts.id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={opts.placeholder}
          className={`focus-ring w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-faint ${
            opts.mono ? "font-mono" : ""
          }`}
        />
      )}
    </div>
  );
}

function AiLogPanel({
  onDraft,
}: {
  onDraft: (result: AiDraftResponse) => void;
}) {
  const [raw, setRaw] = useState("");
  const [important, setImportant] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [result, setResult] = useState<AiDraftResponse | null>(null);
  const [error, setError] = useState("");

  async function analyze() {
    if (!raw.trim()) return;
    setState("loading");
    setError("");
    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ raw, important }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "AI 분석에 실패했습니다.");
        setState("error");
        return;
      }
      setResult(data);
      setState("done");
      onDraft(data);
    } catch {
      setError("AI 서비스에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.");
      setState("error");
    }
  }

  const score = result?.analysis.score;
  const decision = result?.analysis.decision;

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent-soft text-accent-strong">
          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-foreground">AI로 해결 기록 정리하기</h3>
          <p className="text-xs text-muted">
            Claude Code · Codex 대화, 터미널 로그, 메모를 붙여넣으면 구조화된 초안을 만듭니다.
          </p>
        </div>
      </div>

      <div className="mt-3">
        <label htmlFor="ai-raw" className="mb-1 block text-sm font-medium text-foreground">
          로그 내용
        </label>
        <textarea
          id="ai-raw"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          rows={7}
          placeholder={
            "예시)\nGit 브랜치 병합 충돌이 계속 났습니다.\nmain과 develop에서 같은 파일을 고쳤습니다.\nERROR: CONFLICT (content): Merge conflict in lib/ai/service.ts\n\n결국 git merge를 로컬에서 하고 VSCode로 충돌을 정리했습니다. 재시작하니 잘 됐습니다."
          }
          className="focus-ring w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder:text-faint"
        />
      </div>

      <div className="mt-2 flex items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm text-body">
          <input
            type="checkbox"
            checked={important}
            onChange={(e) => setImportant(e.target.checked)}
            className="h-4 w-4 accent-accent"
          />
          중요한 기록으로 표시 (가치 점수 +20)
        </label>
        <button
          type="button"
          onClick={analyze}
          disabled={!raw.trim() || state === "loading"}
          className="focus-ring inline-flex items-center gap-1.5 rounded-md bg-accent px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
        >
          {state === "loading" ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin-slow" strokeWidth={2} />
              분석 중...
            </>
          ) : (
            "AI로 해결 기록 정리하기"
          )}
        </button>
      </div>

      {state === "error" && (
        <p className="mt-3 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>
      )}

      {state === "done" && result && (
        <div className="mt-4 space-y-3 border-t border-border pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                result.analysis.resolved
                  ? "bg-solved-soft text-solved"
                  : "bg-open-soft text-open"
              }`}
            >
              {result.analysis.resolved ? "해결 여부: 해결됨" : "해결 여부: 미해결"}
            </span>
            {score && (
              <span className="text-xs font-semibold text-foreground">
                기록 가치 점수 {score.total}/100
              </span>
            )}
            {decision === "create" && (
              <span className="rounded-md bg-accent-soft px-2 py-1 text-xs font-medium text-accent-strong">
                게시글 초안 생성
              </span>
            )}
            {decision === "suggest" && (
              <span className="rounded-md bg-review-soft px-2 py-1 text-xs font-medium text-review">
                초안 생성 제안
              </span>
            )}
            {decision === "skip" && (
              <span className="rounded-md bg-surface-muted px-2 py-1 text-xs font-medium text-secondary">
                기록 생략 권장
              </span>
            )}
          </div>

          {result.analysis.reasons.length > 0 && (
            <ul className="space-y-1.5 rounded-md bg-surface-muted p-3">
              {result.analysis.reasons.map((r) => (
                <li key={r.key} className="flex items-start gap-2 text-xs text-secondary">
                  <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-faint" />
                  <span>
                    <span className="font-medium text-body">{score?.[r.key]}</span> — {r.reason}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {!result.analysis.resolved && (
            <p className="rounded-md bg-open-soft px-3 py-2 text-sm text-open">
              미해결 로그는 해결 사례로 게시할 수 없습니다. 직접 작성 탭에서 상태를 &apos;미해결&apos;로
              남기거나, 해결된 과정을 추가해 다시 분석해 주세요.
            </p>
          )}
          {result.analysis.resolved && result.draft && (
            <p className="text-xs text-secondary">
              초안이 아래 입력 필드에 채워졌습니다. 실제 해결 과정과 일치하는지 확인·수정한 뒤
              게시해 주세요.
            </p>
          )}
        </div>
      )}

      {state === "done" && result && !result.draft && result.analysis.resolved && (
        <p className="mt-3 text-xs text-muted">
          점수가 낮아 초안 생성을 보류했습니다. 중요 표시를 켜고 다시 시도하거나 직접 작성해 주세요.
        </p>
      )}
    </div>
  );
}

export default function QuestionForm({
  mode,
  initial,
  questionId,
  projectId,
}: {
  mode: "create" | "edit";
  initial?: Partial<FormValues>;
  questionId?: string;
  projectId: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>({ ...INITIAL, ...initial });
  const [tagInput, setTagInput] = useState("");
  const [submitState, setSubmitState] = useState<"idle" | "submitting" | "error">("idle");
  const [submitError, setSubmitError] = useState("");
  const [usedAi, setUsedAi] = useState(false);

  function set<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function addTags(names: string[]) {
    const cleaned = [...new Set(names.map((t) => t.trim().toLowerCase()).filter(Boolean))];
    setValues((v) => ({ ...v, tags: [...new Set([...v.tags, ...cleaned])] }));
    setTagInput("");
  }

  function removeTag(tag: string) {
    setValues((v) => ({ ...v, tags: v.tags.filter((t) => t !== tag) }));
  }

  function handleDraft(result: AiDraftResponse) {
    const d = result.draft;
    if (!d || !result.analysis.resolved) return;
    setUsedAi(true);
    setValues((v) => ({
      ...v,
      title: d.title || v.title,
      summary: d.summary || v.summary,
      problem: d.problem || v.problem,
      environment: d.environment || v.environment,
      errorMessage: d.errorMessage || v.errorMessage,
      cause: d.cause || v.cause,
      attempts: d.attempts || v.attempts,
      solution: d.solution || v.solution,
      warning: d.warning || v.warning,
      tags: d.tags.length > 0 ? [...new Set([...v.tags, ...d.tags])] : v.tags,
      status: "solved",
    }));
  }

  function validate(): string | null {
    if (values.title.trim().length < 5) return "제목을 5자 이상 입력해 주세요.";
    if (!values.problem.trim()) return "문제 상황을 입력해 주세요.";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitState === "submitting") return;
    const err = validate();
    if (err) {
      setSubmitError(err);
      setSubmitState("error");
      return;
    }
    setSubmitState("submitting");
    setSubmitError("");

    const payload = {
      title: values.title.trim(),
      summary: values.summary.trim(),
      problem: values.problem.trim(),
      environment: values.environment.trim(),
      errorMessage: values.errorMessage.trim(),
      cause: values.cause.trim(),
      attempts: values.attempts.trim(),
      solution: values.solution.trim(),
      warning: values.warning.trim(),
      status: values.status,
      tags: values.tags,
      createdByAi: usedAi,
    };

    try {
      if (mode === "edit" && questionId) {
        const res = await fetch(`/api/questions/${questionId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "수정에 실패했습니다.");
        router.push(`/projects/${projectId}/questions/${questionId}`);
        router.refresh();
      } else {
        const res = await fetch("/api/questions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, projectId }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "등록에 실패했습니다.");
        router.push(`/projects/${projectId}/questions/${data.question.id}`);
        router.refresh();
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "요청 처리 중 문제가 발생했습니다.");
      setSubmitState("error");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {usedAi && (
          <p className="rounded-md border border-accent/30 bg-accent-softer px-3 py-2 text-sm text-accent-strong">
            AI가 생성한 초안입니다. 실제 해결 과정과 일치하는지 확인한 후 게시해 주세요.
          </p>
        )}

        {field("제목", "어떤 문제인지 한눈에 알 수 있게 작성해 주세요.", values.title, (v) => set("title", v), {
          id: "f-title",
          required: true,
          placeholder: "예: Git 병합 충돌이 반복될 때 해결하는 방법",
        })}

        {field("문제 상황", "어떤 상황에서 발생했는지, 무엇을 하려다 실패했는지", values.problem, (v) => set("problem", v), {
          id: "f-problem",
          required: true,
          multiline: true,
          rows: 4,
          placeholder: "무엇을 하려고 했고, 어떤 일이 벌어졌나요?",
        })}

        {field("개발 환경", "프레임워크, 버전, 실행 환경", values.environment, (v) => set("environment", v), {
          id: "f-env",
          multiline: true,
          rows: 2,
          placeholder: "예: Next.js 16, Tailwind v4, Windows",
        })}

        {field("오류 메시지", "정확한 오류 메시지를 그대로 붙여넣으면 다른 팀원이 검색하기 좋습니다.", values.errorMessage, (v) => set("errorMessage", v), {
          id: "f-error",
          multiline: true,
          mono: true,
          rows: 3,
          placeholder: "ERROR: ...",
        })}

        {field("원인 분석", "이 문제가 왜 발생했는지", values.cause, (v) => set("cause", v), {
          id: "f-cause",
          multiline: true,
          rows: 3,
        })}

        {field("시도한 방법", "시도했던 방법과 그 결과", values.attempts, (v) => set("attempts", v), {
          id: "f-attempts",
          multiline: true,
          rows: 3,
        })}

        {field("최종 해결 방법", "실제로 문제를 해결한 방법을 단계적으로", values.solution, (v) => set("solution", v), {
          id: "f-solution",
          multiline: true,
          rows: 4,
          placeholder: "1) ... 2) ...",
        })}

        {field("주의사항", "다른 팀원이 같은 실수를 하지 않도록", values.warning, (v) => set("warning", v), {
          id: "f-warning",
          multiline: true,
          rows: 2,
        })}

        <div>
          <label htmlFor="f-tags" className="mb-1 block text-sm font-medium text-foreground">
            태그
          </label>
          <p className="mb-1.5 text-xs text-muted">
            Enter 또는 쉼표로 추가하세요. 검색과 분류에 사용됩니다.
          </p>
          <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-border bg-background px-3 py-2">
            {values.tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 rounded-md bg-surface-muted px-2 py-0.5 text-xs font-medium text-secondary"
              >
                {t}
                <button
                  type="button"
                  onClick={() => removeTag(t)}
                  className="focus-ring rounded p-0.5 hover:text-danger"
                  aria-label={`${t} 태그 제거`}
                >
                  <X className="h-3 w-3" strokeWidth={2.25} />
                </button>
              </span>
            ))}
            <input
              id="f-tags"
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addTags(tagInput.split(/[, ]/));
                } else if (e.key === "Backspace" && !tagInput && values.tags.length > 0) {
                  removeTag(values.tags[values.tags.length - 1]);
                }
              }}
              onBlur={() => {
                if (tagInput.trim()) addTags(tagInput.split(/[, ]/));
              }}
              placeholder="태그 입력..."
              className="min-w-[120px] flex-1 bg-transparent py-1 text-sm text-foreground placeholder:text-faint focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="f-status" className="mb-1 block text-sm font-medium text-foreground">
            해결 상태
          </label>
          <select
            id="f-status"
            value={values.status}
            onChange={(e) => set("status", e.target.value as QuestionStatus)}
            className="focus-ring w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground sm:w-48"
          >
            <option value="solved">해결됨</option>
            <option value="review">검토 필요</option>
            <option value="open">미해결</option>
          </select>
        </div>

        {submitError && (
          <p className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">{submitError}</p>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="focus-ring rounded-md px-4 py-2 text-sm font-medium text-secondary hover:bg-surface-muted"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={submitState === "submitting"}
            className="focus-ring rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitState === "submitting"
              ? mode === "edit"
                ? "수정 중..."
                : "등록 중..."
              : mode === "edit"
                ? "수정하기"
                : "게시하기"}
          </button>
        </div>
      </form>

      <aside className="space-y-4 lg:pt-1">
        <AiLogPanel onDraft={handleDraft} />
        <div className="rounded-xl border border-border bg-surface p-4">
          <h3 className="text-sm font-semibold text-foreground">작성 가이드</h3>
          <ul className="mt-2 space-y-1.5 text-[13px] leading-relaxed text-secondary">
            <li>· 어떤 상황에서 발생했는가</li>
            <li>· 정확한 오류 메시지</li>
            <li>· 무엇을 시도했는가</li>
            <li>· 실제로 해결된 방법</li>
            <li>· 팀이 알아야 할 주의사항</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}