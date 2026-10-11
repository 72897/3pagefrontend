import { useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  ScanLine,
  CalendarClock,
  Bell,
  Settings,
  HelpCircle,
  ChevronRight,
} from "lucide-react";
import { cn } from "../../lib/utils";

const mainNav = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Projects", icon: FolderKanban, path: "/projects" },
  { label: "Scans", icon: ScanLine, path: "/scans" },
  { label: "Schedule", icon: CalendarClock, path: "/schedule" },
];

const bottomNav = [
  { label: "Notifications", icon: Bell, path: "/notifications" },
  { label: "Settings", icon: Settings, path: "/settings" },
  { label: "Support", icon: HelpCircle, path: "/support" },
];

interface AppSidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
}

export function AppSidebar({ collapsed = false, onNavigate }: AppSidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname.startsWith(path);

  const NavItem = ({ item }: { item: (typeof mainNav)[0] }) => (
    <button
      onClick={() => {
        navigate(item.path);
        onNavigate?.();
      }}
      className={cn(
        "flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
        isActive(item.path)
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
      )}
    >
      <item.icon className="h-[18px] w-[18px] shrink-0" />
      {!collapsed && <span>{item.label}</span>}
    </button>
  );

  return (
    <aside
      className={cn(
        "flex flex-col h-full border-r border-sidebar-border bg-sidebar transition-all duration-200",
        collapsed ? "w-16" : "w-56"
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5">
        <div className="h-7 w-7 rounded-full border-2 border-foreground flex items-center justify-center">
          <div className="h-2 w-2 rounded-full bg-foreground" />
        </div>
        {!collapsed && <span className="text-lg font-semibold text-foreground">aps</span>}
      </div>

      {/* Main Nav */}
      <nav className="flex-1 px-3 space-y-1">
        {mainNav.map((item) => (
          <NavItem key={item.label} item={item} />
        ))}

        <div className="my-4" />

        {bottomNav.map((item) => (
          <NavItem key={item.label} item={item} />
        ))}
      </nav>

      {/* User profile */}
      <div className="p-3 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-severity-medium flex items-center justify-center text-xs font-bold text-primary-foreground shrink-0">
            A
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground truncate">admin@edu.com</p>
              <p className="text-sm font-medium text-foreground truncate">Security Lead</p>
            </div>
          )}
          {!collapsed && (
            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
        </div>
      </div>
    </aside>
  );
}
