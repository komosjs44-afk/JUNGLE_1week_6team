"use client";

import { useState } from "react";
import AppHeader from "@/components/layout/AppHeader";
import MobileNav from "@/components/layout/MobileNav";
import type { SearchProject } from "@/components/layout/GlobalSearch";
import type { User } from "@/lib/types";

export default function AppShell({
  user,
  projects,
}: {
  user: User | null;
  projects: SearchProject[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <AppHeader user={user} projects={projects} onOpenMenu={() => setMenuOpen(true)} />
      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} user={user} />
    </>
  );
}