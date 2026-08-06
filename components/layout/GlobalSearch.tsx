"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Search, FolderKanban, CornerDownLeft } from "lucide-react";

export interface SearchProject {
  id: string;
  name: string;
}

export default function GlobalSearch({
  projects,
}: {
  projects: SearchProject[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function navigate(href: string) {
    setOpen(false);
    setQuery("");
    router.push(href);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    const projectId = getActiveProjectId(pathname);
    const base = projectId ? `/projects/${projectId}/questions` : "/projects";
    navigate(`${base}?q=${encodeURIComponent(q)}`);
  }

  const matches = projects
    .filter((p) => !query || p.name.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 5);

  return (
    <div ref={wrapRef} className="relative hidden sm:block" style={{ width: 220 }}>
      <form onSubmit={submit}>
        <Search
          className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
          strokeWidth={1.75}
        />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="기록, 프로젝트 검색"
          aria-label="전체 검색"
          className="focus-ring input-base h-9 w-full pl-8 pr-3 text-sm"
        />
        <span className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-border px-1 text-[10px] text-faint xl:inline">
          / 
        </span>
      </form>

      {open && (
        <div className="surface-panel animate-fade-slide-up absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden shadow-popover">
          {projects.length > 0 ? (
            <>
              <p className="px-3 pt-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-faint">
                프로젝트
              </p>
              <ul className="p-1.5">
                {matches.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/projects/${p.id}`)}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-body hover:bg-surface-muted"
                    >
                      <FolderKanban className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.75} />
                      <span className="truncate">{p.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="px-3 py-6 text-center text-sm text-muted">아직 프로젝트가 없습니다.</p>
          )}
          <div className="flex items-center gap-2 border-t border-border px-3 py-2.5 text-xs text-muted">
            <span className="flex items-center gap-1">
              Enter
              <CornerDownLeft className="h-3 w-3" strokeWidth={1.75} />
            </span>
            <span>검색 · 프로젝트에서 바로 기록을 찾습니다.</span>
          </div>
        </div>
      )}
    </div>
  );
}

function getActiveProjectId(pathname: string): string | null {
  const base = "/projects/";
  const idx = pathname.indexOf(base);
  if (idx === -1) return null;
  const rest = pathname.slice(idx + base.length);
  const seg = rest.split("/")[0];
  if (!seg || seg === "new" || seg === "join") return null;
  return seg;
}