import {
  LayoutDashboard,
  FolderKanban,
  Activity,
  Star,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href?: string;
  label: string;
  icon: LucideIcon;
  /** 구현되지 않은 기능: 클릭 불가(Coming Soon) 상태로 표시한다. */
  disabled?: boolean;
}

/**
 * 서비스 레벨 네비게이션 (Sidebar).
 * 프로젝트 내부 기능은 여기 두지 않고, 프로젝트 Workspace 진입 후 상단 탭으로 노출한다.
 */
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: undefined, label: "Activity", icon: Activity, disabled: true },
  { href: undefined, label: "Favorites", icon: Star, disabled: true },
  { href: undefined, label: "Settings", icon: Settings, disabled: true },
];
