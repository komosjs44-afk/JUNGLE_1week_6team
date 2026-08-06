"use client";

import { useRouter } from "next/navigation";

export default function ProjectSwitcher({
  projects,
  currentProjectId,
}: {
  projects: { id: string; name: string }[];
  currentProjectId: string;
}) {
  const router = useRouter();

  if (projects.length <= 1) return null;

  return (
    <select
      value={currentProjectId}
      onChange={(e) => router.push(`/projects/${e.target.value}/questions`)}
      className="focus-ring rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground"
      aria-label="프로젝트 전환"
    >
      {projects.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </select>
  );
}
