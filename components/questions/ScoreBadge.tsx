import { Flag, Sparkles } from "lucide-react";

export default function ScoreBadge({
  score,
  important,
  size = "sm",
}: {
  score: number;
  important: boolean;
  size?: "sm" | "md";
}) {
  const sizeClasses = size === "md" ? "gap-1.5 px-3 py-1 text-sm" : "gap-1 px-2 py-0.5 text-xs";
  const iconSize = size === "md" ? "h-3.5 w-3.5" : "h-3 w-3";

  return (
    <span
      className={`inline-flex items-center rounded-md font-bold text-white ${sizeClasses} ${
        important ? "bg-highlight" : "bg-accent"
      }`}
      title={
        important
          ? "작성자가 중요로 표시한 기록입니다 (점수는 AI 산정 기준)"
          : "AI가 자동으로 산정한 가치 점수입니다"
      }
    >
      {important ? (
        <Flag className={iconSize} strokeWidth={2} />
      ) : (
        <Sparkles className={iconSize} strokeWidth={2} />
      )}
      {score}
      <span className="font-medium text-white/75">/100</span>
    </span>
  );
}
