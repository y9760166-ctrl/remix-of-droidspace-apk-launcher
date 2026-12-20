import { createFileRoute, Link } from "@tanstack/react-router";
import { Expand, Keyboard, Mouse, PackageOpen, Play, Power, RotateCw, Settings2, Smartphone, Square, Unplug, WifiOff } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { RuntimeStatus } from "@/components/runtime-status";
import { Button } from "@/components/ui/button";
import { useDroidSpace } from "@/lib/droidspace-context";
import { sendRuntimeInput } from "@/lib/runtime-client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/emulator")({
  validateSearch: (search: Record<string, unknown>): { app?: string } => ({ ...(typeof search["app"] === "string" ? { app: search["app"] } : {}) }),
  head: () => ({
    meta: [
      { title: "מכשיר Android | DroidSpace" },
      { name: "description", content: "הפעלת אפליקציות Android באמצעות חיבור לשירות אמולציה מקומי אמיתי." },
      { property: "og:title", content: "מכשיר Android | DroidSpace" },
      { property: "og:description", content: "הפעלת אפליקציות Android באמצעות חיבור לשירות אמולציה מקומי אמיתי." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Emulator,
});

function Emulator() {
  const { app: appId } = Route.useSearch();
  const { apps, runtime, settings, startDevice, stopDevice, launchApp, checkRuntimeConnection } = useDroidSpace();
  const selectedApp = apps.find((app) => app.id === appId);
  const screenRef = useRef<HTMLDivElement>(null);
  const [launching, setLaunching] = useState(false);
  const pointerStart = useRef<{ x: number; y: number; at: number } | null>(null);
  const busy = runtime.status === "starting" || runtime.status === "checking";
  const ready = runtime.status === "ready";
  const hasStream = ready && Boolean(runtime.streamUrl);

  const fullscreen = async () => {
    try { await screenRef.current?.requestFullscreen(); } catch { toast.error("הדפדפן לא איפשר מעבר למסך מלא."); }
  };
  const sendInput = async (payload: Parameters<typeof sendRuntimeInput>[1]) => {
    try { await sendRuntimeInput(settings, payload); }
    catch (error) { toast.error(error instanceof Error ? error.message : "שליחת הפקודה למכשיר נכשלה."); }
  };
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!hasStream) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerStart.current = {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
      at: Date.now(),
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start || !hasStream) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const end = {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    };
    const distance = Math.hypot(end.x - start.x, end.y - start.y);
    if (distance > 0.025) {
      void sendInput({ action: "swipe", x1: start.x, y1: start.y, x2: end.x, y2: end.y, duration: Math.min(1500, Math.max(80, Date.now() - start.at)) });
    } else {
      void sendInput({ action: "tap", x: end.x, y: end.y });
    }
  };
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, string> = {
      Escape: "BACK", Backspace: "BACK", Home: "HOME", Enter: "ENTER",
      ArrowUp: "DPAD_UP", ArrowDown: "DPAD_DOWN", ArrowLeft: "DPAD_LEFT",
      ArrowRight: "DPAD_RIGHT",
    };
    const key = keys[event.key];
    if (key && hasStream) {
      event.preventDefault();
      void sendInput({ action: "key", key });
    }
  };
  const launch = async () => {
    if (!selectedApp) return;
    setLaunching(true);
    await launchApp(selectedApp.id);
    setLaunching(false);
  };

  return (
    <>
      <PageHeader eyebrow="סביבת Android" title="מכשיר Android" description="שידור אמיתי מהשירות המקומי שלך. כאשר אין שירות מחובר, לא יוצג מסך מדומה." actions={<Link to="/settings" className="flex h-10 items-center gap-2 rounded-xl border bg-card px-4 text-sm font-medium hover:bg-secondary"><Settings2 className="size-4" />הגדרות מכשיר</Link>} />
      <div className="enter-animation grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="relative flex min-h-[690px] flex-col overflow-hidden rounded-3xl border bg-card/55 shadow-panel">
          <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b bg-card/75 px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><PackageOpen className="size-4" /></div>
              <div className="min-w-0"><p className="text-[11px] text-muted-foreground">אפליקציה נבחרת</p><p className="truncate text-sm font-semibold">{selectedApp?.name ?? "לא נבחרה אפליקציה"}</p></div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="rounded-xl" onClick={() => void fullscreen()}><Expand />מסך מלא</Button>
              <Button size="sm" className="rounded-xl bg-secondary text-secondary-foreground hover:bg-accent" disabled={!ready} onClick={() => void stopDevice()}><Square />עצירה</Button>
            </div>
          </div>
          <div className="subtle-grid relative flex flex-1 items-center justify-center overflow-hidden p-5 sm:p-8">
            <div className="absolute inset-0 bg-background/45" />
            <div ref={screenRef} className={cn("relative aspect-[9/18] h-full max-h-[570px] min-h-[440px] overflow-hidden rounded-[2.2rem] border-4 border-secondary bg-background shadow-panel", hasStream && "bg-black")} onClick={() => screenRef.current?.focus()} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp} onKeyDown={handleKeyDown} tabIndex={0} aria-label="אזור תצוגת מכשיר Android" style={{ touchAction: "none" }}>
              <div className="pointer-events-none absolute left-1/2 top-2 z-20 h-5 w-20 -translate-x-1/2 rounded-full bg-secondary" />
              {hasStream && runtime.streamUrl ? (
                <img src={runtime.streamUrl} alt="שידור חי ממכשיר Android" draggable={false} className="absolute inset-0 size-full select-none object-fill" />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
                  <div className="relative grid size-20 place-items-center rounded-3xl border bg-secondary/60 text-muted-foreground">
                    {ready ? <WifiOff className="size-8" /> : <Smartphone className="size-8" strokeWidth={1.4} />}
                  </div>
                  <h2 className="mt-6 text-lg font-bold">{ready ? "אין שידור וידאו זמין" : "המכשיר אינו פעיל"}</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{ready ? "השירות אישר חיבור, אך לא סיפק כתובת שידור. הגדירו שידור תצוגה בשירות המקומי." : "הפעילו שירות Android מקומי כדי לראות כאן שידור אמיתי ולשלוט במכשיר."}</p>
                  {!ready && <Button className="gradient-primary shadow-primary mt-6 rounded-xl px-6" onClick={() => void startDevice()} disabled={busy}>{busy ? <RotateCw className="animate-spin" /> : <Power />}הפעל מכשיר</Button>}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center justify-center gap-2 border-t bg-card/70 px-4 py-3 text-xs text-muted-foreground"><Mouse className="size-3.5" />לחיצה, גרירה ומקשי החצים שולחים פקודות למכשיר Android</div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-3xl border bg-card p-5">
            <h2 className="text-sm font-bold">חיבור ושליטה</h2>
            <div className="mt-4 rounded-2xl bg-secondary/55 p-4"><RuntimeStatus /><p className="mt-2 text-xs leading-5 text-muted-foreground">{runtime.message}</p></div>
            <Button className="gradient-primary mt-4 h-11 w-full rounded-xl font-semibold" onClick={() => void startDevice()} disabled={busy || ready}>{busy ? <RotateCw className="animate-spin" /> : <Power />}{busy ? "מפעיל…" : "הפעל מכשיר Android"}</Button>
            <Button variant="outline" className="mt-2 h-10 w-full rounded-xl" onClick={() => void checkRuntimeConnection()} disabled={busy}><RotateCw />בדוק חיבור</Button>
            <div className="my-4 h-px bg-border" />
            <Button className="h-11 w-full rounded-xl bg-secondary font-semibold text-secondary-foreground hover:bg-accent" disabled={!ready || !selectedApp || launching} onClick={() => void launch()}>{launching ? <RotateCw className="animate-spin" /> : <Play />}הפעל אפליקציה נבחרת</Button>
            {!selectedApp && <Link to="/library" className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-primary">בחירת אפליקציה מהספרייה<span>←</span></Link>}
          </section>

          <section className="rounded-3xl border bg-card p-5">
            <h2 className="text-sm font-bold">מפרט תצוגה</h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between"><dt className="text-muted-foreground">רזולוציה</dt><dd className="font-medium" dir="ltr">{settings.resolution.replace("x", " × ")}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">קנה מידה</dt><dd className="font-medium">{settings.scale}%</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">דגם</dt><dd className="font-medium" dir="ltr">{settings.deviceModel}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Android</dt><dd className="font-medium" dir="ltr">{settings.androidVersion}</dd></div>
            </dl>
          </section>

          <section className="rounded-3xl border bg-card p-5">
            <h2 className="text-sm font-bold">מקלדת ועכבר</h2>
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-3"><div className="grid size-9 place-items-center rounded-xl bg-secondary"><Keyboard className="size-4 text-primary" /></div><div><p className="text-xs font-medium">קלט מקלדת</p><p className="text-[11px] text-muted-foreground">{hasStream ? "מועבר לשירות הפעיל" : "זמין עם שידור פעיל"}</p></div></div>
              <div className="flex items-center gap-3"><div className="grid size-9 place-items-center rounded-xl bg-secondary"><Mouse className="size-4 text-primary" /></div><div><p className="text-xs font-medium">קלט עכבר</p><p className="text-[11px] text-muted-foreground">{hasStream ? "מועבר לשירות הפעיל" : "זמין עם שידור פעיל"}</p></div></div>
            </div>
          </section>
          <div className="flex gap-3 rounded-2xl border border-info/20 bg-info/5 p-4 text-xs leading-5 text-muted-foreground"><Unplug className="mt-0.5 size-4 shrink-0 text-info" /><p>DroidSpace אינו מדמה Android בעצמו. <Link to="/settings" className="font-semibold text-info">לפרטי חיבור השירות המקומי</Link></p></div>
        </aside>
      </div>
    </>
  );
}
