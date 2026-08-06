"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ProjectRole } from "@/lib/types";
import Button from "@/components/common/Button";

export interface MemberRow {
  id: string;
  userId: string;
  name: string;
  role: ProjectRole;
}

const ROLE_LABEL: Record<ProjectRole, string> = {
  owner: "소유자",
  admin: "관리자",
  member: "멤버",
};

export default function MembersList({
  projectId,
  members,
  canManage,
  currentUserId,
}: {
  projectId: string;
  members: MemberRow[];
  canManage: boolean;
  currentUserId: string;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function changeRole(memberId: string, role: ProjectRole) {
    setBusyId(memberId);
    setError("");
    try {
      const res = await fetch(`/api/members/${memberId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "역할 변경에 실패했습니다.");
        return;
      }
      router.refresh();
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(memberId: string) {
    setBusyId(memberId);
    setError("");
    try {
      const res = await fetch(`/api/members/${memberId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "멤버 제거에 실패했습니다.");
        return;
      }
      router.refresh();
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-3">
      {error && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
      <ul className="surface-card divide-y divide-border overflow-hidden">
        {members.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent-strong">
                {m.name.slice(0, 1)}
              </span>
              <div>
                <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                  {m.name}
                  {m.userId === currentUserId && (
                    <span className="text-xs text-faint">(나)</span>
                  )}
                </p>
                <p className="text-xs text-muted">{ROLE_LABEL[m.role]}</p>
              </div>
            </div>
            {canManage ? (
              <div className="flex items-center gap-2">
                <select
                  value={m.role}
                  disabled={busyId === m.id}
                  onChange={(e) => changeRole(m.id, e.target.value as ProjectRole)}
                  className="focus-ring input-base px-2 py-1 text-xs"
                >
                  <option value="owner">소유자</option>
                  <option value="admin">관리자</option>
                  <option value="member">멤버</option>
                </select>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={busyId === m.id}
                  onClick={() => remove(m.id)}
                >
                  제거
                </Button>
              </div>
            ) : (
              <span className="text-xs font-medium text-secondary">{ROLE_LABEL[m.role]}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
