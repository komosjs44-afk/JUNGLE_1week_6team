import { House, FolderKanban, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "홈", icon: House },
  { href: "/projects", label: "내 프로젝트", icon: FolderKanban },
];
