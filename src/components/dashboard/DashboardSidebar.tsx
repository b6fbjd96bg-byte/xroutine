import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, Menu, ListTodo, Gift, Bot, Repeat, BookOpen, Bell, Plug } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { DashIcon, CalIcon, StatsIcon, GearIcon } from "./NavIcons";
import SidebarUpgrade from "@/components/premium/SidebarUpgrade";
import { Logo, LogoMark } from "@/components/brand/Logo";

const navItems = [
  { icon: DashIcon, label: "Dashboard", path: "/dashboard" },
  { icon: ListTodo, label: "To-Do", path: "/dashboard/todos" },
  { icon: Bot, label: "AI Coach", path: "/dashboard/coach" },
  { icon: Plug, label: "Claude", path: "/dashboard/claude" },
  { icon: Repeat, label: "Routines", path: "/dashboard/routines" },
  { icon: BookOpen, label: "Learn", path: "/dashboard/learn" },
  { icon: Bell, label: "Notifications", path: "/dashboard/notifications" },
  { icon: CalIcon, label: "Calendar", path: "/dashboard/calendar" },
  { icon: StatsIcon, label: "Analytics", path: "/dashboard/analytics" },
  { icon: Gift, label: "Refer & Earn", path: "/dashboard/refer" },
  { icon: GearIcon, label: "Settings", path: "/dashboard/settings" },
];

/**
 * Navigation list. `compact` is the icon rail used between tablet and laptop widths;
 * on wide screens and in the mobile sheet every item shows its label.
 */
const SidebarContent = ({ onNavigate, compact }: { onNavigate?: () => void; compact?: boolean }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { unread } = useNotifications();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
    onNavigate?.();
  };

  const row = "flex h-9 items-center gap-3 rounded-lg px-3 text-[14px] transition-colors duration-150";

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto">
      <Link
        to="/"
        onClick={onNavigate}
        title="Superoutine"
        className={cn("mb-6 flex h-9 shrink-0 items-center rounded-md", compact ? "justify-center" : "px-3")}
      >
        {compact ? <LogoMark className="h-7 w-7" /> : <Logo size="sm" />}
      </Link>

      <nav aria-label="App" className="flex flex-1 flex-col gap-0.5 [&_svg]:stroke-[1.75]">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          const isInbox = item.path === "/dashboard/notifications";
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              title={compact ? item.label : undefined}
              aria-current={active ? "page" : undefined}
              className={cn(
                row,
                active
                  ? "bg-card font-medium text-foreground shadow-[0_0_0_1px_hsl(var(--foreground)/0.08),0_1px_2px_hsl(33_30%_20%/0.06)]"
                  : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground",
                compact && "h-10 justify-center px-0"
              )}
            >
              <span className="relative flex w-[18px] shrink-0 justify-center">
                <item.icon className={cn("h-[18px] w-[18px]", active && "text-primary")} />
                {compact && isInbox && unread > 0 && (
                  <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-primary ring-2 ring-sidebar" aria-label={`${unread} unread`} />
                )}
              </span>
              {!compact && <span className="flex-1 truncate">{item.label}</span>}
              {!compact && isInbox && unread > 0 && (
                <span className="rounded-md bg-primary/10 px-1.5 text-[12px] font-medium tabular-nums leading-5 text-primary">{unread > 9 ? "9+" : unread}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <SidebarUpgrade compact={compact} />

      <button
        onClick={handleSignOut}
        title={compact ? "Sign out" : undefined}
        className={cn(row, "text-muted-foreground hover:bg-destructive/10 hover:text-destructive", compact && "h-10 justify-center px-0")}
      >
        <LogOut className="h-[18px] w-[18px] shrink-0" />
        {!compact && <span>Sign out</span>}
      </button>
    </div>
  );
};

const DashboardSidebar = () => {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  if (isMobile) {
    return (
      <>
        <div className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur-md">
          <Link to="/" aria-label="Superoutine home">
            <Logo size="sm" />
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-border bg-sidebar p-4 pt-5">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SidebarContent onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>
        {/* Spacer for the fixed header */}
        <div className="h-14" />
      </>
    );
  }

  return (
    <>
      <aside className="fixed left-0 top-0 z-40 flex h-screen w-20 flex-col border-r border-border bg-sidebar px-3 py-5 lg:hidden">
        <SidebarContent compact />
      </aside>
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-60 flex-col border-r border-border bg-sidebar px-3 py-5 lg:flex">
        <SidebarContent />
      </aside>
    </>
  );
};

export default DashboardSidebar;
