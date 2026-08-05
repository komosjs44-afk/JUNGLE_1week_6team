import type { QuestionStatus } from "@/lib/types";

const STATUS_META: Record<
  QuestionStatus,
  { label: string; className: string; dot: string }
> = {
  solved: {
    label: "해결됨",
    className: "bg-solved-soft text-solved",
    dot: "bg-solved",
  },
  open: {
    label: "미해결",
    className: "bg-open-soft text-open",
    dot: "bg-open",
  },
  review: {
    label: "검토 필요",
    className: "bg-review-soft text-review",
    dot: "bg-review",
  },
};

export default function StatusBadge({
  status,
  compact = false,
}: {
  status: QuestionStatus;
  compact?: boolean;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ${meta.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
      {meta.label}
      {!compact && status === "solved" && (
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 111.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z"
            clipRule="evenodd"
          />
        </svg>
      )}
    </span>
  );
}