import { LayoutGrid, LibraryBig, Settings, Smartphone, Wifi, WifiOff } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Logo } from "./logo";
import { cn } from "@/lib/utils";
import { useDroidSpace } from "@/lib/droidspace-context";

const navigation = [
  { to: "/", label: "סקירה כללית", icon: LayoutGrid },
  { to: "/library", label: "ספריית אפליקציות", icon: LibraryBig },
  { to: "/emulator", label: "מכשיר Android", icon: Smartphone },
  { to: "/settings", label: "הגדרות", icon: Settings },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { runtime } = useDroidSpace();
  const isReady = runtime.status === "ready";

  return (
    <div className="app-background min-h-screen">
      <aside className="fixed inset-y-0 right-0 z-40 hidden w-64 flex-col border-l bg-background/70 px-5 py-7 backdrop-blur-2xl lg:flex">
        <Logo className="px-2" />
        <div className="mt-10 px-3 text-xs font-semibold tracking-wider text-muted-foreground">מרחב העבודה</div>
        <nav className="mt-3 space-y-1.5" aria-label="ניווט ראשי">
          {navigation.map((item) => {
            const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "group relative flex h-12 items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-muted-foreground transition-all duration-200 hover:bg-secondary/70 hover:text-foreground",
                  active && "bg-secondary text-foreground",
                )}
              >
                {active && <span className="absolute right-0 h-5 w-1 rounded-l-full bg-primary" />}
                <Icon className={cn("size-[19px] transition-colors", active && "text-primary")} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto">
          <div className="gradient-panel rounded-2xl border p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">סטטוס מכשיר</span>
              <span className={cn("size-2 rounded-full", isReady ? "bg-success pulse-soft" : "bg-muted-foreground")} />
            </div>
            <div className="mt-3 flex items-center gap-2.5">
              {isReady ? <Wifi className="size-4 text-success" /> : <WifiOff className="size-4 text-muted-foreground" />}
              <span className="text-sm font-semibold">{isReady ? "מחובר ומוכן" : "לא מחובר"}</span>
            </div>
            <Link to="/emulator" className="mt-3 block text-xs font-medium text-primary transition-colors hover:text-primary-glow">ניהול המכשיר ←</Link>
          </div>
          <p className="mt-5 text-center text-[11px] leading-5 text-muted-foreground">הקבצים נשמרים מקומית.<br />הפרטיות שלך נשארת שלך.</p>
        </div>
      </aside>

      <header className="sticky top-0 z-40 border-b bg-background/85 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-between">
          <Logo />
          <Link to="/emulator" className="flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs font-medium">
            <span className={cn("size-2 rounded-full", isReady ? "bg-success" : "bg-muted-foreground")} />
            {isReady ? "מחובר" : "לא מחובר"}
          </Link>
        </div>
      </header>

      <main className="min-h-screen pb-24 lg:mr-64 lg:pb-0">
        <div className="mx-auto w-full max-w-[1480px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9 xl:px-12">{children}</div>
      </main>

      <nav className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-4 rounded-2xl border bg-popover/95 p-1.5 shadow-panel backdrop-blur-xl lg:hidden" aria-label="ניווט ראשי לנייד">
        {navigation.map((item) => {
          const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link key={item.to} to={item.to} className={cn("flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 py-2 text-[10px] text-muted-foreground", active && "bg-secondary text-primary")}>
              <Icon className="size-5" />
              <span className="max-w-full truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
