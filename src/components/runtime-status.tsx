import { cn } from "@/lib/utils";
import { useDroidSpace } from "@/lib/droidspace-context";

export function RuntimeStatus({ showMessage = false }: { showMessage?: boolean }) {
  const { runtime } = useDroidSpace();
  const labels = { disconnected: "מנותק", checking: "בודק חיבור", starting: "מפעיל מכשיר", ready: "מחובר", error: "שגיאת חיבור" };
  return (
    <div className="flex items-center gap-2">
      <span className={cn("size-2 rounded-full", runtime.status === "ready" ? "bg-success pulse-soft" : runtime.status === "checking" || runtime.status === "starting" ? "bg-warning pulse-soft" : runtime.status === "error" ? "bg-destructive" : "bg-muted-foreground")} />
      <span className="text-sm font-medium">{labels[runtime.status]}</span>
      {showMessage && <span className="text-sm text-muted-foreground">· {runtime.message}</span>}
    </div>
  );
}
