import { ArrowLeft, Check, Power, RotateCw, Settings2, Smartphone } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { RuntimeStatus } from "./runtime-status";
import { useDroidSpace } from "@/lib/droidspace-context";

export function DeviceStatusCard() {
  const navigate = useNavigate();
  const { runtime, settings, startDevice, checkRuntimeConnection } = useDroidSpace();
  const busy = runtime.status === "starting" || runtime.status === "checking";
  const ready = runtime.status === "ready";

  const handleStart = async () => {
    if (ready) {
      await navigate({ to: "/emulator" });
      return;
    }
    const started = await startDevice();
    if (started) await navigate({ to: "/emulator" });
  };

  return (
    <section className="relative overflow-hidden rounded-3xl border bg-card p-6 shadow-panel sm:p-7">
      <div className="absolute -right-16 -top-20 size-52 rounded-full bg-primary-glow/10 blur-3xl" />
      <div className="relative flex items-start justify-between">
        <div><p className="text-xs font-semibold tracking-wider text-muted-foreground">מרכז המכשיר</p><h2 className="mt-1 text-xl font-bold">מכשיר Android</h2></div>
        <Link to="/settings" className="grid size-9 place-items-center rounded-xl border bg-secondary/50 text-muted-foreground transition-colors hover:text-foreground" aria-label="הגדרות מכשיר"><Settings2 className="size-4" /></Link>
      </div>
      <div className="relative mx-auto my-7 grid size-32 place-items-center">
        <div className="absolute inset-0 rounded-full border border-primary/15" />
        <div className="absolute inset-3 rounded-full border border-dashed border-primary/20" />
        <div className="gradient-primary shadow-primary grid size-20 place-items-center rounded-[1.75rem]"><Smartphone className="size-9 text-primary-foreground" strokeWidth={1.5} /></div>
        <span className="absolute bottom-1 right-1 grid size-7 place-items-center rounded-full border-4 border-card bg-secondary">
          {ready ? <Check className="size-3.5 text-success" /> : <Power className="size-3 text-muted-foreground" />}
        </span>
      </div>
      <div className="relative text-center"><div className="flex justify-center"><RuntimeStatus /></div><p className="mx-auto mt-2 min-h-10 max-w-xs text-xs leading-5 text-muted-foreground">{runtime.message}</p></div>
      <Button size="lg" className="gradient-primary shadow-primary relative mt-5 h-12 w-full rounded-xl font-semibold hover:opacity-90" onClick={() => void handleStart()} disabled={busy}>
        {busy ? <RotateCw className="animate-spin" /> : ready ? <ArrowLeft /> : <Power />}
        {busy ? "מתחבר למכשיר…" : ready ? "פתח מכשיר Android" : "הפעל מכשיר Android"}
      </Button>
      <button className="relative mt-3 w-full text-xs font-medium text-muted-foreground transition-colors hover:text-primary disabled:opacity-50" onClick={() => void checkRuntimeConnection()} disabled={busy}>בדוק חיבור לשירות המקומי</button>
      <div className="relative mt-5 border-t pt-4 text-center text-[11px] text-muted-foreground" dir="ltr">{settings.runtimeUrl}</div>
    </section>
  );
}
