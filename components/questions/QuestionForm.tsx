"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, CheckCircle2, FileText } from "lucide-react";
import type { QuestionStatus } from "@/lib/types";
import type { AiAnalyzeInput, AiDraftResponse } from "@/lib/types/ai";
import Button from "@/components/common/Button";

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
  important: boolean;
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
  important: false,
};

type AiPhase = "idle" | "loading" | "done" | "error";

function Stepper({ phase }: { phase: AiPhase }) {
  const steps = [
    { label: "로그 입력", done: phase === "done", active: phase === "idle" },
    {
      label: "AI 분석",
      done: phase === "done",
      active: phase === "loading" || phase === "done" || phase === "error",
    },
    { label: "기록 확인", done: false, active: true },
  ];

  return (
    <ol className="flex items-center gap-2" aria-label="작성 단계">
      {steps.map((s, i) => (
        <li key={s.label} className="flex items-center gap-2">
          {i > 0 && <span className="h-px w-6 bg-border" />}
          <span
            className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-medium ring-1 ${
              s.done
                ? "bg-solved-soft text-solved ring-solved/30"
                : s.active
                  ? "bg-accent-soft text-accent-strong ring-accent/30"
                  : "bg-surface-muted text-faint ring-transparent"
            }`}
          >
            {s.done ? (
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
            ) : (
              <span className="font-mono font-bold">{i + 1}</span>
            )}
            {s.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

function AiLogPanel({
  phase,
  important,
  onImportantChange,
  onPhaseChange,
  onDraft,
}: {
  phase: AiPhase;
  important: boolean;
  onImportantChange: (v: boolean) => void;
  onPhaseChange: (phase: AiPhase) => void;
  onDraft: (result: AiDraftResponse) => void;
}) {
  const [log, setLog] = useState("");
  const [result, setResult] = useState<AiDraftResponse | null>(null);
  const [error, setError] = useState("");

  async function analyze() {
    if (!log.trim() || phase === "loading") return;
    setError("");
    onPhaseChange("loading");

    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ log } satisfies AiAnalyzeInput),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(
          typeof data.error === "object" && data.error !== null
            ? data.error.message
            : data.error ?? "AI 분석에 실패했습니다.",
        );
        onPhaseChange("error");
        return;
      }

      setResult(data);
      onPhaseChange("done");
      onDraft(data);
    } catch {
      setError("AI 서비스에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.");
      onPhaseChange("error");
    }
  }

  const score = result?.analysis.score;
  const recommendation = result?.analysis.recommendation;

  return (
    <div className="space-y-4">
      <div className="surface-card p-5">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-soft text-accent-strong">
            <Sparkles className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-foreground">STEP 1 · 로그 입력</h3>
            <p className="text-xs text-muted">Claude Code · Codex 대화, 터미널 로그, 메모를 붙여넣으세요.</p>
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="ai-raw" className="mb-1.5 block text-sm font-medium text-foreground">
            로그 내용
          </label>
          <textarea
            id="ai-raw"
            value={log}
            onChange={(e) => setLog(e.target.value)}
            rows={9}
            placeholder={
              "예시)\nGit 브랜치 병합 충돌이 계속 났습니다.\nmain과 develop에서 같은 파일을 고쳤습니다.\nERROR: CONFLICT (content): Merge conflict in lib/ai/service.ts\n\n결국 git merge를 로컬에서 하고 VSCode로 충돌을 정리했습니다. 재시작하니 잘 됐습니다."
            }
            className="focus-ring input-base w-full px-3 py-2 font-mono text-sm"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-body">
            <input
              type="checkbox"
              checked={important}
              onChange={(e) => onImportantChange(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            중요한 기록으로 표시
          </label>
          <Button onClick={analyze} disabled={!log.trim() || phase === "loading"} loading={phase === "loading"}>
            {phase === "loading" ? "분석 중..." : "Analyze with AI"}
          </Button>
        </div>

        {error && (
          <p className="mt-3 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>
        )}
      </div>

      <div className="surface-card p-5">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted" strokeWidth={1.75} />
          <h3 className="text-sm font-semibold text-foreground">STEP 2 · AI 분석</h3>
        </div>

        {phase === "idle" && (
          <p className="mt-3 text-sm text-muted">가치 점수와 구조화된 초안이 생성됩니다.</p>
        )}

        {phase === "error" && result === null && (
          <p className="mt-3 text-sm text-danger">분석 중 문제가 발생했습니다. 다시 시도해 주세요.</p>
        )}

        {phase === "done" && result && (
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                  result.analysis.resolved ? "bg-solved-soft text-solved" : "bg-open-soft text-open"
                }`}
              >
                {result.analysis.resolved ? "해결됨" : "미해결"}
              </span>
              {score && (
                <span className="text-sm font-semibold text-foreground">
                  기록 가치 {score.total}
                  <span className="text-xs text-muted">/100</span>
                </span>
              )}
              {recommendation === "share" && (
                <span className="rounded-md bg-solved-soft px-2 py-1 text-xs font-medium text-solved">
                  공유 가치 높음
                </span>
              )}
              {recommendation === "improve" && (
                <span className="rounded-md bg-review-soft px-2 py-1 text-xs font-medium text-review">
                  보완 가능
                </span>
              )}
              {recommendation === "personal" && (
                <span className="rounded-md bg-surface-muted px-2 py-1 text-xs font-medium text-secondary">
                  공유 가치 낮음
                </span>
              )}
            </div>

            {result.analysis.reasons.length > 0 && (
              <ul className="space-y-1.5 rounded-lg bg-surface-soft p-3">
                {result.analysis.reasons.map((r) => (
                  <li key={r.key} className="flex items-start gap-2 text-xs text-secondary">
                    <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>
                      <span className="font-medium text-foreground">{score?.[r.key]}</span> — {r.reason}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {recommendation === "share" && (
              <p className="rounded-md bg-solved-soft px-3 py-2 text-sm text-solved">
                팀 공유를 적극 추천합니다.
              </p>
            )}
            {recommendation === "improve" && (
              <p className="rounded-md bg-review-soft px-3 py-2 text-sm text-review">
                내용을 보완한 뒤 공유하는 것을 추천합니다.
              </p>
            )}
            {recommendation === "personal" && (
              <p className="rounded-md bg-surface-muted px-3 py-2 text-sm text-secondary">
                개인 기록으로 저장하는 것을 권장합니다. 점수와 관계없이 아래 초안은 그대로 활용할 수 있습니다.
              </p>
            )}
            <p className="rounded-md bg-accent-softer px-3 py-2 text-[13px] text-accent-strong">
              점수와 관계없이 초안이 입력 필드에 채워졌습니다. 확인·수정 후 게시 여부를 결정하세요.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function field(
  label: string,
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
      {opts.description && <p className="mb-1.5 text-xs text-muted">{opts.description}</p>}
      {opts.multiline ? (
        <textarea
          id={opts.id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={opts.placeholder}
          rows={opts.rows ?? 4}
          className={`focus-ring input-base w-full px-3 py-2 text-sm ${opts.mono ? "font-mono" : ""}`}
        />
      ) : (
        <input
          id={opts.id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={opts.placeholder}
          className="focus-ring input-base w-full px-3 py-2 text-sm"
        />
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
  const [aiScore, setAiScore] = useState<number | null>(null);
  const [phase, setPhase] = useState<AiPhase>("idle");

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
    setPhase("done");
    const d = result.draft;

    setUsedAi(true);
    setAiScore(result.analysis.score.total);
    setValues((v) => ({
      ...v,
      title: d.title,
      summary: d.summary,
      problem: d.problem,
      environment: d.environment,
      errorMessage: d.errorMessage,
      cause: d.cause,
      attempts: d.attempts,
      solution: d.solution,
      warning: d.warning,
      tags: d.tags,
      status: d.status,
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
      important: values.important,
      ...(usedAi && aiScore !== null ? { valueScore: aiScore } : {}),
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
    <div className="space-y-5">
      <Stepper phase={phase} />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <AiLogPanel
            phase={phase}
            important={values.important}
            onImportantChange={(v) => set("important", v)}
            onPhaseChange={setPhase}
            onDraft={handleDraft}
          />
          <div className="surface-card p-4">
            <h3 className="text-sm font-semibold text-foreground">작성 가이드</h3>
            <ul className="mt-2 space-y-1.5 text-[13px] leading-relaxed text-secondary">
              <li>· 발생 상황</li>
              <li>· 정확한 오류 메시지</li>
              <li>· 시도한 방법</li>
              <li>· 해결된 방법</li>
              <li>· 주의사항</li>
            </ul>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="surface-card h-fit space-y-4 p-5">
          {usedAi && (
            <p className="rounded-md border border-accent/30 bg-accent-softer px-3 py-2 text-sm text-accent-strong">
              AI가 생성한 초안입니다. 실제 해결 과정과 일치하는지 확인한 후 게시해 주세요.
            </p>
          )}

          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted" strokeWidth={1.75} />
            <h3 className="text-sm font-semibold text-foreground">STEP 3 · 기록 확인</h3>
          </div>

          {field("제목", values.title, (v) => set("title", v), {
            id: "f-title",
            required: true,
            placeholder: "예: Git 병합 충돌이 반복될 때 해결하는 방법",
          })}
          {field("문제 상황", values.problem, (v) => set("problem", v), {
            id: "f-problem",
            required: true,
            multiline: true,
            rows: 4,
            placeholder: "무엇을 하려고 했고, 어떤 일이 벌어졌나요?",
          })}
          {field("출현 원인", values.cause, (v) => set("cause", v), {
            id: "f-cause",
            multiline: true,
            rows: 3,
            placeholder: "이 문제가 왜 발생했나요?",
          })}
          {field("최종 해결 방법", values.solution, (v) => set("solution", v), {
            id: "f-solution",
            multiline: true,
            rows: 4,
            placeholder: "1) ... 2) ...",
          })}
          {field("발생 환경", values.environment, (v) => set("environment", v), {
            id: "f-env",
            multiline: true,
            rows: 2,
            placeholder: "예: Next.js 16, Tailwind v4, Windows",
          })}
          {field("오류 메시지", values.errorMessage, (v) => set("errorMessage", v), {
            id: "f-error",
            multiline: true,
            mono: true,
            rows: 3,
            placeholder: "ERROR: ...",
          })}
          {field("시도한 방법", values.attempts, (v) => set("attempts", v), {
            id: "f-attempts",
            multiline: true,
            rows: 2,
          })}
          {field("주의사항", values.warning, (v) => set("warning", v), {
            id: "f-warning",
            multiline: true,
            rows: 2,
          })}
          {field("한 줄 요약 (AI 요약 참고)", values.summary, (v) => set("summary", v), {
            id: "f-summary",
            rows: 2,
          })}

          <div>
            <label htmlFor="f-tags" className="mb-1 block text-sm font-medium text-foreground">
              태그
            </label>
            <p className="mb-1.5 text-xs text-muted">Enter 또는 쉼표로 추가하세요.</p>
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2">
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
                    ×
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
              className="focus-ring input-base w-full px-3 py-2 text-sm sm:w-48"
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
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              취소
            </Button>
            <Button type="submit" size="md" loading={submitState === "submitting"}>
              {submitState === "submitting"
                ? mode === "edit"
                  ? "수정 중..."
                  : "등록 중..."
                : mode === "edit"
                  ? "수정하기"
                  : "게시하기"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
